/**
 * Sample data for the officer workspace, taken from the Figma screens.
 * Every screen reads these shapes, so the API can replace this file without
 * touching the views.
 */
import type { ChipTone } from '@/components/dashboard/staff/shared/StaffUI';
import type { ClearanceId, Institution, StaffProfile, User } from '@/types';

/** Who reviews a clearance; all the review screens need to know about them. */
export type Reviewer = Pick<StaffProfile, 'name' | 'clearanceId'>;

export const SESSION_LABEL = '2025/2026';

/** The small line above a page title. The API has no academic session to show. */
export const placeLine = (profile: Pick<StaffProfile, 'unit' | 'live'>) => (profile.live ? profile.unit : `${profile.unit} · ${SESSION_LABEL}`);

export const clearanceNameOf = (reviewer: Reviewer, submission?: Submission) => submission?.clearanceName ?? (reviewer.clearanceId ? CLEARANCE_NAME[reviewer.clearanceId] : '');

export type StepStatus = 'approved' | 'in_review' | 'returned' | 'not_started';
export type StudentStatus = 'in_review' | 'cleared' | 'returned' | 'not_started';

export interface StudentRecord {
  id: string;
  name: string;
  matric: string;
  faculty: string;
  department: string;
  level: number;
  avatar?: string;
  done: number;
  total: number;
  status: StudentStatus;
  email: string;
  registered: string;
}

export interface ClearanceStep {
  id: string;
  title: string;
  /** Short name used in activity and notifications. */
  document: string;
  kind: 'upload' | 'signoff';
  status: StepStatus;
  fileName?: string;
  fileSize?: string;
  /** Link to the uploaded file. Sample documents have none. */
  fileUrl?: string;
  submitted?: string;
  decided?: string;
  returnReason?: string;
  /** The uploaded file, when the submission is a real one. */
  asset?: { id: string; name: string; type: string; previewUrl: string; downloadUrl: string };
  /** What to check, when it is not worked out from the sample document. */
  checklist?: string[];
  canReview?: boolean;
}

export interface Submission {
  id: string;
  studentId: string;
  waiting: string;
  waitingHours: number;
  steps: ClearanceStep[];
  /** Real submissions name their clearance and officer. */
  clearanceName?: string;
  officerName?: string;
}

export interface Decision {
  id: string;
  time: string;
  ago: string;
  daysAgo: number;
  studentId: string;
  studentName: string;
  document: string;
  decision: 'approved' | 'returned';
  stepId?: string;
  sessionId?: string;
}

export interface OfficerNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

export interface ProcessStep {
  id: string;
  title: string;
  requirement: string;
  instructions: string;
  sample?: string;
}

export interface ClearanceProcess {
  id: string;
  name: string;
  unit: string;
  officer: string;
  status: 'published' | 'draft';
  lastPublished?: string;
  studentsInProgress: number;
  steps: ProcessStep[];
  /** Set when the steps themselves are read later. */
  stepCount?: number;
  documentCount?: number;
  opens?: string;
}

export const STUDENT_STATUS_CHIP: Record<StudentStatus, { label: string; tone: ChipTone }> = {
  in_review: { label: 'In review', tone: 'outline' },
  cleared: { label: 'Cleared', tone: 'solid' },
  returned: { label: 'Returned', tone: 'danger' },
  not_started: { label: 'Not started', tone: 'neutral' },
};

export const STEP_STATUS_LABEL: Record<StepStatus, string> = {
  approved: 'Approved',
  in_review: 'In review',
  returned: 'Returned',
  not_started: 'Not started',
};

/* ─── Officers ─── */

