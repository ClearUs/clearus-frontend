'use client';

import type {
  AccountResponse,
  AssetResponse,
  ClearanceDashboardItemResponse,
  ClearanceDashboardResponse,
  ClearanceProcessDetailResponse,
  ClearanceProcessStepResponse,
  ClearanceSessionResponse,
  ClearanceStepDetailResponse,
  NotificationListResponse,
  NotificationPreferenceResponse,
  NotificationResponse,
  RegistrationUnitNode,
  SearchResponse,
  StudentRegistrationUnitsResponse,
  StudentResponse,
  VaultDashboardResponse,
  VaultDocumentResponse,
} from '@/lib/api/schema';
import type { ClearanceItem, ClearanceStatus, ClearanceStep, StepStatus, StudentState } from '@/data/studentClearances';
import type { NotificationItem } from '@/data/studentNotifications';
import type { OverviewContentData } from '@/data/studentOverview';
import type { TimelineEvent } from '@/data/studentTimeline';
import { formatBytes, type VaultDocument } from '@/data/studentVault';
import { api } from '@/lib/live/api';
import { clock, daysAgo, either, fileType, fullName, longDay, plural, shortDay, stamp } from '@/lib/live/format';

export interface StudentRecord {
  id: string;
  name: string;
  matricNo: string;
  level: number;
  faculty: string;
  department: string;
  email: string;
  phone: string;
  passwordChangedAt?: string;
  photo: string | null;
}

export interface StudentData {
  record: StudentRecord;
  clearances: ClearanceItem[];
  documents: VaultDocument[];
  notifications: NotificationItem[];
  events: TimelineEvent[];
  storage: { usedBytes: number; quotaBytes: number };
  state: StudentState;
  overview: OverviewContentData;
}

/* ─── Reading ─── */

const NOTIFICATION_PAGE = 50;
const NOTIFICATION_PAGES = 4;

async function readNotifications(): Promise<NotificationResponse[]> {
  const page = (number: number) => api.get<NotificationListResponse>('/notifications/', { page: number, page_size: NOTIFICATION_PAGE });
  const first = await page(1);
  const others = Array.from({ length: Math.min(first.total_pages, NOTIFICATION_PAGES) - 1 }, (_, index) => page(index + 2));
  return [first, ...(await Promise.all(others))].flatMap((item) => item.items);
}

/** The department and the faculty above it. */
function placeOf(unitId: string | null | undefined, nodes: RegistrationUnitNode[], above?: RegistrationUnitNode): { faculty: string; department: string } | null {
  for (const node of nodes) {
    if (node.id === unitId) return { faculty: above?.name ?? '', department: node.name };
    const inside = placeOf(unitId, node.children ?? [], node);
    if (inside) return inside;
  }
  return null;
}

interface Opened {
  item: ClearanceDashboardItemResponse;
  detail: ClearanceProcessDetailResponse | null;
  steps: Map<string, ClearanceStepDetailResponse>;
}

const SIGN_OFF = 'SIGN_OFF';
const NOT_SENT = ['PENDING', 'ACTION_REQUIRED'];

const openClearance = async (item: ClearanceDashboardItemResponse): Promise<Opened> => {
  if (!item.session_id) return { item, detail: null, steps: new Map() };
  const read = () => api.get<ClearanceProcessDetailResponse>(`/workflows/clearances/${item.session_id}/`);
  let detail = await read();
  // The student has nothing to give for a step an officer signs, so it is sent for them.
  const toSign = detail.steps.filter((step) => step.requirement_type === SIGN_OFF && !step.is_locked && NOT_SENT.includes(step.status));
  if (toSign.length && item.status !== 'CLOSED' && item.status !== 'LOCKED') {
    await Promise.allSettled(toSign.map((step) => sendStep(step.step_id, {})));
    detail = await read();
  }
  // Every step is in, but the hand-in itself was cut off: finish it.
  if (detail.can_submit && !detail.is_submitted) {
    try {
      await api.post<ClearanceSessionResponse>(`/workflows/clearances/${item.session_id}/submit/`);
      detail = await read();
    } catch {
      // The page still opens; the next visit tries again.
    }
  }
  const steps = await Promise.all(detail.steps.map((step) => api.get<ClearanceStepDetailResponse>(`/workflows/steps/${step.step_id}/detail/`)));
  return { item, detail, steps: new Map(steps.map((step) => [step.step_id, step])) };
};

