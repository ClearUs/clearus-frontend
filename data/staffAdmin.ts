/**
 * Sample data for the Registry Admin workspace, taken from the Figma screens.
 * Every screen reads these shapes, so the API can replace this file without
 * touching the views.
 */
import {
  CLEARANCE_NAME,
  OVERDUE_HOURS,
  PROCESSES,
  RETURN_REASONS,
  STEP_TEMPLATES,
  buildStudents,
  stepsFor,
  type OfficerNotification,
  type StudentRecord,
  type Submission,
} from '@/data/staffOfficer';
import type { ListedStudent } from '@/lib/studentList';
import type { ClearanceId, Institution, StaffProfile, User } from '@/types';

/* ─── The admin ─── */

export function demoAdmin(institution: Institution): StaffProfile {
  return {
    name: 'Prof. Ibrahim Musa',
    firstName: 'Ibrahim',
    title: 'Registry Admin',
    unit: 'Registry · all units',
    unitShort: 'Registry',
    role: 'Registry Admin',
    staffId: `${institution.code}/STAFF/992`,
    email: `ibrahim.musa@${institution.allowedDomains[0]}`,
    phone: '0802 551 0992',
    avatar: '/images/staff/prof-ibrahim-musa.webp',
    clearanceId: 'bursary',
  };
}

export function adminFromUser(user: User): StaffProfile {
  return {
    name: user.name,
    firstName: user.name.split(/[\s.]+/)[0],
    title: 'Registry Admin',
    unit: 'Registry · all units',
    unitShort: 'Registry',
    role: 'Registry Admin',
    staffId: user.staffId ?? user.id,
    email: user.email,
    phone: '',
    live: true,
  };
}

/* ─── Units, officers and permissions ─── */

export type PermissionId = string;

export interface Permission {
  id: PermissionId;
  label: string;
  detail: string;
}

export const PERMISSIONS: Permission[] = [
  { id: 'review', label: 'Review clearances', detail: 'Open submitted clearances in the unit’s queue' },
  { id: 'decide', label: 'Approve or return steps', detail: 'Decide on each document in a clearance' },
  { id: 'remind', label: 'Send reminders', detail: 'Remind students who have steps waiting' },
  { id: 'students', label: 'View students', detail: 'See progress of students in the unit’s clearances' },
  { id: 'download', label: 'Download documents', detail: 'Download the files students submit' },
];

export const DEFAULT_PERMISSIONS: PermissionId[] = ['review', 'decide', 'remind', 'students'];

export type OfficerRole = 'lead' | 'reviewer';

export const ROLE_LABEL: Record<OfficerRole, string> = { lead: 'Lead reviewer', reviewer: 'Reviewer' };

export interface UnitOfficer {
  id: string;
  name: string;
  jobTitle?: string;
  /** Only the sample school has lead reviewers. */
  role?: OfficerRole;
  email: string;
  status: 'active' | 'invited';
  avatar?: string;
  /** Invited more than 48 hours ago and still no password. */
  inviteOverdue?: boolean;
  /** Null means everything the unit can do. */
  permissions: PermissionId[] | null;
}

export interface UnitClearance {
  id: string;
  name: string;
  steps: number;
  officerId?: string;
  /** Only a draft gives it to this unit, so students are not affected yet. */
  planned?: boolean;
  /** Set once students have begun it: how many are not yet approved. It closes with the unit. */
  unfinished?: number;
}

export interface Unit {
  id: string;
  name: string;
  /** Short name used in the audit log and in sentences. */
  shortName: string;
  /** Clearances this unit looks after; filled in from the Clearance Builder. */
  clearances: UnitClearance[];
  permissions: PermissionId[];
  /** What this school's units can be allowed to do, when it differs from the sample list. */
  catalog?: Permission[];
  officers: UnitOfficer[];
  /** Nobody can review for it, whoever was invited. */
  needsOfficer?: boolean;
  averageReview?: string;
  /** Share of students cleared, out of 100. */
  cleared: number;
}

