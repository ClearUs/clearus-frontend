'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PortalContext, type StudentDialog, type StudentPortal, type StudentSection } from '@/components/dashboard/student/shared/StudentPortal';
import type { StudentToast } from '@/components/dashboard/student/shared/StudentUI';
import type { StudentAction } from '@/data/studentOverview';
import type { VaultDocument } from '@/data/studentVault';
import type { NotificationUnreadCountResponse } from '@/lib/api/schema';
import { api, reasonOf } from '@/lib/live/api';
import { deleteFile, loadStudent, markAllRead, markRead, overviewWhenOffline, provideStep, renameFile, searchAll, startClearance, storeFile, type StudentData } from '@/lib/live/student';
import type { Institution, User } from '@/types';

const BELL_EVERY_MS = 60_000;

interface LiveStudentPortalProviderProps {
  institution: Institution;
  user: User;
  /** The clearance an email link asks for. */
  linked?: { clearanceId: string; stepId?: string };
  children: React.ReactNode;
}

/** The student portal on the school's own data. */
export function LiveStudentPortalProvider({ institution, user, linked, children }: LiveStudentPortalProviderProps) {
  const [data, setData] = useState<StudentData | null>(null);
  const [failed, setFailed] = useState(false);
  const [section, setSection] = useState<StudentSection>(linked ? 'clearances' : 'dashboard');
  const [open, setOpen] = useState<{ clearanceId: string; stepId?: string } | null>(linked ?? null);
  const [dialog, setDialog] = useState<StudentDialog | null>(null);
  const [toast, setToast] = useState<StudentToast | null>(null);
  const toastId = useRef(0);
  const latest = useRef(0);
  const starting = useRef(new Set<string>());

  const showToast = useCallback((next: Omit<StudentToast, 'id'>) => {
    toastId.current += 1;
    setToast({ ...next, id: toastId.current });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  /** Reads everything again. Only the newest answer is kept. */
  const reload = useCallback(async () => {
    latest.current += 1;
    const mine = latest.current;
    try {
      const next = await loadStudent();
      if (latest.current !== mine) return;
      setData(next);
      setFailed(false);
    } catch {
      // What is already on the page stays there.
      if (latest.current === mine) setFailed(true);
    }
  }, []);

  useEffect(() => {
    // Reading the account is what this page waits for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  // Something new on the bell means a clearance has moved, so the page reads it all again.
  const unread = data?.notifications.filter((item) => item.isUnread).length;
  useEffect(() => {
    if (unread === undefined) return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const bell = await api.get<NotificationUnreadCountResponse>('/notifications/unread-count/').catch(() => null);
      if (bell && bell.unread_count > unread) reload();
    }, BELL_EVERY_MS);
    return () => clearInterval(timer);
  }, [unread, reload]);

  const portal = useMemo<StudentPortal>(() => {
    const state = data?.state ?? (failed ? 'offline' : 'loading');
    const clearances = data?.clearances ?? [];
    const documents = data?.documents ?? [];
    const notifications = data?.notifications ?? [];
    const record = data?.record ?? null;
    const failure = (title: string) => (error: unknown) => showToast({ tone: 'error', title, body: reasonOf(error) });

    const goTo = (next: StudentSection) => {
      setOpen(null);
      setSection(next);
    };
    const openClearance = (clearanceId: string, stepId?: string) => {
      setSection('clearances');
      setOpen({ clearanceId, stepId });
      const clearance = clearances.find((item) => item.id === clearanceId);
      // Its steps exist once the student begins it, so opening it begins it.
      if (!clearance?.startable || !record || starting.current.has(clearance.id)) return;
      starting.current.add(clearance.id);
      startClearance(record.id, clearance.id)
        .then(reload)
        .catch(failure('This clearance could not be started'))
        .finally(() => starting.current.delete(clearance.id));
    };
    const openDocument = (key: string) => {
      const document = documents.find((item) => item.id === key) ?? documents.find((item) => item.fileName === key);
      if (document) setDialog({ type: 'preview', document });
      else showToast({ tone: 'info', title: 'This file is no longer in your vault', body: 'The officer still has the copy you handed in.' });
    };
    const refresh = () => {
      setFailed(false);
      setData(null);
      reload();
    };
    const run = (action: StudentAction) => {
      switch (action.type) {
        case 'section':
          return goTo(action.section);
        case 'how': {
          const first = clearances.find((item) => item.startable) ?? clearances[0];
          return first && openClearance(first.id, first.steps[0]?.id);
        }
        case 'clearance':
          return openClearance(action.clearanceId, action.stepId);
        case 'document':
          return openDocument(action.fileName);
        case 'refresh':
          return refresh();
        case 'prepare':
          return goTo('clearances');
        case 'registry':
        case 'extension':
          return setDialog({ type: 'registry' });
        default:
          return openDialog(action);
      }
    };
    const readHere = (matches: (id: string) => boolean) =>
      setData((current) => current && { ...current, notifications: current.notifications.map((item) => (matches(item.id) ? { ...item, isUnread: false } : item)) });

    const openDialog = (next: StudentDialog) => {
      const step = next.type === 'upload' && next.stepId ? clearances.flatMap((item) => item.steps).find((item) => item.id === next.stepId) : undefined;
      if (!step?.signOff) return setDialog(next);
      // Nothing to upload: a step sent back is handed in again as it is.
      provideStep(step.id)
        .then(reload)
        .then(() => showToast({ tone: 'success', title: 'Sent to the officer', body: `${step.name} is waiting to be signed.` }))
        .catch(failure('This step was not sent'));
    };
    // Emails link to a clearance by the id of the student's own copy of it.
    const clearance = clearances.find((item) => item.id === open?.clearanceId || (open && item.sessionId === open.clearanceId)) ?? null;
    return {
      institution,
      user: record ? { ...user, name: record.name || user.name, email: record.email || user.email, matricNo: record.matricNo, department: record.department, photo: record.photo } : { ...user, photo: null },
      preview: false,
      live: {
        record,
        quotaBytes: data?.storage.quotaBytes ?? 0,
        send: async (file, stepId, signal) => {
          const asset = await storeFile(file, signal);
          if (stepId) await provideStep(stepId, asset, signal);
          await reload();
        },
        attach: async (documentId, stepId, signal) => {
          await provideStep(stepId, documentId, signal);
          await reload();
        },
        replace: async (old: VaultDocument, file) => {
          const step = clearances.flatMap((item) => item.steps).find((item) => item.documentId === old.id && item.status !== 'closed');
          const asset = await storeFile(file);
          if (step) await provideStep(step.id, asset);
          // The new file is in place by now, so a copy that has to stay is no failure.
          await deleteFile(old.id).catch(() => undefined);
          await reload();
        },
        rename: async (id, title) => {
          await renameFile(id, title);
          await reload();
        },
        remove: async (id) => {
          await deleteFile(id);
          await reload();
        },
        search: searchAll,
      },
      state,
      overview: data?.overview ?? (failed ? overviewWhenOffline() : null),
      clearances,
      documents,
      notifications,
      events: data?.events ?? [],
      contact: { email: record?.email ?? user.email, phone: record?.phone ?? '' },
      unreadCount: notifications.filter((item) => item.isUnread).length,
      section,
      clearance,
      step: clearance?.steps.find((item) => item.id === open?.stepId) ?? null,
      // The API issues no certificates yet.
      showCertificate: false,
      goTo,
      openClearance,
      openCertificate: (id) => openClearance(id),
      dialog,
      openDialog,
      closeDialog,
      openDocument,
      run,
      toast,
      showToast,
      dismissToast,
      // These four only move sample data; `live` does the real work.
      submitStep: () => undefined,
      addDocument: () => undefined,
      renameDocument: () => undefined,
      removeDocument: () => undefined,
      readNotification: (id) => {
        if (!notifications.find((item) => item.id === id)?.isUnread) return;
        readHere((item) => item === id);
        markRead(id).catch(() => undefined);
      },
      readAllNotifications: () => {
        markAllRead()
          .then(() => readHere(() => true))
          .catch(failure('Notifications were not updated'));
      },
      saveContact: () => reload(),
    };
  }, [institution, user, data, failed, section, open, dialog, toast, reload, showToast, dismissToast, closeDialog]);

  return <PortalContext.Provider value={portal}>{children}</PortalContext.Provider>;
}
