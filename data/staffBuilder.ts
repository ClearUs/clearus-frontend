/**
 * Clearance Process Builder: the shape of a clearance, the sample set from the
 * Figma screens, and the rules for drafts, publishing and what students see.
 */
import { CLEARANCE_PROGRESS, UNFINISHED, type Unit, type UnitClearance } from '@/data/staffAdmin';

export type StepType = 'upload' | 'form' | 'signoff';
export type FileType = 'PDF' | 'JPG' | 'PNG';

export const STEP_TYPES: { value: StepType; label: string }[] = [
  { value: 'upload', label: 'Document upload' },
  { value: 'form', label: 'Form to fill' },
  { value: 'signoff', label: 'Sign-off' },
];

export const FILE_TYPES: FileType[] = ['PDF', 'JPG', 'PNG'];
export const FILE_EXTENSIONS: Record<FileType, string[]> = { PDF: ['.pdf'], JPG: ['.jpg', '.jpeg'], PNG: ['.png'] };
export const MAX_SIZES = [2, 5, 10, 20];

export interface BuilderStep {
  id: string;
  title: string;
  type: StepType;
  instructions: string;
  fileTypes: FileType[];
  maxMb: number;
  sample?: string;
  /** The stored file behind `sample`, on a school's own data. */
  sampleId?: string;
  required: boolean;
  fromVault: boolean;
  /** What the officer confirms on a sign-off step. */
  checklist: { id: string; text: string }[];
}

/** Everything an admin edits. A clearance has one draft and, once published, one live copy. */
export interface ClearanceContent {
  name: string;
  unitId?: string;
  officerId?: string;
  /** Id of the clearance that has to be finished first. */
  opensAfter?: string;
  /** More clearances that have to be finished first. The editor shows one and keeps the rest. */
  alsoAfter?: string[];
  steps: BuilderStep[];
}

export interface BuilderClearance {
  id: string;
  draft: ClearanceContent;
  published?: ClearanceContent;
  /** False while unpublished: students who have not started cannot see it. */
  live: boolean;
  version: number;
  publishedOn?: string;
  /** Orders publications, newest highest. */
  publishedAt: number;
  /** Students who have finished it. */
  completed: number;
  /** What the school's own API holds. The sample school saves nothing. */
  saved?: ClearanceContent;
  /** Students who have begun it. From then on its settings and steps are fixed. */
  sessions?: number;
  inProgress?: number;
}

export const sameContent = (a: ClearanceContent, b: ClearanceContent) => JSON.stringify(a) === JSON.stringify(b);

let created = 0;
export const newId = (kind: string) => `${kind}-${(created += 1)}-${Date.now().toString(36)}`;

export const newStep = (): BuilderStep => ({
  id: newId('step'),
  title: '',
  type: 'upload',
  instructions: '',
  fileTypes: FILE_TYPES,
  maxMb: 5,
  required: true,
  fromVault: true,
  checklist: [],
});

export const newClearance = (draft: ClearanceContent = { name: '', steps: [] }): BuilderClearance => ({
  id: newId('clearance'),
  draft,
  live: false,
  version: 0,
  publishedAt: 0,
  completed: 0,
});

/* ─── Sample clearances ─── */

const step = (id: string, title: string, instructions: string, more: Partial<BuilderStep> = {}): BuilderStep => ({ ...newStep(), id, title, instructions, ...more });

const DUES = 'Pay your faculty dues through the Bursary’s official channel, then upload the receipt here. The Bursary officer checks it before approving this step.';
const CONVOCATION = 'Upload the receipt for your convocation fee. The Bursary officer checks the amount and the session.';

