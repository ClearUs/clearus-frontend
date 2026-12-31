import type { StudentState } from '@/data/studentClearances';

/** What pressing something on the dashboard does. */
export type StudentAction =
  | { type: 'section'; section: 'clearances' | 'timeline' | 'vault' }
  | { type: 'upload'; clearanceId: string; stepId: string }
  | { type: 'clearance'; clearanceId: string; stepId?: string }
  | { type: 'document'; fileName: string }
  | { type: 'message'; clearanceId: string; stepId?: string }
  | { type: 'registry' | 'extension' | 'refresh' | 'prepare' | 'how' };

interface OverviewButton {
  label: string;
  action: StudentAction;
  icon?: 'arrow' | 'eye' | 'none';
  disabled?: boolean;
}

export interface OverviewBanner {
  tone: 'returned' | 'red' | 'orange' | 'amber';
  title: string;
  body: string;
  button?: { label: string; action: StudentAction };
}

export interface OverviewContentData {
  banner?: OverviewBanner;
  eyebrow: string;
  title: string;
  body: string;
  primary: OverviewButton;
  secondary: OverviewButton;
  /** Share cleared, in per cent; null when it could not be loaded. */
  percent: number | null;
  activity: { title: string; meta: string; tone?: 'red' }[];
  files: { name: string; meta: string; badge?: string }[];
  prepare?: { name: string; clearance: string }[];
}

const SESSION = 'Clearances · 2025/2026';
const PAY = { type: 'upload', clearanceId: 'bursary', stepId: 'faculty-dues' } as const;

const EARLIER = [
  { title: 'Department Clearance approved', meta: 'Head of Department · 14 Oct' },
  { title: 'Form uploaded', meta: 'Dept_Handover_Form_V2.pdf · 13 Oct' },
  { title: 'Library Clearance approved', meta: 'Librarian Musa · 8 Oct' },
];

const FILES = [
  { name: 'Library_Clearance_Slip.pdf', meta: 'PDF · 1.2 MB' },
  { name: 'Dept_Handover_Form_V2.pdf', meta: 'PDF · 860 KB' },
];