export async function loadStudent(): Promise<StudentData> {
  const [student, account, dashboard, vault, notices, units] = await Promise.all([
    api.get<StudentResponse>('/iam/students/me/'),
    api.get<AccountResponse>('/core/users/me/'),
    api.get<ClearanceDashboardResponse>('/workflows/clearances/dashboard/'),
    api.get<VaultDashboardResponse>('/vault/dashboard/'),
    readNotifications(),
    // Only names the faculty and department, so the portal opens without it.
    api.get<StudentRegistrationUnitsResponse>('/iam/students/registration/units/').catch(() => null),
  ]);
  const opened = await Promise.all([...dashboard.clearances].sort((a, b) => a.order - b.order).map(openClearance));

  const clearances = opened.map((entry, index) => toClearance(entry, index, vault.documents, notices));
  const documents = vault.documents.map((item) => toDocument(item, clearances));
  const place = placeOf(student.academic_unit, units?.academic_units ?? []);
  return {
    record: {
      id: student.id ?? '',
      name: fullName(account),
      matricNo: student.matric_number,
      level: student.level,
      faculty: place?.faculty ?? '',
      department: place?.department ?? '',
      email: account.email ?? '',
      phone: account.phone_number ?? '',
      passwordChangedAt: account.password_changed_at ?? undefined,
      photo: student.user.profile_picture ?? null,
    },
    clearances,
    documents,
    notifications: notices.map((item) => toNotification(item, clearances)),
    events: toEvents(notices, vault.documents, opened, clearances),
    storage: { usedBytes: vault.metrics.storage_used_bytes, quotaBytes: vault.metrics.storage_quota_bytes },
    ...overviewOf(clearances, documents, notices),
  };
}

/* ─── Clearances ─── */

function stepStatus(step: ClearanceProcessStepResponse, detail: ClearanceStepDetailResponse | undefined, clearance: ClearanceDashboardItemResponse): StepStatus {
  const status = `${step.status} ${step.status_label}`.toUpperCase();
  if (/APPROV|CLEARED/.test(status)) return 'approved';
  if (clearance.status === 'CLOSED') return 'closed';
  if (/REJECT|RETURN/.test(status)) return 'returned';
  // A step an officer only signs has no file, so its status says that it was sent.
  if (step.submitted_asset_id || step.status === 'SUBMITTED') return 'in_review';
  if (step.is_locked) return 'locked';
  // The clearance itself is still there, but its closing date has passed.
  return detail?.is_closed ? 'paused' : 'pending';
}

function toStep(step: ClearanceProcessStepResponse, detail: ClearanceStepDetailResponse | undefined, clearance: ClearanceDashboardItemResponse, notices: NotificationResponse[]): ClearanceStep {
  const status = stepStatus(step, detail, clearance);
  const accepts = detail?.accepted_file_types?.length ? detail.accepted_file_types : ['PDF', 'JPG', 'PNG'];
  const maxBytes = detail?.max_upload_size_bytes ?? 5 * 1048576;
  const sent = detail?.current_submission;
  const sample = detail?.sample_document;
  const feedback = status === 'returned' ? detail?.rejection_feedback : null;
  const name = step.name;
  const signOff = step.requirement_type === SIGN_OFF;
  const thing = name.replace(/^(upload|submit|provide|return)\s+/i, '');
  const approval = notices.find((item) => item.kind === 'step_approved' && item.link?.target_id === step.step_id);
  const limit = `up to ${formatBytes(maxBytes).replace('.0', '')}`;
  return {
    id: step.step_id,
    name,
    shortTitle: thing[0].toUpperCase() + thing.slice(1),
    hint: signOff ? 'Signed by the officer · nothing to upload' : `${either(accepts)} · ${limit}`,
    requirement: signOff ? 'The officer signs this step. There is nothing to upload.' : `Required: ${thing[0].toLowerCase()}${thing.slice(1)} (${either(accepts)}).`,
    aboutText: detail?.about_step ?? step.description ?? '',
    workflow: detail?.how_it_works?.length ? [...detail.how_it_works].sort((a, b) => a.step - b.step).map((item) => ({ heading: item.title, detail: item.description })) : undefined,
    sample: sample
      ? {
          name: sample.filename,
          type: sample.file_type.toUpperCase(),
          size: sample.size_formatted,
          pages: sample.page_count ? plural(sample.page_count, 'page') : undefined,
          description: sample.description ?? '',
          downloadLabel: 'Download sample',
          assetId: sample.asset_id,
          url: sample.download_url,
        }
      : undefined,
    status,
    fileName: sent?.filename,
    fileMeta: sent ? `${sent.file_type.toUpperCase()} · ${sent.size_formatted}` : undefined,
    uploadedOn: sent?.submitted_at ? `${shortDay(sent.submitted_at)}, ${clock(sent.submitted_at)}` : undefined,
    approvedOn: approval ? shortDay(approval.created_at) : undefined,
    returned: feedback
      ? { by: feedback.returned_by, date: shortDay(feedback.returned_at), reason: feedback.comments, notice: feedback.comments }
      : undefined,
    documentId: sent?.asset_id ?? step.submitted_asset_id ?? undefined,
    accepts,
    maxBytes,
    signOff,
  };
}