const DEMO_OFFICERS: Record<'bursary' | 'department', Omit<StaffProfile, 'staffId' | 'email'> & { login: string; staffNo: string }> = {
  bursary: {
    name: 'Mrs. Ngozi Eze',
    firstName: 'Ngozi',
    title: 'Senior Bursar',
    unit: 'Bursary & Student Accounts',
    unitShort: 'Bursary',
    role: 'Reviewing officer',
    phone: '0803 482 1190',
    avatar: '/images/staff/mrs-ngozi-eze.webp',
    clearanceId: 'bursary',
    login: 'ngozi.eze',
    staffNo: '418',
  },
  department: {
    name: 'Dr. A. Okoro',
    firstName: 'Dr. Okoro',
    title: 'Reviewing officer',
    unit: 'Department',
    unitShort: 'Department',
    role: 'Reviewing officer',
    phone: '',
    clearanceId: 'department',
    login: 'a.okoro',
    staffNo: '000',
  },
};

export function demoOfficer(institution: Institution, clearanceId: 'bursary' | 'department'): StaffProfile {
  const { login, staffNo, ...profile } = DEMO_OFFICERS[clearanceId];
  return {
    ...profile,
    staffId: `${institution.code}/STAFF/${staffNo}`,
    email: `${login}@${institution.allowedDomains[0]}`,
  };
}

/** Who signed in, until the rest of their record is read from the API. */
export function officerFromUser(user: User): StaffProfile {
  return {
    name: user.name,
    firstName: user.name.split(/[\s.]+/)[0],
    title: 'Reviewing officer',
    unit: '',
    unitShort: '',
    role: 'Reviewing officer',
    staffId: user.staffId ?? user.id,
    email: user.email,
    phone: '',
    live: true,
  };
}

/* ─── Students ─── */

type Named = [name: string, matric: string, department: string, done: number, total: number, status: StudentStatus, photo?: boolean];

const NAMED: Named[] = [
  ['Chinedu Okafor Johnpaul', '2021/104928', 'Mechanical Engineering', 2, 3, 'in_review', true],
  ['Zainab Obinna Amara', '2021/109508', 'Computer Science', 2, 4, 'in_review', true],
  ['Joanne Mbatuegwu', '2021/107302', 'Civil Engineering', 3, 4, 'in_review', true],
  ['Yusuf Abubakar', '2021/104119', 'Electrical Engineering', 4, 4, 'cleared', true],
  ['Tochukwu Nwosu', '2021/108845', 'Chemical Engineering', 1, 4, 'returned', true],
  ['Halima Sani', '2021/102260', 'Architecture', 4, 4, 'cleared', true],
  ['Emeka Udoh', '2021/106731', 'Biochemistry', 0, 4, 'not_started', true],
  ['Blessing Adeyemi', '2021/103914', 'Mechanical Engineering', 3, 4, 'in_review', true],
  ['Kelvin Madu', '2021/103884', 'Computer Science', 2, 4, 'in_review', true],
  ['Ifeoma Chukwu', '2021/105512', 'Architecture', 2, 4, 'in_review', true],
  ['Femi Alabi', '2021/101377', 'Civil Engineering', 1, 4, 'returned'],
  ['Amina Yakubu', '2021/104466', 'Biochemistry', 3, 4, 'cleared'],
  ['Chinelo Eze', '2021/107440', 'Chemical Engineering', 4, 4, 'cleared'],
  ['Chinwe Nnamdi', '2021/102918', 'Electrical Engineering', 1, 4, 'returned'],
  ['Ifeoma Nnadi', '2021/106205', 'Computer Science', 1, 4, 'returned'],
  ['Kelvin Etim', '2021/108113', 'Mechanical Engineering', 4, 4, 'cleared'],
  ['Maryam Lawal', '2021/103650', 'Architecture', 4, 4, 'cleared'],
];

