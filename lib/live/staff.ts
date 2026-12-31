import type {
  AccountResponse,
  AuditEntryResponse,
  BuilderClearanceCardResponse,
  ClearanceBuilderDetailResponse,
  ClearanceBuilderOverviewResponse,
  MyActivityResponse,
  NotificationListResponse,
  NotificationResponse,
  OfficerDashboardResponse,
  ProgressStatus,
  QueueDocumentResponse,
  QueueItemResponse,
  QueueResponse,
  QueueSessionDetailResponse,
  QueueStepDetailResponse,
  QueueStudentDetailResponse,
  RegistrationUnitNode,
  SearchResponse,
  StaffMeResponse,
  StudentDetailResponse,
  StudentHistoryEventResponse,
  StudentListItemResponse,
  PaginatedStudentsResponse,
  StudentRegistrationUnitsResponse,
  StudentReminderResponse,
  StudentSearchResultResponse,
} from '@/lib/api/schema';
import { api } from '@/lib/live/api';
import { ago, clock12, either, fileType, fullName, isToday, longDay, shortDay } from '@/lib/live/format';
import type { ClearanceProcess, ClearanceStep, Decision, OfficerNotification, StepStatus, StudentClearance, StudentRecord, StudentStatus, Submission } from '@/data/staffOfficer';
import type { StaffProfile, StaffRole } from '@/types';

/* ─── Who is signed in ─── */

export async function readProfile(role: StaffRole, signal?: AbortSignal): Promise<StaffProfile> {
  const [me, account] = await Promise.all([api.get<StaffMeResponse>('/iam/staff/me/', undefined, signal), api.get<AccountResponse>('/core/users/me/', undefined, signal)]);
  const name = fullName(me.user);
  const roles = (me.roles ?? []).filter((item) => item.status === 'ACTIVE');
  const units = [...new Set(roles.map((item) => item.unit.name))];
  const admin = role === 'admin';
  const title = admin ? 'Registry Admin' : (roles[0]?.role_name ?? 'Reviewing officer');
  return {
    live: true,
    name,
    firstName: me.user.first_name || name,
    title,
    unit: admin ? 'Registry · all units' : either(units).replace(' or ', ' and ') || me.institution.name,
    unitShort: admin ? 'Registry' : units.length > 1 ? `${units.length} units` : (units[0] ?? me.institution.name),
    role: title,
    staffId: '',
    email: account.email ?? me.user.email ?? '',
    phone: account.phone_number ?? '',
    avatar: account.profile_picture ?? undefined,
  };
}

export const savePhone = (phone: string) => api.patch<AccountResponse>('/core/users/me/', { phone_number: phone });

/* ─── Students ─── */

const STUDENT_STATUS: Record<ProgressStatus, StudentStatus> = { not_started: 'not_started', in_progress: 'in_review', returned: 'returned', cleared: 'cleared' };
export const PROGRESS: Record<StudentStatus, ProgressStatus> = { not_started: 'not_started', in_review: 'in_progress', returned: 'returned', cleared: 'cleared' };

export const toStudent = (item: StudentListItemResponse): StudentRecord => ({
  id: item.id,
  name: item.full_name,
  matric: item.matric_number,
  faculty: '',
  department: item.department_name ?? '',
  level: item.level,
  avatar: item.profile_picture ?? undefined,
  done: item.cleared_clearances,
  total: item.total_clearances,
  status: STUDENT_STATUS[item.clearance_status],
  email: item.email,
  registered: item.registration_status === 'registered' ? longDay(item.registered_at) : '',
});

const toQueueStudent = (student: QueueStudentDetailResponse): StudentRecord => ({
  id: student.student_profile_id,
  name: student.full_name,
  matric: student.matric_number,
  faculty: student.faculty_name ?? '',
  department: student.department_name ?? '',
  level: student.level ?? 0,
  avatar: student.profile_picture ?? undefined,
  done: 0,
  total: 0,
  status: 'in_review',
  email: student.email,
  registered: longDay(student.registered_at),
});

const toFound = (item: StudentSearchResultResponse): StudentRecord => ({
  id: item.id,
  name: item.full_name,
  matric: item.matric_number,
  faculty: '',
  department: '',
  level: 0,
  avatar: item.profile_picture ?? undefined,
  done: 0,
  total: 0,
  status: STUDENT_STATUS[item.clearance_status],
  email: '',
  registered: '',
});

const TYPING_MS = 250;

