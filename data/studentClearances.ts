export interface SampleDocumentInfo {
  name: string;
  type: string;
  size: string;
  pages?: string;
  description: string;
  /** What the download button says: "Download sample" or "Download form". */
  downloadLabel: string;
  /** The stored file, when it comes from the API. */
  assetId?: string;
  url?: string;
}

export interface StepInstructionWorkflow {
  heading: string;
  detail: string;
}

export type StepStatus = 'pending' | 'in_review' | 'approved' | 'returned' | 'locked' | 'paused' | 'closed';

export interface ClearanceStep {
  id: string;
  name: string;
  /** Used in breadcrumbs. */
  shortTitle: string;
  /** What to upload, as shown on the dashboard. */
  hint: string;
  aboutText: string;
  /** What the pop-up says is required. */
  requirement: string;
  checklistTitle?: string;
  checklist?: string[];
  workflow?: StepInstructionWorkflow[];
  /** Not every step of a real clearance has one. */
  sample?: SampleDocumentInfo;
  status: StepStatus;
  fileName?: string;
  fileMeta?: string;
  uploadedOn?: string;
  approvedOn?: string;
  returned?: { by: string; date: string; reason: string; notice: string };
  /** The vault document handed in, when it comes from the API. */
  documentId?: string;
  accepts?: string[];
  maxBytes?: number;
  /** An officer signs this step: there is nothing to upload. */
  signOff?: boolean;
}

export type ClearanceStatus = 'approved' | 'action_required' | 'ready' | 'in_review' | 'returned' | 'hold' | 'paused' | 'locked' | 'closed';

export interface ClearanceItem {
  id: string;
  number: number;
  title: string;
  department: string;
  officer: string;
  status: ClearanceStatus;
  reviewTime: string;
  closesOn: string;
  /** Short text on the right of the card. */
  progressNote: string;
  progressTone: 'green' | 'grey' | 'red' | 'amber';
  /** Part of the bar that is filled, from 0 to 1. */
  progress: number;
  notice?: { tone: 'plain' | 'green' | 'red'; lead: string; body: string };
  hold?: { title: string; body: string };
  remark?: { quote: string; by: string };
  approvedOn?: string;
  certificate?: { ref: string; readyOn: string };
  /** What is known only for real clearances. */
  sessionId?: string;
  officerEmail?: string;
  opensAfter?: string;
  /** Not started yet: its steps come once it is opened. */
  startable?: boolean;
  steps: ClearanceStep[];
}

const PAPER = 'PDF, JPG or PNG';

const receiptAbout = {
  checklistTitle: 'Your receipt should',
  checklist: [
    'Be a clear photo or PDF of the full receipt',
    'Show the amount, date and receipt number',
    'Show your name or matric number',
    'Be a PDF, JPG or PNG up to 5 MB',
  ],
};

const documentChecks = (first: string, second: string) => ({
  checklistTitle: 'Your document should',
  checklist: [first, second, 'Show your name or matric number', 'Be a PDF, JPG or PNG up to 5 MB'],
});