const DAYS_BEFORE_WARNING = 3;
const isOpen = (step: ClearanceStep) => step.status === 'pending' || step.status === 'returned';

/** Whole days until a clearance closes, when that is close enough to warn about. */
function closingIn(closesAt: string | null | undefined): number | null {
  if (!closesAt) return null;
  const days = -daysAgo(closesAt);
  return days >= 0 && days <= DAYS_BEFORE_WARNING ? days : null;
}

const leftText = (days: number) => (days === 0 ? 'Closes today' : `${plural(days, 'day')} left`);

function toClearance({ item, detail, steps: details }: Opened, index: number, vault: VaultDocumentResponse[], notices: NotificationResponse[]): ClearanceItem {
  const steps = [...(detail?.steps ?? [])].sort((a, b) => a.order - b.order).map((step) => {
    const mapped = toStep(step, details.get(step.step_id), item, notices);
    const stored = vault.find((file) => file.id === mapped.documentId);
    return stored && !mapped.fileName
      ? { ...mapped, fileName: stored.original_filename, fileMeta: `${fileType(stored.original_filename)} · ${formatBytes(stored.size_bytes)}`, uploadedOn: shortDay(stored.created_at) }
      : { ...mapped, uploadedOn: mapped.uploadedOn ?? shortDay(stored?.created_at) };
  });
  const status = ((): ClearanceStatus => {
    if (item.status === 'APPROVED') return 'approved';
    if (item.status === 'CLOSED') return 'closed';
    if (item.status === 'LOCKED' || item.is_locked) return 'locked';
    if (steps.some((step) => step.status === 'returned')) return 'returned';
    if (steps.some((step) => step.status === 'paused')) return 'paused';
    if (item.status === 'SUBMITTED' || (steps.length > 0 && !steps.some(isOpen))) return 'in_review';
    return item.status === 'NOT_STARTED' ? 'ready' : 'action_required';
  })();
  const total = item.total_steps;
  const provided = steps.filter((step) => step.fileName || step.status === 'approved').length;
  const days = status === 'approved' || status === 'in_review' || status === 'closed' ? null : closingIn(detail?.closes_at);
  const progressNote = {
    approved: `${total} of ${total} steps`,
    locked: item.unlocks_after ? `Unlocks after ${item.unlocks_after.replace(/ clearance$/i, '')}` : 'Locked',
    closed: 'Closed',
    in_review: `${plural(provided, 'document')} uploaded`,
  }[status as string] ?? (days !== null ? leftText(days) : provided > 0 ? `${provided} of ${total} uploaded` : `0 of ${total} steps`);
  const officer = detail?.officer_name || item.officer_name || item.officer_role;
  const reviewTime = detail?.review_time ?? '';
  const approval = notices.find((notice) => notice.kind === 'clearance_approved' && notice.link?.target_id === item.session_id);
  const closed = status === 'closed';
  const notice: ClearanceItem['notice'] = closed
    ? { tone: 'plain', lead: 'This clearance is closed.', body: 'Nothing more can be handed in, and it no longer counts towards your progress. Contact the Registry if you have questions.' }
    : status === 'paused'
      ? { tone: 'red', lead: 'The clearance deadline has passed.', body: `${detail?.closes_at ? `Closed on ${longDay(detail.closes_at)}. ` : ''}Contact the Registry to continue.` }
      : status === 'in_review'
        ? { tone: 'green', lead: 'Documents received.', body: `${officer || item.unit_name} is reviewing them.${reviewTime ? ` This usually takes ${reviewTime.toLowerCase()}.` : ''}` }
        : status === 'locked'
          ? { tone: 'plain', lead: 'Not open yet.', body: `${item.unlocks_after ? `This clearance opens once your ${item.unlocks_after} is approved. ` : ''}Nothing is needed from you yet.` }
          : undefined;
  return {
    id: item.template_id,
    sessionId: item.session_id ?? undefined,
    number: index + 1,
    title: item.name,
    department: item.unit_name,
    officer: closed ? '' : officer,
    officerEmail: detail?.help_contact.email ?? undefined,
    status,
    reviewTime,
    closesOn: longDay(detail?.closes_at),
    progressNote,
    progressTone: status === 'approved' ? 'green' : status === 'returned' || status === 'hold' ? 'red' : days !== null ? 'amber' : 'grey',
    progress: status === 'approved' ? 1 : (detail?.progress_percentage ?? 0) / 100,
    notice,
    approvedOn: approval ? longDay(approval.created_at) : undefined,
    opensAfter: item.unlocks_after ?? undefined,
    startable: !item.session_id && status === 'ready',
    steps,
  };
}

