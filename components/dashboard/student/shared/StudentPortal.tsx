'use client';

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { Institution, User } from '@/types';
import { clearancesFor, type ClearanceItem, type ClearanceStep, type StudentState } from '@/data/studentClearances';
import { notificationsFor, type NotificationItem } from '@/data/studentNotifications';
import { OVERVIEW, type OverviewContentData, type StudentAction } from '@/data/studentOverview';
import { timelineFor, type TimelineEvent } from '@/data/studentTimeline';
import { stepDocuments, vaultFor, type VaultDocument } from '@/data/studentVault';
import type { StudentRecord } from '@/lib/live/student';
import type { SearchResponse } from '@/lib/api/schema';
import type { StudentToast } from '@/components/dashboard/student/shared/StudentUI';

export type StudentSection = 'dashboard' | 'clearances' | 'timeline' | 'vault' | 'notifications' | 'settings';

export type StudentDialog =
  | { type: 'upload'; clearanceId?: string; stepId?: string; source?: 'new' | 'vault'; file?: File }
  | { type: 'message'; clearanceId: string; stepId?: string }
  | { type: 'preview'; document: VaultDocument; sample?: boolean }
  | { type: 'details' | 'replace' | 'remove'; document: VaultDocument }
  | { type: 'registry' | 'extension' | 'contact' | 'password' | 'signout' | 'timeout' };

export interface ContactDetails {
  email: string;
  phone: string;
}

interface Submission {
  clearanceId: string;
  stepId: string;
  fileName: string;
  type: string;
  size: string;
}

/** What changes something on the server. Only there when the portal shows a real account. */
export interface LiveActions {
  record: StudentRecord | null;
  quotaBytes: number;
  /** Stores a file and, with a step, hands it in for that step. */
  send: (file: File, stepId: string | undefined, signal: AbortSignal) => Promise<void>;
  attach: (documentId: string, stepId: string, signal: AbortSignal) => Promise<void>;
  replace: (document: VaultDocument, file: File) => Promise<void>;
  rename: (id: string, title: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  search: (term: string, signal: AbortSignal) => Promise<SearchResponse>;
}

export interface StudentPortal {
  institution: Institution;
  user: User;
  /** True inside the landing page, where nothing may touch a real session. */
  preview: boolean;
  /** Null while the portal shows sample data. */
  live: LiveActions | null;
  state: StudentState;
  overview: OverviewContentData | null;
  clearances: ClearanceItem[];
  documents: VaultDocument[];
  notifications: NotificationItem[];
  events: TimelineEvent[];
  contact: ContactDetails;
  unreadCount: number;

  section: StudentSection;
  clearance: ClearanceItem | null;
  step: ClearanceStep | null;
  showCertificate: boolean;
  goTo: (section: StudentSection) => void;
  openClearance: (clearanceId: string, stepId?: string) => void;
  openCertificate: (clearanceId: string) => void;

  dialog: StudentDialog | null;
  openDialog: (dialog: StudentDialog) => void;
  closeDialog: () => void;
  /** Takes the document's id or its file name. */
  openDocument: (key: string) => void;
  run: (action: StudentAction) => void;

  toast: StudentToast | null;
  showToast: (toast: Omit<StudentToast, 'id'>) => void;
  dismissToast: () => void;

