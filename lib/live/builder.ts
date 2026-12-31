import type {
  AcceptedFileType,
  BuilderActionResponse,
  BuilderClearanceCardResponse,
  BuilderOptionsResponse,
  BuilderStepCreate,
  BuilderStepResponse,
  ClearanceBuilderCreate,
  ClearanceBuilderDetailResponse,
  ClearanceBuilderOverviewResponse,
  ClearanceBuilderUpdate,
  ClearanceDashboardResponse,
  SampleDocumentResponse,
} from '@/lib/api/schema';
import { clientFetch } from '@/lib/api/client-fetch';
import { api } from '@/lib/live/api';
import { longDay } from '@/lib/live/format';
import { sameContent, tidy, type BuilderClearance, type BuilderStep, type ClearanceContent, type StepType } from '@/data/staffBuilder';
import type { PreviewRow } from '@/components/dashboard/staff/admin/StudentPreview';

const BUILDER = '/workflows/builder';

const TYPE: Record<string, StepType> = { DOCUMENT_UPLOAD: 'upload', FORM_UPLOAD: 'form', SIGN_OFF: 'signoff' };
const REQUIREMENT: Record<StepType, string> = { upload: 'DOCUMENT_UPLOAD', form: 'FORM_UPLOAD', signoff: 'SIGN_OFF' };

const toStep = (item: BuilderStepResponse): BuilderStep => ({
  id: item.id,
  title: item.name,
  type: TYPE[item.requirement_type] ?? 'upload',
  instructions: item.description,
  fileTypes: item.accepted_file_types,
  maxMb: item.max_upload_size_mb,
  sample: item.sample_document?.filename,
  sampleId: item.sample_document?.asset_id,
  required: true,
  fromVault: true,
  checklist: [],
});

const toContent = (item: ClearanceBuilderDetailResponse): ClearanceContent => {
  const [first, ...rest] = (item.depends_on ?? []).map((other) => other.id);
  return {
    name: item.name,
    unitId: item.owning_unit_id,
    officerId: undefined,
    opensAfter: first,
    alsoAfter: rest,
    steps: (item.steps ?? []).map(toStep),
  };
};

export function toClearance(item: ClearanceBuilderDetailResponse): BuilderClearance {
  const content = toContent(item);
  return {
    id: item.id,
    draft: content,
    saved: content,
    published: item.is_active || item.published_at ? content : undefined,
    live: item.is_active,
    version: 0,
    publishedOn: longDay(item.published_at) || undefined,
    publishedAt: item.published_at ? Date.parse(item.published_at) : 0,
    completed: 0,
    sessions: item.sessions_count,
    inProgress: item.students_in_progress_count,
  };
}

const readClearance = (id: string, signal?: AbortSignal) => api.get<ClearanceBuilderDetailResponse>(`${BUILDER}/clearances/${id}/`, undefined, signal);

export async function readBuilder(signal?: AbortSignal) {
  const [{ clearances, summary }, preview] = await Promise.all([api.get<ClearanceBuilderOverviewResponse>(`${BUILDER}/overview/`, undefined, signal), readPreview(signal)]);
  // The list says how many steps there are; the checks and the editor need the steps themselves.
  const details = await Promise.all(clearances.map((item) => readClearance(item.id, signal)));
  return { clearances: details.map(toClearance), summary, preview };
}
export type BuilderData = Awaited<ReturnType<typeof readBuilder>>;

export async function readOptions(exclude: string | null, signal?: AbortSignal) {
  const options = await api.get<BuilderOptionsResponse>(`${BUILDER}/options/`, { exclude_template_id: exclude }, signal);
  return {
    sizes: options.max_file_size_options_mb,
    types: options.step_types.map((item) => TYPE[item.value]).filter(Boolean),
    files: options.accepted_file_types,
    prerequisites: options.prerequisite_candidates.map(({ id, name }) => ({ id, name })),
  };
}
export type BuilderOptions = Awaited<ReturnType<typeof readOptions>>;

/** What a student who has not begun anything would see right now. */
async function readPreview(signal?: AbortSignal): Promise<PreviewRow[]> {
  const { clearances } = await api.get<ClearanceDashboardResponse>(`${BUILDER}/preview/`, undefined, signal);
  return clearances.map((item) => ({
    id: item.template_id,
    name: item.name,
    status: item.is_locked ? 'locked' : 'action',
    steps: item.total_steps,
    unlocksAfter: item.unlocks_after ?? undefined,
    detail: [item.unit_name, item.officer_role || item.officer_name].filter(Boolean).join(' · '),
  }));
}