/* ─── Vault ─── */

export function toDocument(item: VaultDocumentResponse, clearances: ClearanceItem[]): VaultDocument {
  const used = item.used_in[0];
  const clearance = used && clearances.find((entry) => entry.steps.some((step) => step.id === used.step_id));
  const step = clearance?.steps.find((entry) => entry.id === used.step_id);
  const status = step?.status === 'approved' || step?.status === 'returned' || step?.status === 'in_review' ? step.status : 'stored';
  const reviewed = status === 'approved' || status === 'returned';
  return {
    id: item.id,
    title: item.title && item.title !== item.original_filename ? item.title : undefined,
    fileName: item.original_filename,
    type: fileType(item.original_filename),
    size: formatBytes(item.size_bytes),
    sizeBytes: item.size_bytes,
    uploadedAt: stamp(item.created_at),
    usedIn: used?.template_name ?? 'Student record',
    status,
    reviewedBy: reviewed ? step?.returned?.by ?? clearance?.officer : undefined,
    reviewedAt: reviewed ? step?.returned?.date || step?.approvedOn : undefined,
    url: item.download_url,
  };
}

/* ─── Notifications ─── */

const isPayment = (text: string) => /receipt|payment|fee|dues/i.test(text);

const targetOf = (item: NotificationResponse, clearances: ClearanceItem[]) => {
  const clearance = clearances.find((entry) => entry.steps.some((step) => step.id === item.link?.target_id));
  const step = clearance?.steps.find((entry) => entry.id === item.link?.target_id);
  return clearance && step ? { clearance, step } : null;
};

function toNotification(item: NotificationResponse, clearances: ClearanceItem[]): NotificationItem {
  const age = daysAgo(item.created_at);
  const sameMonth = age < 31 && new Date(item.created_at).getMonth() === new Date().getMonth();
  const target = targetOf(item, clearances);
  const receipt = item.kind === 'step_reminder' && isPayment(`${item.title} ${item.body}`);
  const icons: Partial<Record<NotificationResponse['kind'], NotificationItem['iconType']>> = {
    step_approved: 'approved',
    clearance_approved: 'approved',
    clearance_unlocked: 'unlocked',
    step_returned: 'returned',
    clearance_closed: 'returned',
    step_reminder: receipt ? 'clock' : 'upload',
  };
  return {
    id: item.id,
    group: age === 0 ? 'TODAY' : sameMonth ? 'EARLIER THIS MONTH' : 'EARLIER',
    time: age === 0 ? clock(item.created_at) : `${shortDay(item.created_at)} · ${clock(item.created_at)}`,
    title: item.title,
    body: item.body,
    isUnread: !item.is_read,
    category: item.category === 'approvals' ? 'approvals' : receipt ? 'receipts' : 'reminders',
    iconType: icons[item.kind] ?? 'clock',
    short: { title: item.title, body: item.body },
    action: target && isOpen(target.step) ? { label: target.step.status === 'returned' ? 'Resubmit' : receipt ? 'Upload receipt' : 'Upload file', clearanceId: target.clearance.id, stepId: target.step.id } : undefined,
  };
}