const FIRST = ['Adaeze', 'Bola', 'Chuka', 'Damilola', 'Ese', 'Funke', 'Garba', 'Hadiza', 'Ikenna', 'Jumoke', 'Kosi', 'Lami', 'Musa', 'Ngozika', 'Obinna', 'Patience', 'Rashida', 'Segun', 'Temitope', 'Uche', 'Vivian', 'Wale', 'Yetunde', 'Zubairu', 'Amara', 'Bashir', 'Chiamaka', 'Dayo', 'Edet', 'Fatima', 'Gift', 'Hassan', 'Ify', 'Joshua', 'Kemi', 'Nkechi'];
const LAST = ['Abiola', 'Bello', 'Chukwuma', 'Danjuma', 'Ekpo', 'Fashola', 'Gambo', 'Igwe', 'Jibril', 'Kalu', 'Ladan', 'Mohammed', 'Nnamani', 'Okonkwo', 'Peters', 'Rufai', 'Salami', 'Tijani', 'Umeh', 'Williams', 'Yakub', 'Zakari', 'Anyanwu', 'Balogun', 'Coker', 'Dike', 'Effiong', 'Falana', 'Giwa', 'Hamza', 'Ibe', 'Jaja', 'Kanu', 'Lawson', 'Madueke', 'Nwankwo', 'Osagie'];

export const DEPARTMENTS = ['Mechanical Engineering', 'Computer Science', 'Civil Engineering', 'Electrical Engineering', 'Chemical Engineering', 'Architecture', 'Biochemistry'];

const FACULTY: Record<string, string> = {
  'Computer Science': 'Computing',
  Architecture: 'Environmental Sciences',
  Biochemistry: 'Biological Sciences',
};

const TOTAL_STUDENTS = 1284;

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-');

export function buildStudents(institution: Institution): StudentRecord[] {
  const domain = institution.allowedDomains[0];
  const toRecord = ([name, matric, department, done, total, status, photo]: Named): StudentRecord => ({
    id: matric.replace('/', '-'),
    name,
    matric,
    faculty: FACULTY[department] ?? 'Engineering',
    department,
    level: 500,
    avatar: photo ? `/images/staff/${slug(name)}.webp` : undefined,
    done,
    total,
    status,
    email: `${name.toLowerCase().split(' ').slice(0, 2).join('.')}@student.${domain}`,
    registered: '12 Sep 2026',
  });

  const statuses: [StudentStatus, number][] = [['cleared', 4], ['cleared', 4], ['not_started', 0], ['in_review', 2], ['cleared', 4]];
  const generated = Array.from({ length: TOTAL_STUDENTS - NAMED.length }, (_, index): Named => {
    const [status, done] = statuses[index % statuses.length];
    // The two lists differ in length by one, so names do not repeat within the roll.
    return [
      `${FIRST[index % FIRST.length]} ${LAST[index % LAST.length]}`,
      `2021/${110000 + index * 7}`,
      DEPARTMENTS[index % DEPARTMENTS.length],
      done,
      4,
      status,
    ];
  });

  return [...NAMED, ...generated].map((row, index) => ({ ...toRecord(row), level: index < NAMED.length || index % 6 ? 500 : 400 }));
}

/* ─── Steps ─── */

export const STEP_TEMPLATES: Record<ClearanceId, Pick<ClearanceStep, 'id' | 'title' | 'document' | 'kind' | 'fileName' | 'fileSize'>[]> = {
  bursary: [
    { id: 'school-fees', title: 'Pay school fees (receipt)', document: 'School fees receipt', kind: 'upload', fileName: 'Pay_School_Fees_Receipt.pdf', fileSize: '980 KB' },
    { id: 'faculty-dues', title: 'Upload faculty dues receipt', document: 'Faculty dues receipt', kind: 'upload', fileName: 'Faculty_Dues_Receipt.pdf', fileSize: '1.2 MB' },
    { id: 'convocation-fee', title: 'Upload convocation fee receipt', document: 'Convocation fee receipt', kind: 'upload', fileName: 'Convocation_Fee.pdf', fileSize: '1.1 MB' },
  ],
  department: [
    { id: 'handover-form', title: 'Departmental handover form', document: 'Handover form', kind: 'signoff', fileName: 'Handover_Form_Signed.pdf', fileSize: '640 KB' },
    { id: 'project-report', title: 'Project report submission', document: 'Project report', kind: 'upload', fileName: 'Project_Report.pdf', fileSize: '3.4 MB' },
  ],
  library: [
    { id: 'library-form', title: 'Library clearance form', document: 'Library clearance form', kind: 'upload', fileName: 'Library_Clearance_Form.pdf', fileSize: '720 KB' },
    { id: 'books-slip', title: 'Return borrowed books slip', document: 'Borrowed books slip', kind: 'upload', fileName: 'Borrowed_Books_Slip.pdf', fileSize: '410 KB' },
  ],
  'student-affairs': [
    { id: 'hostel', title: 'Hostel clearance', document: 'Hostel clearance', kind: 'upload', fileName: 'Hostel_Clearance.pdf', fileSize: '860 KB' },
    { id: 'id-card', title: 'ID card return', document: 'ID card return', kind: 'upload', fileName: 'ID_Card_Return.pdf', fileSize: '530 KB' },
  ],
};

