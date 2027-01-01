import type { StudentState } from '@/data/studentClearances';

export interface NotificationItem {
  id: string;
  group: 'TODAY' | 'EARLIER THIS MONTH' | 'EARLIER';
  time: string;
  title: string;
  body: string;
  isUnread: boolean;
  category: 'approvals' | 'receipts' | 'reminders';
  iconType: 'clock' | 'upload' | 'approved' | 'unlocked' | 'returned';
  /** Shorter wording for the panel under the bell. */
  short: { title: string; body: string };
  action?: { label: string; clearanceId: string; stepId: string };
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    short: { title: 'Receipts needed: Bursary Clearance', body: 'Upload your receipts before 30 Nov 2026.' },
    group: 'TODAY',
    time: '09:12',
    title: 'Receipts needed: Bursary Clearance',
    body: 'Upload your faculty dues and convocation fee receipts before 30 Nov 2026 to avoid delays.',
    isUnread: true,
    category: 'receipts',
    iconType: 'clock',
    action: { label: 'Upload receipts', clearanceId: 'bursary', stepId: 'faculty-dues' },
  },
  {
    id: 'n2',
    short: { title: 'Document needed', body: 'Course Completion Form is required.' },
    group: 'TODAY',
    time: '08:30',
    title: 'Document needed: Course Completion Form',
    body: 'Student Affairs requires this form before your final sign-off.',
    isUnread: true,
    category: 'reminders',
    iconType: 'upload',
    action: { label: 'Upload file', clearanceId: 'student-affairs', stepId: 'exit-form' },
  },
  {
    id: 'n3',
    short: { title: 'Department Clearance approved', body: 'Head of Department · Computer Science' },
    group: 'EARLIER THIS MONTH',
    time: '14 Oct · 16:40',
    title: 'Department Clearance approved',
    body: 'Head of Department approved your handover form. Signature and stamp confirmed.',
    isUnread: false,
    category: 'approvals',
    iconType: 'approved',
  },
  {
    id: 'n4',
    short: { title: 'Bursary Clearance unlocked', body: 'You can now upload your receipts.' },
    group: 'EARLIER THIS MONTH',
    time: '14 Oct · 16:41',
    title: 'Bursary Clearance unlocked',
    body: 'Your Department Clearance is approved, so your Bursary Clearance is now open.',
    isUnread: false,
    category: 'approvals',
    iconType: 'unlocked',
  },
  {
    id: 'n5',
    short: { title: 'Resubmission requested', body: 'Signature missing on page 2.' },
    group: 'EARLIER THIS MONTH',
    time: '10 Oct · 14:22',
    title: 'Resubmission requested',
    body: 'Signature missing on page 2. Please sign and upload the handover form again.',
    isUnread: false,
    category: 'reminders',
    iconType: 'returned',
  },
  {
    id: 'n6',
    short: { title: 'Library Clearance approved', body: 'Librarian Musa · University Library Services' },
    group: 'EARLIER THIS MONTH',
    time: '8 Oct · 10:15',
    title: 'Library Clearance approved',
    body: 'Librarian Musa confirmed all library items are returned.',
    isUnread: false,
    category: 'approvals',
    iconType: 'approved',
  },
];

const CLOSED_NOTICE: NotificationItem = {
  id: 'closed',
  short: { title: 'Bursary Clearance: closed', body: 'Nothing more can be handed in.' },
  group: 'TODAY',
  time: '09:30',
  title: 'Bursary Clearance: closed',
  body: 'Bursary & Student Accounts no longer handles clearances, so you cannot hand in Bursary Clearance. Contact your registry.',
  isUnread: true,
  category: 'reminders',
  iconType: 'returned',
};

/** Only what would have reached the student by that point in their clearance. */
export function notificationsFor(state: StudentState): NotificationItem[] {
  switch (state) {
    case 'welcome':
    case 'in-review':
    case 'closing':
    case 'closed':
      return INITIAL_NOTIFICATIONS;
    // No reminder to upload for a clearance that takes nothing more.
    case 'unit-closed':
      return [CLOSED_NOTICE, ...INITIAL_NOTIFICATIONS.filter((item) => item.action?.clearanceId !== 'bursary')];
    case 'returned':
      return INITIAL_NOTIFICATIONS.filter((item) => item.id === 'n5' || item.id === 'n6');
    case 'cleared':
      return INITIAL_NOTIFICATIONS.filter((item) => !item.isUnread);
    default:
      return [];
  }
}