/** Waits for a pause in the typing. One letter is too short for the API, so it finds nothing yet. */
export async function searchStudents(term: string, signal: AbortSignal): Promise<StudentRecord[]> {
  await new Promise<void>((resolve) => setTimeout(() => !signal.aborted && term.length > 1 && resolve(), TYPING_MS));
  return (await api.get<SearchResponse>('/workflows/search/', { q: term }, signal)).students.items.map(toFound);
}

export interface StudentPlaces {
  departments: { value: string; label: string }[];
  levels: string[];
}

export async function readPlaces(signal?: AbortSignal): Promise<StudentPlaces> {
  const { academic_units: units, levels } = await api.get<StudentRegistrationUnitsResponse>('/iam/students/registration/units/', undefined, signal);
  const leaves = (nodes: RegistrationUnitNode[]): RegistrationUnitNode[] => nodes.flatMap((node) => (node.children?.length ? leaves(node.children) : [node]));
  return { departments: leaves(units ?? []).map((unit) => ({ value: unit.id, label: unit.name })), levels: (levels ?? []).map((level) => String(level.value)) };
}

export interface StudentQuery {
  search: string;
  department: string;
  level: string;
  status: StudentStatus | 'all';
  page: number;
  page_size: number;
}

export async function readStudents({ search, department, level, status, page, page_size }: StudentQuery, signal?: AbortSignal) {
  const list = await api.get<PaginatedStudentsResponse>(
    '/iam/students/',
    {
      search: search.trim(),
      academic_unit_id: department === 'all' ? undefined : department,
      level: level === 'all' ? undefined : level,
      clearance_status: status === 'all' ? undefined : PROGRESS[status],
      page,
      page_size,
    },
    signal
  );
  return { rows: list.items.map(toStudent), total: list.total_count, pages: list.total_pages };
}

/** "Today, 12:10 PM", then the date. */
const moment = (at: string) => (isToday(at) ? `Today, ${clock12(at)}` : longDay(at));

function historyLine({ kind, subject, actor_name: actor, happened_at: at }: StudentHistoryEventResponse) {
  const about = subject ?? 'Clearance';
  const title = {
    registered: 'Registered with school email',
    added_to_list: 'Added to the student list',
    clearance_submitted: `${about} submitted`,
    step_approved: `${about} approved`,
    step_returned: `${about} returned`,
    clearance_cleared: `${about} cleared`,
  }[kind];
  return { id: `${kind}-${about}-${at}`, title, detail: [actor, moment(at)].filter(Boolean).join(' · ') };
}

export interface StudentDetail {
  student: StudentRecord;
  clearances: StudentClearance[];
  history: { id: string; title: string; detail: string }[];
  reminder: { title: string; body: string; openSteps: number; canSend: boolean; nextAllowedAt: string | null };
}

const toReminder = (item: StudentReminderResponse) => ({ title: item.title, body: item.body, openSteps: item.open_step_count, canSend: item.can_send, nextAllowedAt: item.next_allowed_at ?? null });

export async function readStudent(id: string, admin: boolean, signal?: AbortSignal): Promise<StudentDetail> {
  const { student, clearances, history, reminder } = await api.get<StudentDetailResponse>(`/iam/students/${id}/`, undefined, signal);
  return {
    student: toStudent(student),
    clearances: clearances.map((item) => ({
      id: item.template_id,
      sessionId: item.session_id ?? undefined,
      name: item.name,
      officer: item.officer_name || 'Not assigned yet',
      // Admins may open every unit's work; officers only what they review.
      own: !!item.session_id && (admin || item.can_review || item.steps.some((step) => step.can_review)),
      steps: item.steps.map((step, index) => ({ id: step.id ?? `${item.template_id}-${index}`, title: step.name, status: step.status })),
    })),
    history: history.map(historyLine),
    reminder: toReminder(reminder),
  };
}

export const remindStudent = (id: string) => api.post<StudentReminderResponse>(`/iam/students/${id}/reminders/`);

/* ─── Queue ─── */

export interface QueueRow {
  id: string;
  student: Pick<StudentRecord, 'id' | 'name' | 'matric' | 'avatar'>;
  clearance: string;
  unit: string;
  officer: string;
  /** The step waiting next, when there is one. */
  nextStep: string;
  steps: number;
  waiting: string;
  overdue: boolean;
  status: 'needs_review' | 'returned' | 'approved';
  canReview: boolean;
}

/** Whole days waited: the API counts a clearance as late after three. */
const OVERDUE_DAYS = 3;

/** "4 days" once it is late, "2 days ago" before that. */
const waitingFor = (item: QueueItemResponse) => (item.steps_to_review > 0 && item.waiting_days >= OVERDUE_DAYS ? `${item.waiting_days} days` : ago(item.waiting_since));