export function buildClearances(): BuilderClearance[] {
  const published = (id: string, content: ClearanceContent, draft = content): BuilderClearance => ({
    id,
    draft,
    published: content,
    live: true,
    version: 3,
    publishedOn: '28 Oct 2026',
    publishedAt: 1,
    completed: CLEARANCE_PROGRESS.find((item) => item.id === id)?.cleared ?? 0,
  });

  const dues = step('dues', 'Upload faculty dues receipt', 'Upload the receipt you got after paying your faculty dues.');
  const convocation = step('convocation', 'Upload convocation fee receipt', CONVOCATION);
  const bursary = { name: 'Bursary Clearance', unitId: 'bursary', officerId: 'ngozi.eze', steps: [dues, convocation] };

  return [
    published('library', {
      name: 'Library Clearance',
      unitId: 'library',
      officerId: 'sani.bello',
      steps: [
        step('form', 'Library clearance form', 'Upload your completed library clearance form.', { sample: 'Library_Clearance_Form_Sample.pdf' }),
        step('slip', 'Return borrowed books slip', 'Upload the slip showing that you have returned every borrowed book.'),
      ],
    }),
    published('department', {
      name: 'Department Clearance',
      unitId: 'department',
      officerId: 'a.okoro',
      steps: [
        step('handover', 'Departmental handover form', 'Upload your handover form, filled in and signed by your supervisor.', { sample: 'Handover_Form_Sample.pdf' }),
        step('report', 'Project report submission', 'Upload your final project report.', { maxMb: 10 }),
      ],
    }),
    published('bursary', bursary, { ...bursary, steps: [{ ...dues, instructions: DUES }, { ...convocation, sample: 'Convocation_Fee_Sample.pdf' }] }),
    published('student-affairs', {
      name: 'Student Affairs Clearance',
      unitId: 'student-affairs',
      officerId: 'tunde.bakare',
      opensAfter: 'bursary',
      steps: [
        step('hostel', 'Hostel clearance', 'Visit the Student Affairs office with your hostel key and ID card. The officer will sign you off.', {
          type: 'signoff',
          checklist: ['Hostel key returned', 'No damage charges outstanding', 'ID card collected'].map((text, index) => ({ id: `check-${index}`, text })),
        }),
        step('id-card', 'ID card return', 'Upload proof that you have returned your ID card.', { sample: 'ID_Card_Return_Sample.pdf' }),
      ],
    }),
  ];
}

/* ─── Drafts and publishing ─── */

export const hasDraftChanges = ({ draft, published }: BuilderClearance) => published !== undefined && JSON.stringify(draft) !== JSON.stringify(published);

/** Added but never filled in, so it is not worth listing. */
export const isUntouched = ({ draft, version }: BuilderClearance) => version === 0 && !draft.name.trim() && !draft.unitId && draft.steps.length === 0;

export type ClearanceStatus = 'published' | 'changes' | 'unpublished' | 'new';

export function statusOf(clearance: BuilderClearance): ClearanceStatus {
  if (!clearance.published) return 'new';
  if (hasDraftChanges(clearance)) return 'changes';
  return clearance.live ? 'published' : 'unpublished';
}

export const nameOf = (content: ClearanceContent) => content.name.trim() || 'New clearance';
export const titleOf = (item: Pick<BuilderStep, 'title'>) => item.title.trim() || 'Untitled step';

/** The clearance that has to be finished first. One students cannot see never holds them up. */
export const lockedBehind = (content: ClearanceContent, clearances: BuilderClearance[]) =>
  clearances.find((clearance) => clearance.id === content.opensAfter && clearance.live);

/** True when finishing `id` already depends on `target`, so linking back would lock both. */
export function dependsOn(id: string, target: string, clearances: BuilderClearance[]): boolean {
  const seen = new Set<string>();
  let current: string | undefined = id;
  while (current && !seen.has(current)) {
    if (current === target) return true;
    seen.add(current);
    current = clearances.find((clearance) => clearance.id === current)?.draft.opensAfter;
  }
  return false;
}

export interface StepProblem {
  title?: string;
  instructions?: string;
  type?: string;
  checklist?: string;
}

export interface Problems {
  count: number;
  /** One plain sentence per place that needs fixing. */
  summary: string[];
  name?: string;
  unit?: string;
  officer?: string;
  steps: Record<string, StepProblem>;
}