/** Every clearance as it stands before the student has done anything. */
const START: ClearanceItem[] = [
  {
    id: 'library',
    number: 1,
    title: 'Library Clearance',
    department: 'University Library Services',
    officer: 'Librarian Musa',
    status: 'locked',
    reviewTime: '1–2 days',
    closesOn: '30 Nov 2026',
    progressNote: '0 of 2 steps',
    progressTone: 'grey',
    progress: 0,
    steps: [
      {
        id: 'library-slip',
        name: 'Upload library clearance slip',
        shortTitle: 'Library clearance slip',
        hint: `${PAPER} · up to 5 MB`,
        requirement: `Required: library clearance slip (${PAPER}).`,
        aboutText: 'Return every borrowed item and settle any fines at the library counter, then upload the slip the library gives you.',
        ...documentChecks('Be a clear photo or PDF of the full slip', 'Show the library stamp and date'),
        sample: { name: 'Sample_Library_Clearance_Slip.pdf', type: 'PDF', size: '120 KB', description: 'Use this as a guide. Your slip should look similar and show the same details.', downloadLabel: 'Download sample' },
        status: 'locked',
      },
      {
        id: 'id-card-return',
        name: 'Upload ID card return form',
        shortTitle: 'ID card return form',
        hint: `${PAPER} · up to 5 MB`,
        requirement: `Required: ID card return form (${PAPER}).`,
        aboutText: 'Hand in your library ID card at the counter, then upload the signed return form.',
        ...documentChecks('Be a clear photo or PDF of the full form', 'Show the librarian’s signature and date'),
        sample: { name: 'ID_Card_Return_Form.pdf', type: 'PDF', size: '96 KB', description: 'Blank form to download, fill in and sign. Do not change the layout.', downloadLabel: 'Download form' },
        status: 'locked',
      },
    ],
  },
  {
    id: 'department',
    number: 2,
    title: 'Department Clearance',
    department: 'Computer Science',
    officer: 'Head of Department',
    status: 'locked',
    reviewTime: '2–3 days',
    closesOn: '30 Nov 2026',
    progressNote: 'Unlocks after Library',
    progressTone: 'grey',
    progress: 0,
    steps: [
      {
        id: 'handover-form',
        name: 'Upload departmental handover form',
        shortTitle: 'Handover form',
        hint: `${PAPER} · up to 5 MB`,
        requirement: `Required: signed departmental handover form (${PAPER}).`,
        aboutText: 'This form confirms you have handed over all departmental property. Download the blank form, complete it, get it signed, then upload the signed copy.',
        workflow: [
          { heading: 'Download the form', detail: 'Use the sample below. It is a blank PDF.' },
          { heading: 'Fill in and sign it', detail: 'Complete every section. Print and sign, or sign digitally.' },
          { heading: 'Upload the signed copy', detail: 'PDF, JPG or PNG up to 5 MB.' },
        ],
        sample: { name: 'Dept_Handover_Form_Template.pdf', type: 'PDF', size: '210 KB', pages: '2 pages', description: 'Blank form to download, fill in and sign. Do not change the layout.', downloadLabel: 'Download form' },
        status: 'locked',
      },
      {
        id: 'project-approval',
        name: 'Upload project approval page',
        shortTitle: 'Project approval page',
        hint: `${PAPER} · up to 5 MB`,
        requirement: `Required: project approval page (${PAPER}).`,
        aboutText: 'Upload the signed approval page from your final year project. Your supervisor and the Head of Department should both have signed it.',
        ...documentChecks('Be a clear photo or PDF of the full page', 'Show every signature and the project title'),
        sample: { name: 'Sample_Project_Approval_Page.pdf', type: 'PDF', size: '95 KB', description: 'Use this as a guide. Your page should look similar and show the same details.', downloadLabel: 'Download sample' },
        status: 'locked',
      },
    ],
  },
  {
    id: 'bursary',
    number: 3,
    title: 'Bursary Clearance',
    department: 'Bursary & Student Accounts',
    officer: 'Senior Bursar',
    status: 'locked',
    reviewTime: 'Same day',
    closesOn: '30 Nov 2026',
    progressNote: 'Unlocks after Department',
    progressTone: 'grey',
    progress: 0,
    steps: [
      {
        id: 'faculty-dues',
        name: 'Upload faculty dues receipt',
        shortTitle: 'Faculty dues receipt',
        hint: `Payment receipt · ${PAPER}`,
        requirement: `Required: payment receipt for faculty dues (${PAPER}).`,
        aboutText: 'Pay your faculty dues through the Bursary’s official channel, then upload the receipt here. The Bursary officer checks it before moving you to the next step.',
        ...receiptAbout,
        sample: { name: 'Sample_Faculty_Dues_Receipt.pdf', type: 'PDF', size: '120 KB', description: 'Use this as a guide. Your receipt should look similar and show the same details.', downloadLabel: 'Download sample' },
        status: 'locked',
      },
      {
        id: 'convocation-fee',
        name: 'Upload convocation fee receipt',
        shortTitle: 'Convocation fee receipt',
        hint: `Payment receipt · ${PAPER}`,
        requirement: `Required: payment receipt for the convocation fee (${PAPER}).`,
        aboutText: 'Pay your convocation fee through the Bursary’s official channel, then upload the receipt here. The Bursary officer checks it before moving you to the next step.',
        ...receiptAbout,
        sample: { name: 'Sample_Convocation_Receipt.pdf', type: 'PDF', size: '118 KB', description: 'Use this as a guide. Your receipt should look similar and show the same details.', downloadLabel: 'Download sample' },
        status: 'locked',
      },
    ],
  },
  {
    id: 'student-affairs',
    number: 4,
    title: 'Student Affairs Clearance',
    department: 'Student Affairs Division',
    officer: 'Dean of Student Affairs',
    status: 'locked',
    reviewTime: '1–2 days',
    closesOn: '30 Nov 2026',
    progressNote: 'Unlocks after Bursary',
    progressTone: 'grey',
    progress: 0,
    steps: [
      {
        id: 'passport-photograph',
        name: 'Upload passport photograph',
        shortTitle: 'Passport photograph',
        hint: 'JPG or PNG · up to 5 MB',
        requirement: 'Required: passport photograph (JPG or PNG).',
        aboutText: 'Upload a recent passport photograph. It is used on your final clearance record.',
        checklistTitle: 'Your photograph should',
        checklist: ['Be taken against a plain background', 'Show your full face, looking at the camera', 'Be recent and in colour', 'Be a JPG or PNG up to 5 MB'],
        sample: { name: 'Sample_Passport_Photograph.jpg', type: 'JPG', size: '84 KB', description: 'Use this as a guide for the background and framing.', downloadLabel: 'Download sample' },
        status: 'locked',
      },
      {
        id: 'exit-form',
        name: 'Upload signed exit form',
        shortTitle: 'Signed exit form',
        hint: `${PAPER} · up to 5 MB`,
        requirement: `Required: signed exit form (${PAPER}).`,
        aboutText: 'This form closes your record with Student Affairs. Download the blank form, complete it, sign it, then upload the signed copy.',
        workflow: [
          { heading: 'Download the form', detail: 'Use the sample below. It is a blank PDF.' },
          { heading: 'Fill in and sign it', detail: 'Complete every section. Print and sign, or sign digitally.' },
          { heading: 'Upload the signed copy', detail: 'PDF, JPG or PNG up to 5 MB.' },
        ],
        sample: { name: 'Exit_Form_Template.pdf', type: 'PDF', size: '180 KB', pages: '2 pages', description: 'Blank form to download, fill in and sign. Do not change the layout.', downloadLabel: 'Download form' },
        status: 'locked',
      },
    ],
  },
];