export function buildUnits(institution: Institution): Unit[] {
  const domain = institution.allowedDomains[0];
  const officer = (login: string, name: string, role: OfficerRole, photo: string, jobTitle?: string, status: UnitOfficer['status'] = 'active'): UnitOfficer => ({
    id: login,
    name,
    jobTitle,
    role,
    email: `${login}@${domain}`,
    status,
    avatar: `/images/staff/${photo}.webp`,
    permissions: null,
  });
  const permissions = DEFAULT_PERMISSIONS;

  return [
    { id: 'library', name: 'Library', shortName: 'Library', clearances: [], permissions, officers: [officer('sani.bello', 'Dr. Sani Bello', 'lead', 'dr-sani-bello', 'Librarian')], averageReview: '1.2 days', cleared: 78 },
    { id: 'department', name: 'Department', shortName: 'Department', clearances: [], permissions, officers: [officer('a.okoro', 'Dr. A. Okoro', 'lead', 'dr-a-okoro', 'Head of Department')], averageReview: '2.4 days', cleared: 61 },
    {
      id: 'bursary',
      name: 'Bursary & Student Accounts',
      shortName: 'Bursary',
      clearances: [],
      permissions,
      officers: [
        officer('ngozi.eze', 'Mrs. Ngozi Eze', 'lead', 'mrs-ngozi-eze', 'Senior Bursar'),
        officer('bashir.lawal', 'Mr. Bashir Lawal', 'reviewer', 'mr-bashir-lawal', 'Deputy Bursar'),
        { ...officer('amaka.obi', 'Ms. Amaka Obi', 'reviewer', 'ms-amaka-obi', 'Bursary Officer', 'invited'), inviteOverdue: true },
      ],
      averageReview: '1.6 days',
      cleared: 63,
    },
    { id: 'student-affairs', name: 'Student Affairs', shortName: 'Student Affairs', clearances: [], permissions, officers: [officer('tunde.bakare', 'Mr. Tunde Bakare', 'lead', 'mr-tunde-bakare', 'Dean of Student Affairs')], averageReview: '3.1 days', cleared: 52 },
    { id: 'sports', name: 'Sports Unit', shortName: 'Sports Unit', clearances: [], permissions, officers: [], cleared: 40 },
  ];
}

/** The person named on the queue and on view-only screens. */
export const leadOf = (unit?: Unit) => unit?.officers.find((officer) => officer.role === 'lead') ?? unit?.officers[0];

/** The unit students are sent to today, whatever a draft plans. */
export const serves = (unit: Unit, clearanceId?: string) => unit.clearances.some((clearance) => clearance.id === clearanceId && !clearance.planned);

/** The clearance's own reviewing officer, or the unit's lead if there is none. */
export const reviewerFor = (unit: Unit | undefined, clearanceId?: string) => {
  const chosen = unit?.clearances.find((clearance) => clearance.id === clearanceId)?.officerId;
  return unit?.officers.find((officer) => officer.id === chosen) ?? leadOf(unit);
};

export const CLEARANCE_IDS = PROCESSES.map((process) => process.id as ClearanceId);

export const CLEARANCE_PROGRESS: { id: ClearanceId; cleared: number }[] = [
  { id: 'library', cleared: 1041 },
  { id: 'department', cleared: 906 },
  { id: 'bursary', cleared: 812 },
  { id: 'student-affairs', cleared: 744 },
];

/** Students who have begun each published clearance and are not yet approved. */
export const UNFINISHED: Record<string, number> = { library: 143, department: 278, bursary: 372, 'student-affairs': 440 };

export const JOINED_THIS_WEEK_BASELINE = 38;

/* ─── Everything waiting, across units ─── */

export interface AdminSubmission extends Submission {
  clearanceId: ClearanceId;
}

const waitingLabel = (hours: number) => {
  const days = Math.floor(hours / 24);
  if (hours > OVERDUE_HOURS) return `${days} days`;
  if (days > 1) return `${days} days ago`;
  if (days === 1) return 'Yesterday';
  return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
};

// [student, clearance, hours waiting] for the students named in the design.
const NAMED_WAITING: [number, ClearanceId, number][] = [
  [4, 'student-affairs', 146],
  [8, 'student-affairs', 122],
  [6, 'library', 119],
  [3, 'student-affairs', 50],
  [2, 'library', 26],
  [1, 'bursary', 5],
  [0, 'bursary', 2],
  [9, 'department', 1],
];

// The rest of each unit's queue: how many are waiting, and how many of those too long.
const OTHER_WAITING: [ClearanceId, number, number][] = [
  ['library', 7, 2],
  ['department', 16, 0],
  ['bursary', 12, 3],
  ['student-affairs', 18, 6],
];

