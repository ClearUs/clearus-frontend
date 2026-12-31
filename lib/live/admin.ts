import type {
  AdminDashboardResponse,
  AuditAction,
  AuditEntryDetailResponse,
  AuditEntryListResponse,
  AuditEntryResponse,
  ClearanceBuilderDetailResponse,
  StaffInvitationRequest,
  StudentCreate,
  StudentInvitationsResponse,
  StudentListCheckResponse,
  StudentListCommitResponse,
  UnitOfficerResponse,
  UnitOverviewItemResponse,
  UnitRemovalResponse,
  UnitResponse,
  UnitsOverviewResponse,
} from '@/lib/api/schema';
import { ClientApiError, clientFetch } from '@/lib/api/client-fetch';
import { api } from '@/lib/live/api';
import { clock12, daysAgo, duration, longDay } from '@/lib/live/format';
import { daysBack, everyPage } from '@/lib/live/staff';
import type { AuditEntry, Permission, Unit, UnitOfficer } from '@/data/staffAdmin';
import type { NewOfficer } from '@/components/dashboard/staff/admin/UnitDialogs';
import type { CheckedList } from '@/lib/studentList';

/* ─── Dashboard ─── */

export const readAdminDashboard = (signal?: AbortSignal) => api.get<AdminDashboardResponse>('/workflows/dashboard/admin/', undefined, signal);

/* ─── Units and officers ─── */

export const REVIEW = 'approve_clearance';

/** What a unit can be allowed to do. Reviewing is offered everywhere; the rest only where it is already held. */
const LABELS: Record<string, Omit<Permission, 'id'>> = {
  [REVIEW]: { label: 'Review and decide clearances', detail: 'Open submitted clearances, then approve or return each step' },
  manage_unit: { label: 'Manage the unit', detail: 'Change the unit, its officers and what they can do' },
  update_unit: { label: 'Edit the unit', detail: 'Change the unit’s name and details' },
  manage_roles: { label: 'Manage officers', detail: 'Invite, change and remove the unit’s officers' },
  manage_workflows: { label: 'Manage clearances', detail: 'Create, edit and publish the unit’s clearances' },
  create_template: { label: 'Create clearances', detail: 'Start new clearances for the unit' },
  manage_requirements: { label: 'Edit clearance steps', detail: 'Add, change and remove steps' },
  manage_sessions: { label: 'Manage students’ clearances', detail: 'Look after clearances students have begun' },
};
export const catalogOf = (held: string[] = []): Permission[] =>
  Object.entries(LABELS)
    .filter(([id]) => id === REVIEW || held.includes(id))
    .map(([id, text]) => ({ id, ...text }));

const STALE_MS = 48 * 3_600_000;
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));

const toOfficer = (item: UnitOfficerResponse, unit: string[]): UnitOfficer => {
  const invited = item.status !== 'ACTIVE';
  return {
    id: item.role_id,
    name: item.full_name,
    jobTitle: item.role_name,
    email: item.email,
    status: invited ? 'invited' : 'active',
    avatar: item.profile_picture ?? undefined,
    inviteOverdue: invited && !!item.invited_at && Date.now() - Date.parse(item.invited_at) > STALE_MS,
    permissions: sameSet(item.permissions, unit) ? null : item.permissions,
  };
};

const toUnit = (item: UnitOverviewItemResponse): Unit => ({
  id: item.id,
  name: item.name,
  shortName: item.name,
  clearances: item.clearances.map((clearance) => ({ id: clearance.id, name: clearance.name, steps: clearance.step_count })),
  permissions: item.permissions,
  catalog: catalogOf(item.permissions),
  officers: item.officers.map((officer) => toOfficer(officer, item.permissions)),
  needsOfficer: item.status === 'needs_officer',
  cleared: 0,
});

const UNITS_PAGE = 100;
export const readUnits = async (signal?: AbortSignal) =>
  (await everyPage((page) => api.get<UnitsOverviewResponse>('/iam/units/', { page, page_size: UNITS_PAGE }, signal))).map(toUnit);