export const CLEARANCE_NAME: Record<ClearanceId, string> = {
  bursary: 'Bursary Clearance',
  department: 'Department Clearance',
  library: 'Library Clearance',
  'student-affairs': 'Student Affairs Clearance',
};

/** Marks `toReview` steps as waiting; earlier ones are approved, later ones not started. */
export function stepsFor(clearanceId: ClearanceId, toReview: number, submitted: string): ClearanceStep[] {
  const template = STEP_TEMPLATES[clearanceId];
  const waiting = Math.min(toReview, template.length);
  const start = clearanceId === 'department' ? 0 : waiting === template.length ? 0 : 1;
  return template.map((step, index) => {
    if (index < start) return { ...step, status: 'approved', decided: '24 Oct' };
    if (index < start + waiting) return { ...step, status: 'in_review', submitted };
    return { ...step, status: 'not_started' };
  });
}

type Waiting = [studentIndex: number, steps: number, waiting: string, hours: number];

const WAITING: Waiting[] = [
  [0, 1, '2 hours ago', 2],
  [1, 1, '5 hours ago', 5],
  [2, 2, 'Yesterday', 26],
  [3, 1, '2 days ago', 50],
  [4, 2, '4 days', 100],
  [5, 1, '4 days', 98],
  [6, 3, '5 days', 122],
  [7, 2, '6 days', 146],
  [8, 1, '2 days ago', 52],
  [9, 1, '3 days ago', 71],
  [20, 1, '3 days ago', 72],
  [25, 2, 'Yesterday', 28],
  [30, 1, 'Yesterday', 30],
  [35, 1, '8 hours ago', 8],
];

/** Anything older than this is flagged as waiting too long. */
export const OVERDUE_HOURS = 72;

const RETURNED = [10, 13, 14, 40, 45, 50];
const APPROVED = [11, 12, 15, 16, ...Array.from({ length: 34 }, (_, index) => 60 + index)];

function buildSubmissions(students: StudentRecord[], clearanceId: ClearanceId): Submission[] {
  const waiting = WAITING.map(([index, steps, label, hours]) => ({
    id: students[index].id,
    studentId: students[index].id,
    waiting: label,
    waitingHours: hours,
    steps: stepsFor(clearanceId, steps, hours > OVERDUE_HOURS ? `${label} ago` : label),
  }));

  const decided = (index: number, order: number, status: 'returned' | 'approved'): Submission => {
    const day = 30 - (order % 20);
    return {
      id: students[index].id,
      studentId: students[index].id,
      waiting: `${day} Oct`,
      waitingHours: 24 * (31 - day),
      steps: STEP_TEMPLATES[clearanceId].map((step, position, all) =>
        status === 'returned' && position === all.length - 1
          ? { ...step, status: 'returned', decided: `${day} Oct`, returnReason: RETURN_REASONS[0].message }
          : { ...step, status: 'approved', decided: `${day} Oct` }
      ),
    };
  };

  return [
    ...waiting,
    ...RETURNED.map((index, order) => decided(index, order, 'returned')),
    ...APPROVED.map((index, order) => decided(index, order, 'approved')),
  ];
}