const RETURNED_COUNT = 12;

/** Generated students repeat in fives; every fourth of those is part-way through. */
const inProgressStudent = (order: number) => 20 + order * 5;

function buildSubmissions(students: StudentRecord[]): AdminSubmission[] {
  const waiting = (index: number, clearanceId: ClearanceId, hours: number): AdminSubmission => {
    const label = waitingLabel(hours);
    return {
      id: students[index].id,
      studentId: students[index].id,
      clearanceId,
      waiting: label,
      waitingHours: hours,
      steps: stepsFor(clearanceId, 1, hours > OVERDUE_HOURS ? `${label} ago` : label),
    };
  };

  let order = 0;
  const others = OTHER_WAITING.flatMap(([clearanceId, total, overdue]) =>
    Array.from({ length: total }, (_, index) => waiting(inProgressStudent(order++), clearanceId, index < overdue ? 74 + ((order * 7) % 42) : 2 + ((order * 11) % 68)))
  );

  const returned = Array.from({ length: RETURNED_COUNT }, (_, index): AdminSubmission => {
    const student = students[index < 3 ? [10, 13, 14][index] : inProgressStudent(order++)];
    const clearanceId = CLEARANCE_IDS[index % CLEARANCE_IDS.length];
    const day = 30 - index;
    return {
      id: student.id,
      studentId: student.id,
      clearanceId,
      waiting: `${day} Oct`,
      waitingHours: 24 * (31 - day),
      steps: STEP_TEMPLATES[clearanceId].map((step, position, all) =>
        position === all.length - 1
          ? { ...step, status: 'returned', decided: `${day} Oct`, returnReason: RETURN_REASONS[index % RETURN_REASONS.length].message }
          : { ...step, status: 'approved', decided: `${day} Oct` }
      ),
    };
  });

  return [...NAMED_WAITING.map(([index, clearanceId, hours]) => waiting(index, clearanceId, hours)), ...others, ...returned];
}

/* ─── Audit log ─── */

export interface AuditEntry {
  id: string;
  time: string;
  daysAgo: number;
  staff: string;
  staffUnit?: string;
  avatar?: string;
  action: string;
  /** Student for a decision, otherwise what was changed. */
  subject: string;
  matric?: string;
  detail: string;
  clearance?: string;
  unit: string;
  device: string;
  message?: string;
}

const DEVICE = 'Chrome on Windows · Owerri, Nigeria';

const AUDIT_STAFF: { staff: string; staffUnit: string; avatar: string; clearanceId: ClearanceId }[] = [
  { staff: 'Mrs. Ngozi Eze', staffUnit: 'Bursary', avatar: '/images/staff/mrs-ngozi-eze.webp', clearanceId: 'bursary' },
  { staff: 'Dr. Sani Bello', staffUnit: 'Library', avatar: '/images/staff/dr-sani-bello.webp', clearanceId: 'library' },
  { staff: 'Mr. Tunde Bakare', staffUnit: 'Student Affairs', avatar: '/images/staff/mr-tunde-bakare.webp', clearanceId: 'student-affairs' },
  { staff: 'Dr. A. Okoro', staffUnit: 'Department', avatar: '/images/staff/dr-a-okoro.webp', clearanceId: 'department' },
];

const THIS_WEEK = 1942;
const ALL_ENTRIES = 5600;