/* ─── Timeline ─── */

/** The API keeps no history for students, so it is put together from their notifications and uploads. */
function toEvents(notices: NotificationResponse[], vault: VaultDocumentResponse[], opened: Opened[], clearances: ClearanceItem[]): TimelineEvent[] {
  const kinds: Partial<Record<NotificationResponse['kind'], Pick<TimelineEvent, 'category' | 'badge'>>> = {
    step_approved: { category: 'approvals', badge: { text: 'Approved', variant: 'approved' } },
    clearance_approved: { category: 'approvals', badge: { text: 'Approved', variant: 'approved' } },
    step_returned: { category: 'rejections', badge: { text: 'Returned', variant: 'returned' } },
    clearance_unlocked: { category: 'system' },
    clearance_closed: { category: 'system' },
    step_reminder: { category: 'receipts' },
  };
  const officeOf = (item: NotificationResponse) => {
    const clearance = targetOf(item, clearances)?.clearance ?? clearances.find((_, index) => opened[index].item.session_id === item.link?.target_id);
    return clearance ? [clearance.officer, clearance.department].filter(Boolean).join(' · ') : 'ClearUs';
  };
  const events = [
    ...notices.flatMap((item) => {
      const kind = kinds[item.kind];
      if (!kind) return [];
      const waiting = item.kind === 'step_reminder' && targetOf(item, clearances)?.step.status === 'pending';
      return [{ at: item.created_at, event: { id: item.id, title: item.title, description: item.body, meta: officeOf(item), ...kind, badge: waiting ? { text: 'Action required', variant: 'action_required' as const } : kind.badge } }];
    }),
    ...vault.map((item) => ({
      at: item.created_at,
      event: {
        id: `file-${item.id}`,
        title: `${item.used_in[0]?.requirement_name.replace(/^upload\s+/i, '').replace(/^\w/, (letter) => letter.toUpperCase()) ?? 'Document'} uploaded`,
        description: item.used_in.length ? `You added ${item.original_filename} to your ${item.used_in[0].template_name}.` : `You added ${item.original_filename} to your vault.`,
        meta: 'Submitted by you',
        category: 'uploads' as const,
        attachedDocName: item.original_filename,
        attachedDocId: item.id,
      },
    })),
    ...opened.flatMap(({ item, detail }) =>
      detail?.submitted_at
        ? [{ at: detail.submitted_at, event: { id: `sent-in-${item.session_id}`, title: `${item.name} sent for review`, description: `Your documents went to ${detail.officer_name || item.unit_name}.`, meta: 'Submitted by you', category: 'uploads' as const } }]
        : []
    ),
  ];
  return events
    .sort((a, b) => b.at.localeCompare(a.at))
    .map(({ at, event }) => ({ ...event, time: clock(at), dateGroup: `${daysAgo(at) === 0 ? 'TODAY · ' : ''}${longDay(at).toUpperCase()}` }));
}

/* ─── The dashboard's wording ─── */