type ClearanceChange = Partial<Omit<ClearanceItem, 'steps'>> & { steps?: Partial<ClearanceStep>[] };

function withChanges(changes: Record<string, ClearanceChange>): ClearanceItem[] {
  return START.map((item) => {
    const change = changes[item.id];
    if (!change) return item;
    return { ...item, ...change, steps: item.steps.map((step, index) => ({ ...step, ...change.steps?.[index] })) };
  });
}

const PAYMENT_NOTICE = {
  tone: 'plain' as const,
  lead: 'Payments happen outside ClearUs.',
  body: 'Pay through the Bursary’s official channel, then upload each receipt below.',
};

const LIBRARY_DONE: ClearanceChange = {
  status: 'approved',
  progressNote: '2 of 2 steps',
  progressTone: 'green',
  progress: 1,
  approvedOn: '8 Oct 2026',
  certificate: { ref: 'CLR-LIB-104928', readyOn: '22 Oct 2026' },
  remark: { quote: 'All library items returned. No outstanding fines.', by: 'Librarian Musa · Approved 8 Oct 2026, 10:15' },
  steps: [
    { status: 'approved', fileName: 'Library_Clearance_Slip.pdf', fileMeta: 'PDF · 1.2 MB', uploadedOn: '7 Oct', approvedOn: '8 Oct' },
    { status: 'approved', fileName: 'ID_Return_Form.pdf', fileMeta: 'PDF · 640 KB', uploadedOn: '7 Oct', approvedOn: '8 Oct' },
  ],
};