function buildAudit(students: StudentRecord[]): AuditEntry[] {
  const admin = { staff: 'Prof. Ibrahim Musa', staffUnit: 'Registry', avatar: '/images/staff/prof-ibrahim-musa.webp', unit: 'Registry', device: DEVICE };
  const decision = (id: number, time: string, daysAgo: number, who: number, action: 'Approved' | 'Returned', student: StudentRecord, detail: string, message?: string): AuditEntry => {
    const { clearanceId, ...staff } = AUDIT_STAFF[who];
    return { id: `a${id}`, time, daysAgo, ...staff, action, subject: student.name, matric: student.matric, detail, clearance: CLEARANCE_NAME[clearanceId], unit: staff.staffUnit, device: DEVICE, message };
  };
  const DUES = 'Faculty dues receipt';
  const FORM = 'Library clearance form';

  const first: AuditEntry[] = [
    decision(0, '31 Oct 2026, 2:14 PM', 0, 0, 'Approved', students[7], DUES),
    decision(1, '31 Oct 2026, 1:02 PM', 0, 0, 'Returned', students[10], 'Convocation fee receipt', 'The amount on the receipt is not readable. Please upload a clearer copy.'),
    decision(2, '31 Oct 2026, 12:40 PM', 0, 1, 'Approved', students[11], FORM),
    { id: 'a3', time: '31 Oct 2026, 11:15 AM', daysAgo: 0, ...admin, action: 'Officer added', subject: 'Mr. Kelechi Obi to Sports Unit', detail: '—' },
    decision(4, '31 Oct 2026, 9:48 AM', 0, 2, 'Approved', students[5], 'Hostel clearance'),
    { id: 'a5', time: '30 Oct 2026, 4:30 PM', daysAgo: 1, ...admin, action: 'Step edited', subject: 'Bursary Clearance', detail: 'Convocation fee receipt' },
    decision(6, '30 Oct 2026, 3:12 PM', 1, 0, 'Approved', students[3], DUES),
    decision(7, '30 Oct 2026, 10:05 AM', 1, 1, 'Returned', students[6], FORM, 'The form is not signed. Please sign it and upload it again.'),
  ];

  const inWeek = THIS_WEEK - first.length;
  const rest = Array.from({ length: ALL_ENTRIES - first.length }, (_, index) => {
    const recent = index < inWeek;
    const perDay = recent ? 390 : 130;
    const position = recent ? index : index - inWeek;
    const daysAgo = (recent ? 2 : 7) + Math.floor(position / perDay);
    const minutes = Math.floor(17 * 60 - ((position % perDay) * 540) / perDay);
    const date = new Date(Date.UTC(2026, 9, 31 - daysAgo));
    const day = `${date.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getUTCMonth()]} ${date.getUTCFullYear()}`;
    const hour = Math.floor(minutes / 60);
    const time = `${day}, ${hour > 12 ? hour - 12 : hour}:${String(minutes % 60).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
    const who = index % AUDIT_STAFF.length;
    const template = STEP_TEMPLATES[AUDIT_STAFF[who].clearanceId];
    const returned = index % 7 === 3;
    return decision(
      index + first.length,
      time,
      daysAgo,
      who,
      returned ? 'Returned' : 'Approved',
      students[17 + ((index * 13) % (students.length - 17))],
      template[index % template.length].document,
      returned ? RETURN_REASONS[index % RETURN_REASONS.length].message : undefined
    );
  });
  return [...first, ...rest];
}

export interface RegistryEvent {
  id: string;
  title: string;
  detail: string;
}

export const REGISTRY_EVENTS: RegistryEvent[] = [
  { id: 'e1', title: 'Officer added to Sports Unit', detail: '11:15 AM · you' },
  { id: 'e2', title: 'Bursary Clearance step edited', detail: 'Yesterday · you' },
  { id: 'e3', title: '42 students imported from list', detail: '28 Oct · Registry' },
];

export const ADMIN_NOTIFICATIONS: OfficerNotification[] = [
  { id: 'n1', title: 'Sports Unit has no officer', body: 'No one is reviewing Sports Unit clearances', time: '10 min ago', unread: true },
  { id: 'n2', title: 'Officer invite not accepted', body: 'Mr. Kelechi Obi · sent 3 days ago', time: '1 hour ago', unread: true },
  { id: 'n3', title: '14 clearances waiting more than 3 days', body: 'Across 3 units', time: 'Today, 8:00 AM', unread: false },
  { id: 'n4', title: 'Your daily summary', body: '61 clearances waiting · 27 cleared yesterday', time: 'Today, 7:00 AM', unread: false },
  { id: 'n5', title: 'Password changed', body: 'If this wasn’t you, reset it now.', time: '28 Oct', unread: false },
];

/* ─── Adding students ─── */

/** Length of a full matric number, such as 2021/104928. */
export const MATRIC_LENGTH = 11;

export function newStudent({ name, matric, email, department, level }: ListedStudent): StudentRecord {
  return {
    id: matric.replace(/\//g, '-'),
    name,
    matric,
    faculty: '',
    department,
    level,
    done: 0,
    total: PROCESSES.length,
    status: 'not_started',
    email,
    registered: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}

export function buildAdminData(institution: Institution) {
  const students = buildStudents(institution);
  return { students, submissions: buildSubmissions(students), audit: buildAudit(students) };
}