/**
 * `live` follows the rules of the school's own API: a form needs its sample file, a
 * sign-off has no checklist, and only publishing needs an officer and open prerequisites.
 */
export function findProblems(clearance: BuilderClearance, clearances: BuilderClearance[], units: Unit[], live?: 'save' | 'publish'): Problems {
  const { draft } = clearance;
  const problems: Problems = { count: 0, summary: [], steps: {} };
  const name = draft.name.trim().toLowerCase();
  const unit = units.find((item) => item.id === draft.unitId);

  if (!name) problems.name = 'Give this clearance a name';
  else if (clearances.some((other) => other.id !== clearance.id && [other.draft, other.published].some((content) => content?.name.trim().toLowerCase() === name))) problems.name = 'Another clearance already has this name';
  if (!unit) problems.unit = 'Choose a unit';
  else if (live) {
    if (live === 'publish' && unit.needsOfficer) problems.officer = 'Add an officer who can review';
  } else if (!unit.officers.some((officer) => officer.id === draft.officerId)) problems.officer = 'Choose a reviewing officer';
  for (const problem of [problems.name, problems.unit, problems.officer]) {
    if (problem) {
      problems.count += 1;
      problems.summary.push(`${problem}.`);
    }
  }

  const blockers = live === 'publish' ? clearances.filter((other) => !other.live && [draft.opensAfter, ...(draft.alsoAfter ?? [])].includes(other.id)) : [];
  blockers.forEach((other) => {
    problems.count += 1;
    problems.summary.push(`Publish ${nameOf(other.draft)} first, because this one opens after it.`);
  });

  draft.steps.forEach((item, index) => {
    const found: StepProblem = {};
    const needs: string[] = [];
    if (item.type === 'form' && live && !item.sampleId) {
      found.type = 'Attach the form students download and fill in';
      needs.push('the form to fill in');
    }
    if (item.type === 'form' && !live) {
      problems.count += 1;
      problems.steps[item.id] = { type: 'Setting up a form isn’t ready yet. Choose another step type to publish this step.' };
      problems.summary.push(`Step ${index + 1} is a form, which can’t be published yet.`);
      return;
    }
    if (!item.title.trim()) {
      found.title = 'Give this step a title students will recognise';
      needs.push('a title');
    }
    if (!item.instructions.trim()) {
      found.instructions = 'Add instructions so students know what to do';
      needs.push('instructions for students');
    }
    if (!live && item.type === 'signoff' && !item.checklist.some((check) => check.text.trim())) {
      found.checklist = 'Add at least one thing for the officer to confirm';
      needs.push('something for the officer to confirm');
    }
    const total = Object.keys(found).length;
    if (!total) return;
    problems.count += total;
    problems.steps[item.id] = found;
    const list = needs.length > 2 ? `${needs.slice(0, -1).join(', ')} and ${needs.at(-1)}` : needs.join(' and ');
    problems.summary.push(`Step ${index + 1} needs ${list}.`);
  });
  return problems;
}

/** What gets published: no stray spaces, no empty checklist lines, nothing left over from another step type. */
export const tidy = (content: ClearanceContent): ClearanceContent => ({
  ...content,
  name: content.name.trim(),
  steps: content.steps.map((item) => ({
    ...item,
    title: item.title.trim(),
    instructions: item.instructions.trim(),
    sample: item.type === 'signoff' ? undefined : item.sample,
    ...('sampleId' in item && { sampleId: item.type === 'signoff' ? undefined : item.sampleId }),
    checklist: item.type === 'signoff' ? item.checklist.map((check) => ({ ...check, text: check.text.trim() })).filter((check) => check.text) : [],
  })),
});

/** A copy with its own ids. Without details only the unit, officer and opening rule come along. */
export const copyOf = (content: ClearanceContent, name: string, withDetails: boolean): ClearanceContent => ({
  ...content,
  name,
  steps: withDetails ? content.steps.map((item) => ({ ...item, id: newId('step'), checklist: item.checklist.map((check) => ({ ...check, id: newId('check') })) })) : [],
});

/* ─── What changed since the last version ─── */