export const createUnit = (name: string, permissions: string[]) => api.post<UnitResponse>('/iam/units/', { name, unit_type: 'NON_ACADEMIC', permissions });
export const changeUnit = (id: string, change: { name?: string; permissions?: string[] }) => api.patch<UnitResponse>(`/iam/units/${id}/`, change);
export const removeUnit = (id: string, close: boolean) => api.remove<UnitRemovalResponse>(`/iam/units/${id}/`, { close_clearances: close || undefined });
export const giveClearance = (id: string, unitId: string) => api.patch<ClearanceBuilderDetailResponse>(`/workflows/builder/clearances/${id}/`, { owning_unit_id: unitId });

const granted = (permissions: string[] | null) => (permissions ? { permissions } : { select_inheritable_permissions: true });

/** The API keeps first and last names apart. */
function splitName(name: string) {
  const words = name.trim().split(/\s+/);
  return { first_name: words.length > 1 ? words.slice(0, -1).join(' ') : words[0], last_name: words.length > 1 ? words[words.length - 1] : '' };
}

export const inviteOfficer = ({ name, email, unitId, title, permissions }: NewOfficer) => {
  const body: StaffInvitationRequest = { ...splitName(name), email, unit_id: unitId, role_name: title, ...granted(permissions) };
  return api.post('/iam/staff/invite/', body);
};
export const changeOfficer = (roleId: string, permissions: string[] | null) => api.patch(`/iam/staff/roles/${roleId}/`, granted(permissions));
export const removeOfficer = (roleId: string) => api.remove(`/iam/staff/roles/${roleId}/`);

/* ─── Adding students ─── */

export const addStudent = (student: StudentCreate) => api.post('/iam/students/', student);

const sendList = <T,>(path: string, file: File) => {
  const body = new FormData();
  body.set('file', file);
  return clientFetch<T>(`/api/v1/iam/students/import/${path}/`, { method: 'POST', body });
};

const sizeLabel = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** What importing this file would do. Nothing is saved yet. */
export async function checkList(file: File): Promise<CheckedList> {
  const found = await sendList<StudentListCheckResponse>('check', file);
  return {
    fileName: file.name,
    fileSize: sizeLabel(file.size),
    rowsRead: found.total_rows,
    ready: [],
    readyCount: found.ready_count,
    alreadyRegistered: found.skipped_count,
    problems: found.errors.map((row) => ({ row: row.row, name: row.full_name, matric: row.matric_number, problem: row.problem })),
  };
}

export const importList = (file: File) => sendList<StudentListCommitResponse>('commit', file);

/** Emails everyone who was not invited yet. The API sends a batch at a time. */
export async function sendInvitations() {
  let sent = 0;
  let failed = 0;
  for (;;) {
    const batch = await api.post<StudentInvitationsResponse>('/iam/students/invitations/');
    sent += batch.sent_count;
    failed += batch.failed_count;
    // Nothing moved: what is left was tried a moment ago and has to wait.
    if (batch.remaining_count === 0 || batch.sent_count + batch.failed_count === 0) return { sent, failed, left: batch.remaining_count };
  }
}

export const resendInvitation = (id: string) => api.post(`/iam/students/${id}/invitations/`);
export const correctEmail = (id: string, email: string) => api.patch(`/iam/students/${id}/`, { email });

/** The field a refusal is about, when the API names one. */
export function refusedField(error: unknown): string | null {
  if (!(error instanceof ClientApiError)) return null;
  const detail = (error.body as { detail?: unknown } | null)?.detail;
  const first = Array.isArray(detail) ? (detail[0] as { loc?: unknown[] }) : null;
  const named = first?.loc?.at(-1);
  if (typeof named === 'string' && named !== 'payload') return named;
  if (/matric/i.test(error.message)) return 'matric_number';
  return /email/i.test(error.message) && error.status < 429 ? 'email' : null;
}

/* ─── Audit log ─── */