export type SubmissionStatus = 'needs_review' | 'returned' | 'approved';

export function submissionStatus({ steps }: Submission): SubmissionStatus {
  if (steps.some((step) => step.status === 'in_review')) return 'needs_review';
  if (steps.some((step) => step.status === 'returned')) return 'returned';
  return 'approved';
}

/* ─── Review checklists and return reasons ─── */

export const RETURN_REASONS = [
  { label: 'Blurry or unreadable', message: 'The receipt image is too blurry to read the amount. Please upload a clearer scan or photo.' },
  { label: 'Wrong session', message: `This receipt is not for the ${SESSION_LABEL} session. Please upload the receipt for ${SESSION_LABEL}.` },
  { label: 'Name does not match', message: 'The name on this document does not match your student record. Please upload one with your registered name.' },
  { label: 'Wrong amount', message: 'The amount on this receipt does not match the required amount. Please upload the correct receipt.' },
  { label: 'Wrong document', message: 'This is not the document we asked for. Please check the step and upload the correct one.' },
];

/** The same reasons, worded for any document and any session. */
const ANY_DOCUMENT: Record<string, string> = {
  'Blurry or unreadable': 'This document is too blurry to read. Please upload a clearer scan or photo.',
  'Wrong session': 'This document is not for the current session. Please upload the one for this session.',
  'Wrong amount': 'The amount on this document does not match the required amount. Please upload the correct one.',
};
export const LIVE_RETURN_REASONS = RETURN_REASONS.map((reason) => ({ ...reason, message: ANY_DOCUMENT[reason.label] ?? reason.message }));

export function checklistFor(step: ClearanceStep): string[] {
  if (step.kind === 'signoff') {
    return [
      'Every field on the form is filled in',
      'Student and supervisor have both signed',
      'Details match the student’s records',
      'Lab equipment is confirmed returned',
    ];
  }
  const fee = step.document.replace(/ receipt$/i, '').toLowerCase();
  return [
    'Name and matric number match the student',
    ...(step.document.endsWith('receipt')
      ? [`Receipt is for the ${SESSION_LABEL} session`, `Amount matches the ${fee} amount`]
      : []),
    'Document is clear and fully readable',
  ];
}

/* ─── Activity ─── */