function overviewOf(clearances: ClearanceItem[], documents: VaultDocument[], notices: NotificationResponse[]): Pick<StudentData, 'state' | 'overview'> {
  const counted = clearances.filter((item) => item.status !== 'closed');
  const approved = counted.filter((item) => item.status === 'approved');
  const next = counted.flatMap((clearance) => clearance.steps.filter((step) => step.status === 'pending').map((step) => ({ clearance, step })))[0];
  const back = counted.flatMap((clearance) => clearance.steps.filter((step) => step.status === 'returned').map((step) => ({ clearance, step })));
  const start = counted.find((item) => item.status === 'ready');
  const reviewing = counted.find((item) => item.status === 'in_review');
  const paused = counted.find((item) => item.status === 'paused');
  const closed = clearances.filter((item) => item.status === 'closed');
  const soon = counted.find((item) => item.progressTone === 'amber');
  const left = counted.length - approved.length;

  const rail = {
    eyebrow: 'Clearances',
    percent: counted.length ? Math.round((approved.length / counted.length) * 100) : 0,
    activity: notices
      .filter((item) => ['step_approved', 'clearance_approved', 'step_returned', 'clearance_unlocked', 'clearance_closed'].includes(item.kind))
      .slice(0, 3)
      .map((item) => ({ title: item.title, meta: `${targetOf(item, clearances)?.clearance.officer || 'ClearUs'} · ${shortDay(item.created_at)}`, tone: item.kind === 'step_returned' ? ('red' as const) : undefined })),
    files: documents.slice(0, 3).map((item) => ({ id: item.id, name: item.title ?? item.fileName, meta: `${item.type} · ${item.size}`, badge: { in_review: 'In review', returned: 'Returned' }[item.status as string] })),
  };
  const all = { label: 'View all clearances', action: { type: 'section', section: 'clearances' } } as const;
  const timeline = { label: 'See timeline', action: { type: 'section', section: 'timeline' } } as const;
  const registry = { label: 'Contact the Registry', action: { type: 'registry' } } as const;
  const go = next
    ? { label: `Continue: ${next.step.name}`, action: { type: 'upload', clearanceId: next.clearance.id, stepId: next.step.id } as const }
    : start
      ? { label: `Start ${start.title}`, action: { type: 'clearance', clearanceId: start.id } as const }
      : { ...all, label: 'View my clearances' };
  const task = next ? `${next.step.name.replace(/^Upload (?!your)/i, 'Upload your ')} to continue your ${next.clearance.title}.` : start ? `Your ${start.title} is open. Start it to see what to upload.` : '';
  const closedBanner = closed.length
    ? { tone: 'amber' as const, title: `${closed[0].title} is closed`, body: 'Nothing more can be handed in. It no longer counts towards your progress.' }
    : undefined;

  if (counted.length === 0) {
    return {
      state: 'not-started',
      overview: { ...rail, banner: closedBanner, title: 'Welcome, {name}', body: 'Your school has not opened any clearances yet. They will show up here as soon as they are ready.', primary: { ...all, label: 'View my clearances' }, secondary: registry },
    };
  }
  if (left === 0) {
    return {
      state: 'cleared',
      overview: { ...rail, eyebrow: 'Clearance complete', title: 'You are fully cleared, {name}!', body: `${counted.length === 1 ? 'Your clearance is' : `All ${counted.length} clearances are`} approved.`, primary: { ...all, label: 'View my clearances' }, secondary: { ...timeline, label: 'View timeline' } },
    };
  }
  if (back.length > 0) {
    const { clearance, step } = back[0];
    return {
      state: 'returned',
      overview: {
        ...rail,
        banner: { tone: 'returned', title: back.length === 1 ? 'One step was returned' : `${back.length} steps were returned`, body: `${clearance.title} needs a corrected document before you can continue.`, button: { label: 'Fix now', action: { type: 'clearance', clearanceId: clearance.id, stepId: step.id } } },
        title: 'Action needed, {name}',
        body: `${step.returned?.by ?? clearance.officer} returned your ${step.shortTitle.toLowerCase()}. Correct it, upload it again and your clearance will move on.`,
        primary: { label: 'Fix & resubmit', action: { type: 'upload', clearanceId: clearance.id, stepId: step.id } },
        secondary: { label: 'Message officer', action: { type: 'message', clearanceId: clearance.id, stepId: step.id } },
      },
    };
  }
  if (paused) {
    const body = `${paused.closesOn ? `Closed on ${paused.closesOn}. ` : ''}Contact the Registry to continue.`;
    return {
      state: 'closed',
      overview: { ...rail, banner: { tone: 'red', title: 'The clearance deadline has passed', body }, title: 'Your clearance is paused', body: `${body} Your approved clearances are kept.`, primary: { ...registry }, secondary: all },
    };
  }
  if (approved.length === 0 && !next && !reviewing && start) {
    return {
      state: 'not-started',
      overview: { ...rail, banner: closedBanner, title: 'Welcome, {name}', body: `Your clearances are yet to begin. Start with ${start.title}.`, primary: { ...go, label: 'Start clearance' }, secondary: { label: 'How it works', action: { type: 'how' } } },
    };
  }
  if (soon && (next || start)) {
    return {
      state: 'closing',
      overview: { ...rail, banner: { tone: 'orange', title: `${soon.title}: ${soon.progressNote.toLowerCase()}`, body: 'Upload your outstanding documents now to keep your clearances moving.' }, title: 'Time is running out, {name}', body: `${soon.title} closes on ${soon.closesOn}. ${task}`, primary: go, secondary: all },
    };
  }
  if (next || start) {
    return { state: 'welcome', overview: { ...rail, banner: closedBanner, title: 'Welcome back, {name}', body: `You have ${plural(left, 'clearance')} left. ${task}`, primary: go, secondary: all } };
  }
  const file = reviewing?.steps.find((step) => step.status === 'in_review' && step.documentId);
  return {
    state: 'in-review',
    overview: {
      ...rail,
      banner: closedBanner,
      title: 'Almost there, {name}',
      body: reviewing ? `We received your documents. ${reviewing.officer || reviewing.department} is reviewing them now.${reviewing.reviewTime ? ` This usually takes ${reviewing.reviewTime.toLowerCase()}.` : ''}` : 'Your next clearance opens once the one before it is approved.',
      primary: file ? { label: 'View document', icon: 'eye', action: { type: 'document', fileName: file.documentId! } } : all,
      secondary: timeline,
    },
  };
}