/** Every action the log keeps, as the API names them. */
const ACTIONS: Record<AuditAction, string> = {
  step_approved: 'Approved',
  step_returned: 'Returned',
  clearance_submitted: 'Clearance submitted',
  clearance_created: 'Clearance created',
  clearance_edited: 'Clearance edited',
  clearance_published: 'Clearance published',
  clearance_unpublished: 'Clearance unpublished',
  clearance_deleted: 'Clearance deleted',
  step_added: 'Step added',
  step_edited: 'Step edited',
  step_removed: 'Step removed',
  unit_created: 'Unit created',
  unit_updated: 'Unit updated',
  unit_removed: 'Unit removed',
  officer_invited: 'Officer added',
  officer_updated: 'Officer updated',
  officer_activated: 'Officer activated',
  officer_deactivated: 'Officer deactivated',
  officer_removed: 'Officer removed',
  student_added: 'Student added',
  student_list_imported: 'Student list imported',
  student_reminded: 'Reminder sent',
  student_invitation_resent: 'Invitation resent',
  student_email_corrected: 'Student email corrected',
  document_opened: 'Document opened',
  signed_in: 'Signed in',
  sign_in_failed: 'Sign-in failed',
  signed_out: 'Signed out',
  password_changed: 'Password changed',
  password_reset: 'Password reset',
  email_changed: 'Email changed',
  invitation_accepted: 'Invitation accepted',
};
export const AUDIT_ACTIONS = Object.entries(ACTIONS).map(([value, label]) => ({ value, label }));

export interface AuditQuery {
  search: string;
  action: string;
  unit: string;
  days: number | null;
  page: number;
  page_size: number;
}

export const readAudit = ({ search, action, unit, days, page, page_size }: AuditQuery, signal?: AbortSignal) =>
  api.get<AuditEntryListResponse>(
    '/audit/',
    {
      search: search.trim(),
      action: action === 'all' ? undefined : [action],
      unit_id: unit === 'all' ? undefined : unit,
      date_from: days === null ? undefined : daysBack(days),
      page,
      page_size,
    },
    signal
  );

function deviceOf(agent: string) {
  const browser = /Edg\//.test(agent) ? 'Edge' : /Firefox\//.test(agent) ? 'Firefox' : /Chrome\/|CriOS/.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : '';
  const system = /Android/.test(agent) ? 'Android' : /iPhone|iPad/.test(agent) ? 'iOS' : /Windows/.test(agent) ? 'Windows' : /Mac/.test(agent) ? 'Mac' : /Linux/.test(agent) ? 'Linux' : '';
  return [browser, system].filter(Boolean).join(' on ');
}

export function toAuditEntry(item: AuditEntryResponse | AuditEntryDetailResponse): AuditEntry {
  const { student_name: student, matric_number: matric, clearance_name: clearance, step_name: step, message, reason } = item.details;
  const device = 'user_agent' in item ? [deviceOf(item.user_agent), item.ip].filter(Boolean).join(' · ') : '';
  return {
    id: item.id,
    time: `${longDay(item.created_at)}, ${clock12(item.created_at)}`,
    daysAgo: daysAgo(item.created_at),
    staff: item.actor_name || 'Unknown',
    action: item.action_label,
    subject: student || item.summary || '—',
    matric: matric ?? undefined,
    detail: step || (student ? clearance : reason) || '—',
    clearance: step ? (clearance ?? undefined) : undefined,
    unit: item.unit_name || '—',
    device: device || 'Not recorded',
    message: message ?? undefined,
  };
}

export const readAuditEntry = async (id: string, signal?: AbortSignal) => toAuditEntry(await api.get<AuditEntryDetailResponse>(`/audit/${id}/`, undefined, signal));

/** "Officer added · Kelechi Obi, Sports Unit" for the dashboard's short list. */
export const toEvent = (item: AuditEntryResponse, me: string) => ({
  id: item.id,
  title: [item.action_label, item.details.student_name || item.summary].filter(Boolean).join(' · '),
  detail: [`${daysAgo(item.created_at) === 0 ? '' : daysAgo(item.created_at) === 1 ? 'Yesterday' : longDay(item.created_at)}` || clock12(item.created_at), item.actor_name === me ? 'you' : item.actor_name].filter(Boolean).join(' · '),
});

export const averageReview = (seconds?: number | null) => (seconds === null || seconds === undefined ? undefined : duration(seconds));