export function toQueueRow(item: QueueItemResponse): QueueRow {
  const status = item.steps_to_review > 0 ? 'needs_review' : item.returned_steps > 0 ? 'returned' : 'approved';
  return {
    id: item.session_id,
    student: { id: item.student.student_profile_id, name: item.student.full_name, matric: item.student.matric_number, avatar: item.student.profile_picture ?? undefined },
    clearance: item.clearance.name,
    unit: item.clearance.unit_name,
    officer: item.officer_name,
    nextStep: item.next_step_name ?? '',
    steps: { needs_review: item.steps_to_review, returned: item.returned_steps, approved: item.approved_steps }[status],
    waiting: waitingFor(item) || '–',
    overdue: item.steps_to_review > 0 && item.waiting_days >= OVERDUE_DAYS,
    status,
    canReview: item.can_review,
  };
}

export interface QueueQuery {
  status: string;
  template_id?: string;
  unit_id?: string;
  search?: string;
  sort?: string;
  page: number;
  page_size: number;
}

export const readQueue = (query: QueueQuery, signal?: AbortSignal) => api.get<QueueResponse>('/workflows/queue/', { ...query }, signal);

const STEP_STATUS: Record<string, StepStatus> = { PENDING: 'not_started', ACTION_REQUIRED: 'not_started', SUBMITTED: 'in_review', APPROVED: 'approved', REJECTED: 'returned' };
const stepStatus = (status: string): StepStatus => STEP_STATUS[status] ?? 'not_started';

const CHECK_UPLOAD = ['Name and matric number match the student', 'Document is clear and fully readable'];
const CHECK_SIGN_OFF = ['Details match the student’s records'];

interface StepLike {
  step_id: string;
  requirement_type: string;
  status: string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  comments?: string | null;
  can_review: boolean;
  document?: QueueDocumentResponse | null;
}

function toStep(step: StepLike, title: string): ClearanceStep {
  const status = stepStatus(step.status);
  const signOff = step.requirement_type === 'SIGN_OFF';
  const file = step.document;
  return {
    id: step.step_id,
    title,
    document: title,
    kind: signOff ? 'signoff' : 'upload',
    status,
    fileName: file?.filename,
    fileSize: file?.size_formatted,
    asset: file ? { id: file.asset_id, name: file.original_filename || file.filename, type: fileType(file.original_filename) || file.file_type, previewUrl: file.preview_url, downloadUrl: file.download_url } : undefined,
    submitted: ago(step.submitted_at),
    decided: shortDay(step.reviewed_at),
    returnReason: status === 'returned' ? (step.comments ?? undefined) : undefined,
    checklist: signOff ? CHECK_SIGN_OFF : CHECK_UPLOAD,
    canReview: step.can_review,
  };
}

export interface SessionDetail {
  student: StudentRecord;
  submission: Submission;
  unit: string;
  viewOnly: boolean;
}

export async function readSession(id: string, signal?: AbortSignal): Promise<SessionDetail> {
  const detail = await api.get<QueueSessionDetailResponse>(`/workflows/queue/sessions/${id}/`, undefined, signal);
  return {
    student: toQueueStudent(detail.student),
    unit: detail.unit_name,
    viewOnly: detail.is_view_only,
    submission: {
      id: detail.session_id,
      studentId: detail.student.student_profile_id,
      clearanceName: detail.clearance_name,
      officerName: detail.reviewing_officer_name || 'Not assigned yet',
      waiting: ago(detail.summary.waiting_since),
      waitingHours: 0,
      steps: detail.steps.map((step) => toStep(step, step.name)),
    },
  };
}

export interface StepDetail extends SessionDetail {
  step: ClearanceStep;
}

export async function readStep(id: string, signal?: AbortSignal): Promise<StepDetail> {
  const detail = await api.get<QueueStepDetailResponse>(`/workflows/queue/steps/${id}/`, undefined, signal);
  return {
    student: toQueueStudent(detail.student),
    unit: detail.unit_name,
    viewOnly: detail.is_view_only,
    step: toStep(detail, detail.step_name),
    submission: {
      id: detail.session_id,
      studentId: detail.student.student_profile_id,
      clearanceName: detail.clearance_name,
      officerName: detail.reviewing_officer_name || 'Not assigned yet',
      waiting: '',
      waitingHours: 0,
      steps: detail.session_steps.map((step) => ({ id: step.step_id, title: step.name, document: step.name, kind: 'upload', status: stepStatus(step.status) })),
    },
  };
}

export const decideStep = (id: string, approved: boolean, comments?: string) => api.patch(`/workflows/steps/${id}/approve/`, { approved, comments });

/* ─── Overview and activity ─── */