const DEPARTMENT_DONE: ClearanceChange = {
  status: 'approved',
  progressNote: '2 of 2 steps',
  progressTone: 'green',
  progress: 1,
  approvedOn: '14 Oct 2026',
  certificate: { ref: 'CLR-DEP-104928', readyOn: '22 Oct 2026' },
  remark: { quote: 'Form approved. Signature and stamp confirmed.', by: 'Head of Department · Approved 14 Oct 2026, 16:40' },
  steps: [
    { status: 'approved', fileName: 'Dept_Handover_Form_V2.pdf', fileMeta: 'PDF · 866 KB', uploadedOn: '13 Oct', approvedOn: '14 Oct' },
    { status: 'approved', fileName: 'Project_Approval_Page.pdf', fileMeta: 'PDF · 520 KB', uploadedOn: '9 Oct', approvedOn: '14 Oct' },
  ],
};

const BURSARY_OPEN: ClearanceChange = {
  status: 'action_required',
  progressNote: '0 of 2 steps',
  notice: PAYMENT_NOTICE,
  steps: [{ status: 'pending' }, { status: 'pending' }],
};

export const STUDENT_STATES = ['welcome', 'not-started', 'in-review', 'returned', 'hold', 'cleared', 'not-open', 'closing', 'closed', 'unit-closed', 'offline', 'loading'] as const;
export type StudentState = (typeof STUDENT_STATES)[number];