  submitStep: (submission: Submission) => void;
  addDocument: (document: VaultDocument) => void;
  renameDocument: (id: string, title: string) => void;
  removeDocument: (id: string) => void;
  readNotification: (id: string) => void;
  readAllNotifications: () => void;
  saveContact: (contact: ContactDetails) => void;
}

export const PortalContext = createContext<StudentPortal | null>(null);

export function useStudentPortal(): StudentPortal {
  const portal = useContext(PortalContext);
  if (!portal) throw new Error('useStudentPortal needs a StudentPortalProvider above it.');
  return portal;
}

const shortDay = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const clock = (date: Date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const DAY = { day: 'numeric', month: 'short', year: 'numeric' } as const;

export const timeStamp = (date = new Date()) => `${date.toLocaleDateString('en-GB', DAY)}, ${clock(date)}`;

/** Puts a sent file on its step and moves the clearance to "In review" once nothing is left to send. */
function withSubmission(clearances: ClearanceItem[], sent: Submission, now: Date): ClearanceItem[] {
  return clearances.map((clearance) => {
    if (clearance.id !== sent.clearanceId) return clearance;
    const steps = clearance.steps.map((step) =>
      step.id === sent.stepId
        ? {
            ...step,
            status: 'in_review' as const,
            fileName: sent.fileName,
            fileMeta: `${sent.type} · ${sent.size}`,
            uploadedOn: `${shortDay(now)}, ${clock(now)}`,
            returned: undefined,
          }
        : step
    );
    const left = steps.filter((step) => step.status === 'pending' || step.status === 'returned').length;
    const filled = steps.length - left;
    if (left > 0) return { ...clearance, steps, progressNote: `${filled} of ${steps.length} uploaded` };
    const noun = clearance.id === 'bursary' ? 'receipts' : 'documents';
    return {
      ...clearance,
      steps,
      status: 'in_review' as const,
      progressNote: `${filled} ${noun} uploaded`,
      progressTone: 'grey' as const,
      progress: 0.5,
      notice: {
        tone: 'green' as const,
        lead: `${noun[0].toUpperCase()}${noun.slice(1)} received.`,
        body:
          clearance.id === 'bursary'
            ? 'The Bursary is reviewing them. This usually takes one working day.'
            : `The ${clearance.officer} is reviewing them. This usually takes ${clearance.reviewTime.toLowerCase()}.`,
      },
    };
  });
}

/** The dashboard greeting after something was sent in this visit. */
function overviewAfter(sent: Submission[], clearances: ClearanceItem[], base: OverviewContentData): OverviewContentData {
  const last = sent[sent.length - 1];
  const clearance = clearances.find((item) => item.id === last.clearanceId);
  if (!clearance) return base;
  const next = clearance.steps.find((step) => step.status === 'pending' || step.status === 'returned');
  const activity = [
    ...sent.map((item) => ({ title: `${item.fileName} uploaded`, meta: `${clearances.find((c) => c.id === item.clearanceId)?.title} · ${shortDay(new Date())}` })).reverse(),
    ...base.activity,
  ].slice(0, 4);
  const files = [...sent.map((item) => ({ name: item.fileName, meta: `${item.type} · ${item.size}` })).reverse(), ...base.files.filter((file) => !file.badge)].slice(0, 3);
  if (next) {
    return {
      ...base,
      banner: undefined,
      body: `We received ${last.fileName}. ${next.name.replace('Upload', 'Upload your')} to finish your ${clearance.title}.`,
      primary: { label: `Continue: ${next.name}`, action: { type: 'upload', clearanceId: clearance.id, stepId: next.id } },
      activity,
      files,
    };
  }
  const time = clearance.id === 'bursary' ? 'one working day' : clearance.reviewTime.toLowerCase();
  return {
    ...base,
    banner: undefined,
    title: 'Almost there, {name}',
    body: `We received your documents. The ${clearance.id === 'bursary' ? 'Bursary' : clearance.officer} is reviewing them now. This usually takes ${time}.`,
    primary: { label: 'View document', icon: 'eye', action: { type: 'document', fileName: last.fileName } },
    secondary: { label: 'See timeline', action: { type: 'section', section: 'timeline' } },
    activity,
    files,
  };
}

interface ProviderProps {
  institution: Institution;
  user: User;
  initialState?: StudentState;
  initialDialog?: StudentDialog | null;
  /** Told about every move and message, for the preview on the landing page. */
  onAnnounce?: (message: string) => void;
  children: React.ReactNode;
}

export function StudentPortalProvider({ institution, user, initialState = 'welcome', initialDialog = null, onAnnounce, children }: ProviderProps) {
  const [state, setState] = useState(initialState);
  const [clearances, setClearances] = useState(() => clearancesFor(initialState));
  const [documents, setDocuments] = useState(() => vaultFor(initialState, clearancesFor(initialState)));
  const [notifications, setNotifications] = useState(() => notificationsFor(initialState));
  const [events, setEvents] = useState(() => timelineFor(initialState));
  const [sent, setSent] = useState<Submission[]>([]);
  const [contact, setContact] = useState<ContactDetails>({ email: user.email, phone: '+234 803 555 0142' });

  const [section, setSection] = useState<StudentSection>('dashboard');
  const [open, setOpen] = useState<{ clearanceId: string; stepId?: string; certificate?: boolean } | null>(null);
  const [dialog, setDialog] = useState<StudentDialog | null>(initialDialog);
  const [toast, setToast] = useState<StudentToast | null>(null);
  const toastId = useRef(0);

  const showToast = useCallback((next: Omit<StudentToast, 'id'>) => {
    toastId.current += 1;
    setToast({ ...next, id: toastId.current });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  const portal = useMemo<StudentPortal>(() => {
    const load = (next: StudentState) => {
      const items = clearancesFor(next);
      setState(next);
      setClearances(items);
      setDocuments(vaultFor(next, items));
      setNotifications(notificationsFor(next));
      setEvents(timelineFor(next));
      setSent([]);
    };
    const goTo = (next: StudentSection) => {
      setOpen(null);
      setSection(next);
      onAnnounce?.(`Switched tab to ${next}`);
    };
    const openClearance = (clearanceId: string, stepId?: string) => {
      setSection('clearances');
      setOpen({ clearanceId, stepId });
      onAnnounce?.(`Viewing ${clearanceId.replace('-', ' ')} clearance`);
    };
    const openDocument = (fileName: string) => {
      const match = (item: VaultDocument) => item.fileName === fileName;
      const document = documents.find(match) ?? stepDocuments(clearances).find(match);
      if (document) setDialog({ type: 'preview', document });
    };
    const refresh = () => {
      const after = state === 'offline' && navigator.onLine ? 'welcome' : state;
      setState('loading');
      setTimeout(() => load(after), 900);
    };
    const run = (action: StudentAction) => {
      switch (action.type) {
        case 'section':
          return goTo(action.section);
        case 'how':
          return openClearance(clearances[0].id, clearances[0].steps[0].id);
        case 'prepare':
          return document.getElementById('documents-to-prepare')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        case 'clearance':
          return openClearance(action.clearanceId, action.stepId);
        case 'document':
          return openDocument(action.fileName);
        case 'refresh':
          return refresh();
        case 'registry':
        case 'extension':
          return setDialog({ type: action.type });
        default:
          return setDialog(action);
      }
    };

    const clearance = clearances.find((item) => item.id === open?.clearanceId) ?? null;
    const base = state === 'loading' ? null : OVERVIEW[state];
    return {
      institution,
      user,
      preview: !!onAnnounce,
      live: null,
      state,
      overview: base && sent.length > 0 ? overviewAfter(sent, clearances, base) : base,
      clearances,
      documents,
      notifications,
      events,
      contact,
      unreadCount: notifications.filter((item) => item.isUnread).length,
      section,
      clearance,
      step: clearance?.steps.find((item) => item.id === open?.stepId) ?? null,
      showCertificate: !!open?.certificate,
      goTo,
      openClearance,
      openCertificate: (clearanceId) => {
        setSection('clearances');
        setOpen({ clearanceId, certificate: true });
      },
      dialog,
      openDialog: setDialog,
      closeDialog,
      openDocument,
      run,
      toast,
      showToast,
      dismissToast,
      submitStep: (submission) => {
        const now = new Date();
        const target = clearances.find((item) => item.id === submission.clearanceId);
        const step = target?.steps.find((item) => item.id === submission.stepId);
        if (!target || !step || step.status === 'closed') return;
        setClearances((current) => withSubmission(current, submission, now));
        setSent((current) => [...current, submission]);
        setEvents((current) => [
          {
            id: `sent-${now.getTime()}`,
            dateGroup: `TODAY · ${now.toLocaleDateString('en-GB', DAY).toUpperCase()}`,
            time: clock(now),
            title: `${step.shortTitle} uploaded`,
            description: `You submitted ${submission.fileName} for review.`,
            meta: 'Submitted by you',
            attachedDocName: submission.fileName,
            category: 'uploads',
          },
          // Earlier days are no longer "today".
          ...current.map((item) => (item.id.startsWith('sent-') ? item : { ...item, dateGroup: item.dateGroup.replace('TODAY · ', '') })),
        ]);
      },
      addDocument: (document) => setDocuments((current) => [document, ...current.filter((item) => item.id !== document.id)]),
      renameDocument: (id, title) => setDocuments((current) => current.map((item) => (item.id === id ? { ...item, title } : item))),
      removeDocument: (id) => setDocuments((current) => current.filter((item) => item.id !== id)),
      readNotification: (id) => setNotifications((current) => current.map((item) => (item.id === id ? { ...item, isUnread: false } : item))),
      readAllNotifications: () => setNotifications((current) => current.map((item) => ({ ...item, isUnread: false }))),
      saveContact: setContact,
    };
  }, [institution, user, state, clearances, documents, notifications, events, contact, sent, section, open, dialog, toast, onAnnounce, showToast, dismissToast, closeDialog]);

  return <PortalContext.Provider value={portal}>{children}</PortalContext.Provider>;
}