export interface Change {
  id: string;
  kind: 'edited' | 'added' | 'removed';
  title: string;
  detail: string;
}

const sentence = (parts: string[]) => {
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
  return text[0].toUpperCase() + text.slice(1);
};

export function describeChanges({ draft, published }: BuilderClearance): Change[] {
  if (!published) {
    return draft.steps.map((item, index) => ({ id: item.id, kind: 'added', title: `Step ${index + 1} · ${titleOf(item)}`, detail: 'New step' }));
  }
  const changes: Change[] = [];

  const settings = [
    draft.name !== published.name && 'name',
    draft.unitId !== published.unitId && 'assigned unit',
    draft.officerId !== published.officerId && 'reviewing officer',
    draft.opensAfter !== published.opensAfter && 'opening rule',
  ].filter((part): part is string => Boolean(part));
  if (settings.length) changes.push({ id: 'settings', kind: 'edited', title: 'Clearance settings', detail: `${sentence(settings)} changed` });

  draft.steps.forEach((item, index) => {
    const title = `Step ${index + 1} · ${titleOf(item)}`;
    const before = published.steps.find((old) => old.id === item.id);
    if (!before) {
      changes.push({ id: item.id, kind: 'added', title, detail: 'New step' });
      return;
    }
    const updated = [
      before.title !== item.title && 'title',
      before.type !== item.type && 'step type',
      before.instructions !== item.instructions && 'instructions',
      (before.fileTypes.join() !== item.fileTypes.join() || before.maxMb !== item.maxMb) && 'accepted files',
      JSON.stringify(before.checklist) !== JSON.stringify(item.checklist) && 'checklist',
      (before.required !== item.required || before.fromVault !== item.fromVault) && 'student options',
    ].filter((part): part is string => Boolean(part));
    const sample = before.sample === item.sample ? '' : !before.sample ? 'Sample file added' : item.sample ? 'Sample file replaced' : 'Sample file removed';
    if (updated.length) changes.push({ id: item.id, kind: 'edited', title, detail: `${sentence(updated)} updated${sample ? ` · ${sample}` : ''}` });
    else if (sample) changes.push({ id: item.id, kind: before.sample ? 'edited' : 'added', title, detail: sample });
  });

  published.steps.forEach((item) => {
    if (!draft.steps.some((kept) => kept.id === item.id)) changes.push({ id: item.id, kind: 'removed', title: titleOf(item), detail: 'Step removed' });
  });

  const kept = (steps: BuilderStep[], other: BuilderStep[]) => steps.filter((item) => other.some((match) => match.id === item.id)).map((item) => item.id).join();
  if (kept(draft.steps, published.steps) !== kept(published.steps, draft.steps)) changes.push({ id: 'order', kind: 'edited', title: 'Order of steps', detail: 'Students complete them in a new order' });
  return changes;
}

/* ─── Units ─── */

/** Fills in which clearances each unit looks after. A move that is still a draft is marked as planned. */
export function withClearances(units: Unit[], clearances: BuilderClearance[]): Unit[] {
  return units.map((unit) => ({
    ...unit,
    clearances: clearances.flatMap(({ id, draft, published }): UnitClearance[] => {
      const current = published ?? draft;
      if (current.unitId === unit.id) return [{ id, name: nameOf(current), steps: current.steps.length, officerId: current.officerId, unfinished: published ? (UNFINISHED[id] ?? 0) : undefined }];
      return draft.unitId === unit.id ? [{ id, name: nameOf(draft), steps: draft.steps.length, planned: true }] : [];
    }),
  }));
}

const canReview = (unit: Unit, permissions: string[] | null) => (permissions ?? unit.permissions).includes('approve_clearance');

/** On a school's own data nobody is picked: any officer of the unit who may review can. */
export const officerIn = (unit: Unit | undefined, officerId?: string) =>
  unit?.catalog ? unit.officers.find((officer) => officer.status === 'active' && canReview(unit, officer.permissions)) : unit?.officers.find((officer) => officer.id === officerId);