export function clearancesFor(state: StudentState): ClearanceItem[] {
  switch (state) {
    case 'not-started':
      return withChanges({ library: { status: 'ready', steps: [{ status: 'pending' }, { status: 'pending' }] } });
    case 'in-review':
      return withChanges({
        library: LIBRARY_DONE,
        department: DEPARTMENT_DONE,
        bursary: {
          status: 'in_review',
          progressNote: '2 receipts uploaded',
          progress: 0.5,
          notice: { tone: 'green', lead: 'Receipts received.', body: 'The Bursary is reviewing them. This usually takes one working day.' },
          steps: [
            { status: 'in_review', fileName: 'Dues_Receipt.pdf', fileMeta: 'PDF · 412 KB', uploadedOn: '20 Oct, 10:42' },
            { status: 'in_review', fileName: 'Convocation_Receipt.pdf', fileMeta: 'PDF · 398 KB', uploadedOn: '20 Oct, 10:42' },
          ],
        },
      });
    case 'returned':
      return withChanges({
        library: LIBRARY_DONE,
        department: {
          status: 'returned',
          progressNote: '1 of 2 steps',
          progress: 0.5,
          notice: { tone: 'red', lead: 'One step was returned.', body: 'Fix the handover form and resubmit it to continue.' },
          steps: [
            {
              status: 'returned',
              fileName: 'Dept_Handover_Form.pdf',
              fileMeta: 'PDF · 810 KB',
              uploadedOn: '8 Oct',
              returned: {
                by: 'Head of Department',
                date: '10 Oct',
                reason: 'Signature missing on page 2. Please sign the form and upload it again.',
                notice: 'Signature missing on page 2. Sign the form and upload it again.',
              },
            },
            { status: 'approved', fileName: 'Project_Approval_Page.pdf', fileMeta: 'PDF · 520 KB', uploadedOn: '9 Oct', approvedOn: '14 Oct' },
          ],
        },
      });
    case 'hold':
      return withChanges({
        library: {
          status: 'hold',
          progressTone: 'red',
          hold: {
            title: 'University Library: “Operating Systems Concepts” is overdue.',
            body: 'Return the book and clear your fine at the library counter, then tap Refresh status.',
          },
        },
      });
    case 'cleared':
      return withChanges({
        library: LIBRARY_DONE,
        department: DEPARTMENT_DONE,
        bursary: {
          status: 'approved',
          progressNote: '2 of 2 steps',
          progressTone: 'green',
          progress: 1,
          approvedOn: '21 Oct 2026',
          certificate: { ref: 'CLR-BUR-104928', readyOn: '22 Oct 2026' },
          remark: { quote: 'Both receipts confirmed.', by: 'Senior Bursar · Approved 21 Oct 2026, 11:20' },
          steps: [
            { status: 'approved', fileName: 'Dues_Receipt.pdf', fileMeta: 'PDF · 412 KB', uploadedOn: '20 Oct', approvedOn: '21 Oct' },
            { status: 'approved', fileName: 'Convocation_Receipt.pdf', fileMeta: 'PDF · 398 KB', uploadedOn: '20 Oct', approvedOn: '21 Oct' },
          ],
        },
        'student-affairs': {
          status: 'approved',
          progressNote: '2 of 2 steps',
          progressTone: 'green',
          progress: 1,
          approvedOn: '22 Oct 2026',
          certificate: { ref: 'CLR-STA-104928', readyOn: '22 Oct 2026' },
          remark: { quote: 'Exit form and photograph confirmed.', by: 'Dean of Student Affairs · Approved 22 Oct 2026, 09:35' },
          steps: [
            { status: 'approved', fileName: 'Passport_Photograph.jpg', fileMeta: 'JPG · 340 KB', uploadedOn: '21 Oct', approvedOn: '22 Oct' },
            { status: 'approved', fileName: 'Exit_Form.pdf', fileMeta: 'PDF · 1.1 MB', uploadedOn: '21 Oct', approvedOn: '22 Oct' },
          ],
        },
      });
    case 'not-open':
      return withChanges(Object.fromEntries(START.map((item) => [item.id, { progressNote: 'Opens 1 Nov 2026' }])));
    case 'closing':
      return withChanges({ library: LIBRARY_DONE, department: DEPARTMENT_DONE, bursary: { ...BURSARY_OPEN, progressNote: '3 days left', progressTone: 'amber' } });
    case 'closed':
      return withChanges({
        library: LIBRARY_DONE,
        department: DEPARTMENT_DONE,
        bursary: {
          status: 'paused',
          progressNote: '0 of 2 steps',
          notice: { tone: 'red', lead: 'The clearance deadline has passed.', body: 'Closed on 30 Nov 2026. Request an extension to continue.' },
          steps: [{ status: 'paused' }, { status: 'paused' }],
        },
      });
    // The school removed the office that reviews a clearance the student had begun.
    case 'unit-closed':
      return withChanges({
        library: LIBRARY_DONE,
        department: DEPARTMENT_DONE,
        bursary: {
          status: 'closed',
          officer: '',
          progressNote: 'Closed',
          notice: { tone: 'plain', lead: 'This clearance is closed.', body: 'Nothing more can be handed in, and it no longer counts towards your progress. Contact the Registry if you have questions.' },
          // What was handed in before it closed stays readable.
          steps: [{ status: 'closed', fileName: 'Dues_Receipt.pdf', fileMeta: 'PDF · 412 KB', uploadedOn: '20 Oct' }, { status: 'closed' }],
        },
        // It waited for the closed clearance, so it stops waiting.
        'student-affairs': { status: 'ready', progressNote: '0 of 2 steps', steps: [{ status: 'pending' }, { status: 'pending' }] },
      });
    default:
      return withChanges({ library: LIBRARY_DONE, department: DEPARTMENT_DONE, bursary: BURSARY_OPEN });
  }
}

/** Full session date for the "8 Oct" style dates used on steps. */
export const fullDate = (date: string) => date.replace(/^(\d+ \w+)/, '$1 2026');
