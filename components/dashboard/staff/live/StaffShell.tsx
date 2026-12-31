'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import ContactRegistryModal from '@/components/dashboard/student/ContactRegistryModal';
import { LogOutDialog } from '@/components/dashboard/staff/officer/OfficerDialogs';
import { OverviewError, OverviewSkeleton } from '@/components/dashboard/staff/officer/OverviewContent';
import type { SettingsTab } from '@/components/dashboard/staff/officer/StaffSettingsContent';
import StaffHeaderBar from '@/components/dashboard/staff/shared/StaffHeaderBar';
import StaffSidebar, { type StaffSection } from '@/components/dashboard/staff/shared/StaffSidebar';
import { Toast, type ToastMessage } from '@/components/dashboard/staff/shared/StaffUI';
import type { NotificationUnreadCountResponse } from '@/lib/api/schema';
import { authPath } from '@/lib/authPaths';
import { api, reasonOf } from '@/lib/live/api';
import { readBell, readProfile, savePhone, searchStudents, type StaffNotification } from '@/lib/live/staff';
import { markAllRead, markRead } from '@/lib/live/student';
import { useResource, type Resource } from '@/lib/live/useResource';
import type { Institution, StaffProfile } from '@/types';

const BELL_EVERY_MS = 60_000;
const SECTIONS: StaffSection[] = ['dashboard', 'queue', 'processes', 'students', 'activity', 'settings', 'builder', 'units', 'audit'];
const TABS: SettingsTab[] = ['profile', 'security', 'notifications'];

export type Go = (view: StaffSection, extra?: Record<string, string | undefined>) => void;

/** What every live staff screen shares. */
export interface Workspace {
  admin: boolean;
  institution: Institution;
  profile: StaffProfile;
  /** The account itself has been read, not only the name from sign-in. */
  ready: boolean;
  section: StaffSection;
  itemId: string | null;
  stepId: string | null;
  tab: SettingsTab;
  query: string;
  params: URLSearchParams;
  go: Go;
  notify: (title: string, body: string) => void;
  /** Says why something was not saved. */
  failed: (title: string) => (error: unknown) => void;
  setPhone: (phone: string) => Promise<void>;
  contactRegistry: () => void;
  shell: Omit<ShellProps, 'queueCount' | 'activityName' | 'onOpenActivity' | 'onOpenNotification' | 'children' | 'dialogs' | 'workspace'>;
}

interface ShellProps {
  workspace: Workspace;
  queueCount: number;
  activityName?: string;
  onOpenActivity: () => void;
  onOpenNotification: (item: StaffNotification) => void;
  children: React.ReactNode;
  dialogs?: React.ReactNode;
  account: Resource<StaffProfile>;
  bell: Resource<StaffNotification[]>;
  toast: ToastMessage | null;
  onToastDone: () => void;
  contactOpen: boolean;
  onContactClose: () => void;
}

export function useStaffWorkspace(institution: Institution, initial: StaffProfile, admin: boolean): Workspace {
  const search = useSearchParams();
  const account = useResource('account', (signal) => readProfile(admin ? 'admin' : 'officer', signal));
  const bell = useResource('bell', readBell);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const toastId = useRef(0);

  /* The current screen lives in the URL, so refresh, back and shared links all work. */
  const params = useMemo(() => new URLSearchParams(search.toString()), [search]);
  const requested = params.get('view') as StaffSection | null;
  const tab = params.get('tab') as SettingsTab | null;

  const go = useCallback<Go>((view, extra = {}) => {
    const next = new URLSearchParams();
    if (view !== 'dashboard') next.set('view', view);
    Object.entries(extra).forEach(([key, value]) => value && next.set(key, value));
    const text = next.toString();
    window.history.pushState(null, '', text ? `?${text}` : window.location.pathname);
  }, []);

  const say = useCallback((tone: ToastMessage['tone'], title: string, body: string) => {
    toastId.current += 1;
    setToast({ id: toastId.current, tone, title, body });
  }, []);
  const notify = useCallback((title: string, body: string) => say('success', title, body), [say]);
  const failed = useCallback((title: string) => (error: unknown) => say('error', title, reasonOf(error)), [say]);

  return {
    admin,
    institution,
    profile: account.data ?? initial,
    ready: account.data !== null,
    section: requested && SECTIONS.includes(requested) ? requested : 'dashboard',
    itemId: params.get('id'),
    stepId: params.get('step'),
    tab: tab && TABS.includes(tab) ? tab : 'profile',
    query: params.get('q') ?? '',
    params,
    go,
    notify,
    failed,
    setPhone: async (phone) => {
      await savePhone(phone);
      account.reload();
    },
    contactRegistry: () => setContactOpen(true),
    shell: { account, bell, toast, onToastDone: () => setToast(null), contactOpen, onContactClose: () => setContactOpen(false) },
  };
}