function buildDecisions(students: StudentRecord[]): Decision[] {
  const at = (index: number, time: string, ago: string, daysAgo: number, document: string, decision: Decision['decision'], id: number): Decision => ({
    id: `d${id}`,
    time,
    ago,
    daysAgo,
    studentId: students[index].id,
    studentName: students[index].name,
    document,
    decision,
  });
  const DUES = 'Faculty dues receipt';
  const CONVOCATION = 'Convocation fee receipt';

  const first = [
    at(7, '31 Oct, 2:14 PM', '10 min ago', 0, DUES, 'approved', 0),
    at(10, '31 Oct, 1:02 PM', '1 hour ago', 0, CONVOCATION, 'returned', 1),
    at(11, '31 Oct, 11:30 AM', '2 hours ago', 0, DUES, 'approved', 2),
    at(3, '30 Oct, 3:12 PM', 'Yesterday', 1, DUES, 'approved', 3),
    at(14, '30 Oct, 9:41 AM', 'Yesterday', 1, CONVOCATION, 'returned', 4),
    at(15, '29 Oct, 4:05 PM', '2 days ago', 2, DUES, 'approved', 5),
    at(16, '29 Oct, 12:20 PM', '2 days ago', 2, CONVOCATION, 'approved', 6),
  ];

  // 50 decisions this week (41 approved, 9 returned) out of 214 in the session.
  const rest = Array.from({ length: 214 - first.length }, (_, offset) => {
    const id = offset + first.length;
    const daysAgo = id < 50 ? 2 + Math.floor((id - 7) / 9) : 7 + Math.floor((id - 50) / 6);
    const date = new Date(Date.UTC(2026, 9, 31 - daysAgo));
    const day = `${date.getUTCDate()} ${date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3)}`;
    const slot = id < 50 ? (id - 7) % 9 : (id - 50) % 6;
    const minutes = 12 * 60 + 5 - slot * 23;
    const hour = Math.floor(minutes / 60);
    const time = `${hour > 12 ? hour - 12 : hour}:${String(minutes % 60).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
    return at(60 + id, `${day}, ${time}`, day, daysAgo, id % 3 ? DUES : CONVOCATION, id % 6 === 1 && id !== 49 ? 'returned' : 'approved', id);
  });
  return [...first, ...rest];
}

/* ─── Notifications ─── */

export const NOTIFICATIONS: OfficerNotification[] = [
  { id: 'n1', title: 'New submission from Blessing Adeyemi', body: 'Faculty dues receipt', time: '10 min ago', unread: true },
  { id: 'n2', title: 'Chinedu Okafor resubmitted', body: 'Convocation fee receipt', time: '1 hour ago', unread: true },
  { id: 'n3', title: '4 submissions waiting more than 3 days', body: 'Bursary Clearance', time: 'Today, 8:00 AM', unread: false },
  { id: 'n4', title: 'Your daily summary', body: '14 waiting · 9 approved yesterday', time: 'Today, 7:00 AM', unread: false },
  { id: 'n5', title: 'Password changed', body: 'If this wasn’t you, contact the Registry.', time: '28 Oct', unread: false },
];

/* ─── Processes ─── */

const UPLOAD = 'Document upload · PDF, JPG or PNG · up to 5 MB';

export const PROCESSES: ClearanceProcess[] = [
  {
    id: 'library',
    name: 'Library Clearance',
    unit: 'Library',
    officer: 'Dr. Sani Bello',
    status: 'published',
    lastPublished: '28 Oct 2026 · v3',
    studentsInProgress: 312,
    steps: [
      { id: 'form', title: 'Library clearance form', requirement: UPLOAD, instructions: 'Students upload the completed library clearance form.' },
      { id: 'slip', title: 'Return borrowed books slip', requirement: UPLOAD, instructions: 'Students upload the slip showing that every borrowed book has been returned.' },
    ],
  },
  {
    id: 'department',
    name: 'Department Clearance',
    unit: 'Department',
    officer: 'Dr. A. Okoro',
    status: 'published',
    lastPublished: '28 Oct 2026 · v3',
    studentsInProgress: 312,
    steps: [
      { id: 'handover', title: 'Departmental handover form', requirement: UPLOAD, instructions: 'Students upload the handover form, filled in and signed by their supervisor.' },
      { id: 'report', title: 'Project report submission', requirement: UPLOAD, instructions: 'Students upload their final project report.' },
    ],
  },
  {
    id: 'bursary',
    name: 'Bursary Clearance',
    unit: 'Bursary & Student Accounts',
    officer: 'Mrs. Ngozi Eze',
    status: 'published',
    lastPublished: '28 Oct 2026 · v3',
    studentsInProgress: 312,
    steps: [
      {
        id: 'dues',
        title: 'Upload faculty dues receipt',
        requirement: UPLOAD,
        instructions: 'Students upload the receipt they got after paying faculty dues outside ClearUs. The officer checks the amount and the stamp.',
        sample: 'Faculty_Dues_Sample.pdf',
      },
      {
        id: 'convocation',
        title: 'Upload convocation fee receipt',
        requirement: UPLOAD,
        instructions: 'Students upload the receipt for the convocation fee. The officer checks the amount and the session.',
        sample: 'Convocation_Fee_Sample.pdf',
      },
    ],
  },
  {
    id: 'student-affairs',
    name: 'Student Affairs Clearance',
    unit: 'Student Affairs',
    officer: 'Mr. Tunde Bakare',
    status: 'published',
    lastPublished: '28 Oct 2026 · v3',
    studentsInProgress: 312,
    steps: [
      { id: 'hostel', title: 'Hostel clearance', requirement: UPLOAD, instructions: 'Students upload their hostel clearance.' },
      { id: 'id-card', title: 'ID card return', requirement: UPLOAD, instructions: 'Students upload proof that their ID card has been returned.' },
    ],
  },
];

/* ─── Student detail ─── */

export interface StudentClearance {
  id: string;
  name: string;
  officer: string;
  steps: { id: string; title: string; status: StepStatus }[];
  /** The student's own copy of a real clearance. */
  sessionId?: string;
  /** The person looking may open this one. */
  own?: boolean;
}

const OTHER_STEPS: Record<string, string[]> = {
  library: ['Library clearance form', 'Return borrowed books slip'],
  department: ['Departmental handover form', 'Project report submission'],
  'student-affairs': ['Hostel clearance', 'ID card return'],
};

/** All of a student's clearances. The officer's own unit uses the live submission. */
export function clearancesFor(student: StudentRecord, own: Reviewer, submission?: Submission): StudentClearance[] {
  let cleared = student.done;
  const isFirstSample = student.matric === '2021/104928';

  return PROCESSES.map(({ id, name, officer }) => {
    if (id === own.clearanceId) {
      const steps = submission?.steps ?? STEP_TEMPLATES[own.clearanceId].map((step) => ({ ...step, status: (student.status === 'cleared' ? 'approved' : 'not_started') as StepStatus }));
      if (steps.every((step) => step.status === 'approved')) cleared -= 1;
      return { id, name, officer: own.name, steps: steps.map((step) => ({ id: step.id, title: step.title, status: step.status })) };
    }
    const titles = OTHER_STEPS[id] ?? STEP_TEMPLATES.bursary.map((step) => step.title);
    const done = isFirstSample ? id === 'library' : cleared > 0;
    const started = isFirstSample ? id === 'department' : false;
    cleared -= 1;
    return {
      id,
      name,
      officer,
      steps: titles.map((title, index) => ({
        id: `${id}-${index}`,
        title,
        status: done || (started && index === 0) ? 'approved' : started ? 'in_review' : 'not_started',
      })),
    };
  });
}

export function historyFor(student: StudentRecord, own: Reviewer, submission?: Submission): { title: string; detail: string }[] {
  const registered = { title: 'Registered with school email', detail: student.registered };
  if (student.matric === '2021/104928' && own.clearanceId === 'bursary' && submission?.steps[1].status === 'in_review') {
    return [
      { title: 'Faculty dues receipt submitted', detail: 'Today, 12:10 PM' },
      { title: 'Pay school fees (receipt) approved', detail: `${own.name} · 24 Oct` },
      { title: 'Departmental handover form approved', detail: 'Dr. A. Okoro · 22 Oct' },
      { title: 'Library Clearance cleared', detail: 'Dr. Sani Bello · 20 Oct' },
      registered,
    ];
  }
  const events = (submission?.steps ?? []).flatMap((step) => {
    if (step.status === 'in_review') return [{ title: `${step.document} submitted`, detail: step.submitted ?? '' }];
    if (step.status === 'not_started') return [];
    return [{ title: `${step.document} ${step.status}`, detail: `${own.name} · ${step.decided}` }];
  });
  return [...events.reverse(), registered];
}

/* ─── Everything the officer workspace opens with ─── */

export function buildOfficerData(institution: Institution, clearanceId: ClearanceId) {
  const students = buildStudents(institution);
  return {
    students,
    submissions: buildSubmissions(students, clearanceId),
    decisions: buildDecisions(students),
  };
}

export const CLEARED_BASELINE = 812;
export const APPROVED_TODAY_BASELINE = 9;
export const RETURNED_THIS_WEEK_BASELINE = 9;
export const APPROVED_THIS_WEEK_BASELINE = 41;