export async function uploadSample(file: File, unitId: string) {
  const body = new FormData();
  body.set('unit_id', unitId);
  body.set('file', file);
  const saved = await clientFetch<SampleDocumentResponse>(`/api/v1${BUILDER}/sample-files/`, { method: 'POST', body });
  return { sample: saved.filename, sampleId: saved.asset_id };
}

/* ─── Saving ─── */

const stepBody = (item: BuilderStep): BuilderStepCreate => ({
  name: item.title,
  description: item.instructions,
  requirement_type: REQUIREMENT[item.type],
  accepted_file_types: item.fileTypes as AcceptedFileType[],
  max_upload_size_mb: item.maxMb,
  sample_asset_ids: item.sampleId ? [item.sampleId] : [],
});

const opensAfter = (content: ClearanceContent) => [content.opensAfter, ...(content.alsoAfter ?? [])].filter((id): id is string => Boolean(id));

/**
 * Sends only what is different from the saved copy, and returns the clearance's id.
 * `onStep` says which id a new step got, so a save that stops halfway is not repeated.
 */
export async function saveClearance({ id, draft, saved }: BuilderClearance, onStep: (localId: string, savedId: string) => void): Promise<string> {
  const next = tidy(draft);
  if (!saved) {
    const body: ClearanceBuilderCreate = { name: next.name, owning_unit_id: next.unitId ?? '', depends_on: opensAfter(next), steps: next.steps.map(stepBody) };
    return (await api.post<ClearanceBuilderDetailResponse>(`${BUILDER}/clearances/`, body)).id;
  }

  const path = `${BUILDER}/clearances/${id}`;
  const before = opensAfter(saved);
  const after = opensAfter(next);
  const change: ClearanceBuilderUpdate = {
    ...(next.name !== saved.name && { name: next.name }),
    ...(next.unitId !== saved.unitId && { owning_unit_id: next.unitId }),
    ...(after.length > 0 && after.join() !== before.join() && { depends_on: after }),
  };
  if (Object.keys(change).length) await api.patch(`${path}/`, change);
  if (after.length === 0) for (const other of before) await api.remove(`${path}/dependencies/${other}/`);

  const ids = new Map<string, string>();
  for (const item of next.steps) {
    const old = saved.steps.find((other) => other.id === item.id);
    if (!old) {
      const added = await api.post<BuilderStepResponse>(`${path}/steps/`, stepBody(item));
      ids.set(item.id, added.id);
      onStep(item.id, added.id);
    } else if (JSON.stringify(stepBody(old)) !== JSON.stringify(stepBody(item))) {
      await api.patch(`${BUILDER}/steps/${item.id}/`, stepBody(item));
    }
  }
  const removed = saved.steps.filter((old) => !next.steps.some((item) => item.id === old.id));
  for (const item of removed) await api.remove(`${BUILDER}/steps/${item.id}/`);

  // New steps go to the end by themselves.
  const wanted = next.steps.map((item) => ids.get(item.id) ?? item.id);
  const natural = [...saved.steps.filter((item) => !removed.includes(item)).map((item) => item.id), ...ids.values()];
  if (wanted.join() !== natural.join()) await api.patch(`${path}/steps/reorder/`, { ordered_ids: wanted });
  return id;
}

export const publishClearance = (id: string) => api.post<ClearanceBuilderDetailResponse>(`${BUILDER}/clearances/${id}/publish/`);
export const unpublishClearance = (id: string) => api.post<ClearanceBuilderDetailResponse>(`${BUILDER}/clearances/${id}/unpublish/`);
export const deleteClearance = (id: string) => api.remove<BuilderActionResponse>(`${BUILDER}/clearances/${id}/`);
export const reorderClearances = (ids: string[]) => api.patch<BuilderClearanceCardResponse[]>(`${BUILDER}/clearances/reorder/`, { ordered_ids: ids });

/** The API names the copy itself and always copies the steps, so a different choice is saved after it. */
export async function duplicateClearance(id: string, name: string, withDetails: boolean): Promise<string> {
  const copy = await api.post<ClearanceBuilderDetailResponse>(`${BUILDER}/clearances/${id}/duplicate/`);
  if (copy.name !== name) await api.patch(`${BUILDER}/clearances/${copy.id}/`, { name });
  if (!withDetails) for (const step of copy.steps ?? []) await api.remove(`${BUILDER}/steps/${step.id}/`);
  return copy.id;
}

export const isChanged = ({ draft, saved }: BuilderClearance) => !saved || !sameContent(draft, saved);