/** The frame around every live staff screen: sidebar, header, bell, search and log out. */
export default function StaffShell({ workspace, queueCount, activityName, onOpenActivity, onOpenNotification, children, dialogs, account, bell, toast, onToastDone, contactOpen, onContactClose }: ShellProps) {
  const { admin, institution, profile, section, itemId, stepId, query, go, failed, contactRegistry } = workspace;
  const router = useRouter();
  const scroller = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [logOutOpen, setLogOutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [section, itemId, stepId, query]);

  // Below the desktop width the sidebar starts as a narrow rail.
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 1023px)');
    const sync = () => setCollapsed(narrow.matches);
    sync();
    narrow.addEventListener('change', sync);
    return () => narrow.removeEventListener('change', sync);
  }, []);

  const notifications = bell.data ?? [];
  const unread = notifications.filter((item) => item.unread).length;
  const reloadBell = bell.reload;
  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const count = await api.get<NotificationUnreadCountResponse>('/notifications/unread-count/').catch(() => null);
      if (count && count.unread_count !== unread) reloadBell();
    }, BELL_EVERY_MS);
    return () => clearInterval(timer);
  }, [unread, reloadBell]);

  const logOut = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push(`${authPath(institution.code, 'student', 'signed-out')}?as=staff`);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full select-text overflow-hidden bg-[#F7FBF8] font-sans text-[#13241A]">
        <StaffSidebar
          profile={profile}
          admin={admin}
          activeSection={section}
          queueCount={queueCount}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((current) => !current)}
          onNavigate={(next) => go(next)}
          onContactRegistry={contactRegistry}
          onLogOut={() => setLogOutOpen(true)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <StaffHeaderBar
            institution={institution}
            notifications={notifications}
            searchStudents={searchStudents}
            activityName={activityName}
            onMarkAllRead={() => {
              markAllRead().then(reloadBell).catch(failed('Notifications were not updated'));
            }}
            onOpenActivity={onOpenActivity}
            onOpenNotification={(id) => {
              const item = notifications.find((other) => other.id === id);
              if (!item) return;
              if (item.unread) markRead(id).then(reloadBell).catch(() => undefined);
              onOpenNotification(item);
            }}
            onOpenStudent={(id) => go('students', { id })}
            onSeeAllResults={(term) => go('students', { q: term })}
            onHelp={contactRegistry}
          />
          <main ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            {workspace.ready ? children : account.error ? <OverviewError title="We couldn’t load your account" reassurance="Nothing has been lost." onRetry={account.reload} /> : <OverviewSkeleton />}
          </main>
        </div>

        {dialogs}
        <LogOutDialog open={logOutOpen} busy={loggingOut} onClose={() => setLogOutOpen(false)} onConfirm={logOut} />
        <ContactRegistryModal live isOpen={contactOpen} onClose={onContactClose} />
        <Toast toast={toast} onDone={onToastDone} />
      </div>
    </MotionConfig>
  );
}

/** Shows a section once its data is here, or offers to read it again. */
export function Loaded<T>({ resource, what, children }: { resource: Resource<T>; what: string; children: (data: T) => React.ReactNode }) {
  if (resource.data !== null) return <>{children(resource.data)}</>;
  if (resource.error) return <OverviewError title={`We couldn’t load ${what}`} reassurance={reasonOf(resource.error, 'Nothing has been lost.')} onRetry={resource.reload} />;
  return <OverviewSkeleton />;
}