export const readOfficerDashboard = (signal?: AbortSignal) => api.get<OfficerDashboardResponse>('/workflows/dashboard/officer/', undefined, signal);

export function toDecision(entry: AuditEntryResponse): Decision {
  return {
    id: entry.id,
    time: `${shortDay(entry.created_at)}, ${clock12(entry.created_at)}`,
    ago: ago(entry.created_at),
    daysAgo: 0,
    studentId: '',
    // The entry points at the step it is about, which leads on to the student.
    stepId: entry.target_type === 'clearance_step' ? (entry.target_id ?? undefined) : undefined,
    sessionId: entry.details.session_id ?? undefined,
    studentName: entry.details.student_name ?? 'Student',
    document: entry.details.step_name ?? entry.summary,
    decision: entry.action === 'step_returned' ? 'returned' : 'approved',
  };
}

export interface ActivityQuery {
  decision: 'all' | 'approved' | 'returned';
  step: string;
  /** Days back, or everything. */
  days: number | null;
  page: number;
  page_size: number;
}

const DAY_MS = 86_400_000;
const localDate = (at: Date) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
/** The first day of a period that ends today. */
export const daysBack = (days: number) => localDate(new Date(Date.now() - (days - 1) * DAY_MS));

export const readActivity = ({ decision, step, days, page, page_size }: ActivityQuery, signal?: AbortSignal) =>
  api.get<MyActivityResponse>(
    '/audit/my-activity/',
    {
      action: decision === 'all' ? ['step_approved', 'step_returned'] : [`step_${decision}`],
      step_name: step === 'all' ? undefined : step,
      date_from: days === null ? undefined : daysBack(days),
      page,
      page_size,
    },
    signal
  );

/** Every page of a list, for exports. */
export async function everyPage<T>(read: (page: number) => Promise<{ items: T[]; total_pages: number }>): Promise<T[]> {
  const first = await read(1);
  const items = [...first.items];
  for (let page = 2; page <= first.total_pages; page += 1) items.push(...(await read(page)).items);
  return items;
}

/* ─── Processes ─── */

const requirementLine = (type: string, files: string[], mb: number) =>
  type === 'SIGN_OFF' ? 'Officer sign-off · nothing to upload' : `${type === 'FORM_UPLOAD' ? 'Form upload' : 'Document upload'} · ${either(files)} · up to ${mb} MB`;

const toCard = (item: BuilderClearanceCardResponse): ClearanceProcess => ({
  id: item.id,
  name: item.name,
  unit: item.owning_unit_name,
  officer: item.officer_name || 'Not assigned yet',
  status: item.is_active ? 'published' : 'draft',
  studentsInProgress: item.sessions_count,
  stepCount: item.step_count,
  steps: [],
});

export const readProcesses = async (signal?: AbortSignal) => (await api.get<ClearanceBuilderOverviewResponse>('/workflows/processes/', undefined, signal)).clearances.map(toCard);

export async function readProcess(id: string, signal?: AbortSignal): Promise<ClearanceProcess> {
  const item = await api.get<ClearanceBuilderDetailResponse>(`/workflows/processes/${id}/`, undefined, signal);
  const steps = item.steps ?? [];
  return {
    id: item.id,
    name: item.name,
    unit: item.owning_unit_name,
    officer: item.officer_name || 'Not assigned yet',
    status: item.is_active ? 'published' : 'draft',
    lastPublished: item.is_active ? longDay(item.published_at) || undefined : undefined,
    studentsInProgress: item.students_in_progress_count,
    opens: item.opens_label,
    documentCount: steps.filter((step) => step.requirement_type !== 'SIGN_OFF').length,
    steps: steps.map((step) => ({
      id: step.id,
      title: step.name,
      requirement: requirementLine(step.requirement_type, step.accepted_file_types, step.max_upload_size_mb),
      instructions: step.description,
      sample: step.sample_document?.filename,
    })),
  };
}

/* ─── Notifications ─── */

export interface StaffNotification extends OfficerNotification {
  target?: { type: 'session' | 'step' | 'unit'; id: string };
}

const TARGET = { clearance_session: 'session', clearance_step: 'step', unit: 'unit' } as const;

const toNotification = (item: NotificationResponse): StaffNotification => ({
  id: item.id,
  title: item.title,
  body: item.body,
  time: ago(item.created_at),
  unread: !item.is_read,
  target: item.link ? { type: TARGET[item.link.target_type], id: item.link.target_id } : undefined,
});

export const readBell = async (signal?: AbortSignal) => (await api.get<NotificationListResponse>('/notifications/', { page: 1, page_size: 20 }, signal)).items.map(toNotification);