/** What the dashboard says when nothing could be loaded. */
export function overviewWhenOffline(): OverviewContentData {
  return {
    banner: navigator.onLine ? undefined : { tone: 'amber', title: 'You are offline', body: 'Check your connection. Your progress is safe.', button: { label: 'Try again', action: { type: 'refresh' } } },
    eyebrow: 'Clearances',
    title: 'We could not load your clearances',
    body: navigator.onLine ? 'Something went wrong on our side. Your progress is safe. Try again in a moment.' : 'Your progress is safe. Try again once you are back online.',
    primary: { label: 'Try again', action: { type: 'refresh' } },
    secondary: { label: 'Contact Registry', action: { type: 'registry' } },
    percent: null,
    activity: [],
    files: [],
  };
}

/* ─── Writing ─── */

const uploads = new WeakMap<File, string>();

/** Stores a file once, even when a later part failed and is tried again. */
export async function storeFile(file: File, signal?: AbortSignal): Promise<string> {
  const known = uploads.get(file);
  if (known) return known;
  const body = new FormData();
  body.append('file', file);
  const asset = await api.post<AssetResponse>('/vault/upload/', body, signal);
  uploads.set(file, asset.id);
  return asset.id;
}

function sendStep(stepId: string, payload: { submitted_asset_id?: string }, signal?: AbortSignal) {
  const body = new FormData();
  body.append('payload', JSON.stringify(payload));
  return api.patch<{ session: string }>(`/workflows/steps/${stepId}/submit/`, body, signal);
}

/** Puts a stored file on a step, or sends a step that needs none. The clearance is handed in when it was the last one needed. */
export async function provideStep(stepId: string, assetId?: string, signal?: AbortSignal): Promise<void> {
  const step = await sendStep(stepId, assetId ? { submitted_asset_id: assetId } : {}, signal);
  const detail = await api.get<ClearanceProcessDetailResponse>(`/workflows/clearances/${step.session}/`);
  if (detail.can_submit && !detail.is_submitted) await api.post(`/workflows/clearances/${step.session}/submit/`);
}

export const startClearance = (studentId: string, templateId: string) => api.post<ClearanceSessionResponse>('/workflows/sessions/start/', { student_profile_id: studentId, template_id: templateId });
export const renameFile = (id: string, title: string) => api.patch<VaultDocumentResponse>(`/vault/${id}/title/`, { title });
export const deleteFile = (id: string) => api.remove(`/vault/${id}/`);
export const markRead = (id: string) => api.post<NotificationResponse>(`/notifications/${id}/read/`);
export const markAllRead = () => api.post('/notifications/read-all/');
export const searchAll = (term: string, signal: AbortSignal) => api.get<SearchResponse>('/workflows/search/', { q: term }, signal);

/* ─── Notification preferences ─── */

export const readPreferences = () => api.get<NotificationPreferenceResponse[]>('/notifications/preferences/');
export const savePreferences = (preferences: { kind: string; in_app?: boolean; email?: boolean }[]) => api.patch<NotificationPreferenceResponse[]>('/notifications/preferences/', { preferences });