/** The wording for each version of the dashboard; "{name}" is the first name. */
export const OVERVIEW: Record<Exclude<StudentState, 'loading'>, OverviewContentData> = {
  'unit-closed': {
    banner: {
      tone: 'amber',
      title: 'Bursary Clearance is closed',
      body: 'Nothing more can be handed in. It no longer counts towards your progress.',
    },
    eyebrow: SESSION,
    title: 'Welcome back, {name}',
    body: 'Your Library and Department clearances are approved. The Registry can tell you what replaces the closed one.',
    primary: { label: 'View all clearances', action: { type: 'section', section: 'clearances' } },
    secondary: { label: 'Contact the Registry', action: { type: 'registry' } },
    percent: 67,
    activity: EARLIER,
    files: FILES,
  },
  welcome: {
    eyebrow: SESSION,
    title: 'Welcome back, {name}',
    body: 'You have 2 clearances left. Upload your Bursary payment receipt to move on to the final sign off.',
    primary: { label: 'Continue: Upload payment receipt', action: PAY },
    secondary: { label: 'View all clearances', action: { type: 'section', section: 'clearances' } },
    percent: 50,
    activity: EARLIER,
    files: FILES,
  },
  'not-started': {
    eyebrow: SESSION,
    title: 'Welcome, {name}',
    body: 'Your clearances are yet to begin. Complete each clearance, starting with the Library, to get your certificate.',
    primary: { label: 'Start clearance', action: { type: 'clearance', clearanceId: 'library' } },
    secondary: { label: 'How it works', action: { type: 'how' } },
    percent: 0,
    activity: [],
    files: [],
  },
  'in-review': {
    eyebrow: SESSION,
    title: 'Almost there, {name}',
    body: 'We received your payment receipt. The Bursary is reviewing it now. This usually takes one working day.',
    primary: { label: 'View receipt', icon: 'eye', action: { type: 'document', fileName: 'Dues_Receipt.pdf' } },
    secondary: { label: 'See timeline', action: { type: 'section', section: 'timeline' } },
    percent: 50,
    activity: [{ title: 'Payment receipt uploaded', meta: 'Bursary Clearance · 20 Oct, 10:42' }, ...EARLIER],
    files: [...FILES, { name: 'Payment_Receipt.pdf', meta: 'PDF · 54 KB', badge: 'In review' }],
  },
  returned: {
    banner: {
      tone: 'returned',
      title: 'One step was returned',
      body: 'Department Clearance needs a corrected document before you can continue.',
      button: { label: 'Fix now', action: { type: 'clearance', clearanceId: 'department', stepId: 'handover-form' } },
    },
    eyebrow: SESSION,
    title: 'Action needed, {name}',
    body: 'The Head of Department returned your handover form. Sign it, upload it again and your clearance will move on.',
    primary: { label: 'Fix & resubmit', action: { type: 'upload', clearanceId: 'department', stepId: 'handover-form' } },
    secondary: { label: 'Message officer', action: { type: 'message', clearanceId: 'department', stepId: 'handover-form' } },
    percent: 25,
    activity: [{ title: 'Resubmission requested', meta: 'Head of Department · 10 Oct', tone: 'red' }, EARLIER[1], EARLIER[2]],
    files: [FILES[0], { name: 'Dept_Handover_Form.pdf', meta: 'PDF · 810 KB', badge: 'Returned' }],
  },
  hold: {
    banner: {
      tone: 'red',
      title: 'Library hold: outstanding fine',
      body: 'Clear the fine at the University Library to continue. Other clearances stay locked until then.',
      button: { label: 'See details', action: { type: 'clearance', clearanceId: 'library' } },
    },
    eyebrow: SESSION,
    title: 'One thing to sort out, {name}',
    body: 'The Library found an outstanding fine on your account. Clear it at the library, then refresh your status to carry on.',
    primary: { label: 'Refresh status', action: { type: 'refresh' } },
    secondary: { label: 'Contact the Library', action: { type: 'message', clearanceId: 'library' } },
    percent: 0,
    activity: [{ title: 'Library hold placed', meta: 'University Library · 20 Oct', tone: 'red' }],
    files: [],
  },
  cleared: {
    eyebrow: 'Clearance complete · 2025/2026',
    title: 'You are fully cleared, {name}!',
    body: 'All 4 clearances are approved. Open any clearance to view and download its certificate.',
    primary: { label: 'View my clearances', action: { type: 'section', section: 'clearances' } },
    secondary: { label: 'View timeline', action: { type: 'section', section: 'timeline' } },
    percent: 100,
    activity: [
      { title: 'Student Affairs Clearance approved', meta: 'Dean of Student Affairs · 22 Oct' },
      { title: 'Bursary Clearance approved', meta: 'Senior Bursar · 21 Oct' },
      EARLIER[0],
    ],
    files: [
      { name: 'Dues_Receipt.pdf', meta: 'PDF · 412 KB' },
      { name: 'Convocation_Receipt.pdf', meta: 'PDF · 398 KB' },
      { name: 'Exit_Form.pdf', meta: 'PDF · 1.1 MB' },
    ],
  },
  'not-open': {
    eyebrow: 'Clearance not yet open · 2025/2026',
    title: 'Clearance opens soon, {name}',
    body: 'Final-year clearance for 2025/2026 opens in 12 days. Get your documents ready so you can start straight away.',
    primary: { label: 'Opens 1 Nov 2026', icon: 'none', disabled: true, action: { type: 'prepare' } },
    secondary: { label: 'See what to prepare', action: { type: 'prepare' } },
    percent: 0,
    activity: [],
    files: [],
    prepare: [
      { name: 'Library clearance slip', clearance: 'Library Clearance' },
      { name: 'Departmental handover form', clearance: 'Department Clearance' },
      { name: 'Faculty dues receipt', clearance: 'Bursary Clearance' },
      { name: 'Convocation fee receipt', clearance: 'Bursary Clearance' },
      { name: 'Signed exit form', clearance: 'Student Affairs Clearance' },
    ],
  },
  closing: {
    banner: {
      tone: 'orange',
      title: 'Your clearance closes in 3 days',
      body: 'Upload your outstanding receipts now to keep your clearances moving.',
    },
    eyebrow: SESSION,
    title: 'Time is running out, {name}',
    body: 'Your clearance closes on 30 Nov 2026. Upload your Bursary receipts now so your last clearances can move on.',
    primary: { label: 'Continue: Upload payment receipt', action: PAY },
    secondary: { label: 'View all clearances', action: { type: 'section', section: 'clearances' } },
    percent: 50,
    activity: EARLIER,
    files: FILES,
  },
  closed: {
    banner: {
      tone: 'red',
      title: 'The clearance deadline has passed',
      body: 'Closed on 30 Nov 2026. Request an extension to continue.',
      button: { label: 'Request extension', action: { type: 'extension' } },
    },
    eyebrow: SESSION,
    title: 'Your clearance is paused',
    body: 'Closed on 30 Nov 2026. Request an extension to continue. Your approved clearances are kept.',
    primary: { label: 'Request an extension', action: { type: 'extension' } },
    secondary: { label: 'Contact Registry', action: { type: 'registry' } },
    percent: 50,
    activity: EARLIER,
    files: FILES,
  },
  offline: {
    banner: {
      tone: 'amber',
      title: 'You are offline',
      body: 'Check your connection. Your progress is safe.',
      button: { label: 'Try again', action: { type: 'refresh' } },
    },
    eyebrow: SESSION,
    title: 'We could not load your clearances',
    body: 'Something went wrong on our side. Your progress is safe. Try again in a moment.',
    primary: { label: 'Try again', action: { type: 'refresh' } },
    secondary: { label: 'Contact Registry', action: { type: 'registry' } },
    percent: null,
    activity: [],
    files: [],
  },
};
