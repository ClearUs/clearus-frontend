'use client';

import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import HeaderBar from '@/components/dashboard/student/HeaderBar';
import SessionTimeout from '@/components/dashboard/student/SessionTimeoutModal';
import StudentSidebar from '@/components/dashboard/student/Sidebar';
import { LiveStudentPortalProvider } from '@/components/dashboard/student/shared/LiveStudentPortal';
import { StudentDialogs, StudentScreen } from '@/components/dashboard/student/shared/StudentScreens';
import { StudentPortalProvider, useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import type { StudentState } from '@/data/studentClearances';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import type { Institution, User } from '@/types';

const NARROW = '(max-width: 1023px)';

function Workspace() {
  const { user, section, unreadCount, goTo, openDialog } = useStudentPortal();
  // null until the screen width is known
  const [collapsed, setCollapsed] = useState<boolean | null>(null);

  // Below 1024px the sidebar rests as a slim bar and opens over the page.
  useEffect(() => {
    const narrow = window.matchMedia(NARROW);
    const sync = () => setCollapsed(narrow.matches);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && narrow.matches) setCollapsed(true);
    };
    sync();
    narrow.addEventListener('change', sync);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      narrow.removeEventListener('change', sync);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const closeOverPage = () => {
    if (window.matchMedia(NARROW).matches) setCollapsed(true);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F7FBF8]">
      {collapsed === false && <button type="button" aria-label="Close sidebar" onClick={() => setCollapsed(true)} className="fixed inset-0 z-30 cursor-default bg-black/40 lg:hidden" />}
      <StudentSidebar
        user={user}
        activeSection={section}
        onNavigate={(next) => {
          goTo(next);
          closeOverPage();
        }}
        onContactRegistry={() => {
          openDialog({ type: 'registry' });
          closeOverPage();
        }}
        onLogOut={() => openDialog({ type: 'signout' })}
        collapsed={collapsed ?? false}
        onToggleCollapse={() => setCollapsed((current) => !current)}
        unreadCount={unreadCount}
        className={`h-dvh max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 ${collapsed === null ? 'max-lg:invisible' : ''}`}
      />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden max-lg:pl-18">
        <HeaderBar />
        <StudentScreen />
      </div>
      <StudentDialogs />
      <SessionTimeout />
    </div>
  );
}

interface StudentWorkspaceProps {
  institution: Institution;
  user: User;
  /** Demo mode can open the portal in any of the designed situations. */
  initialState?: StudentState;
  sessionEnding?: boolean;
  /** The clearance an email link asks for. */
  linked?: { clearanceId: string; stepId?: string };
}

export default function StudentWorkspaceCoordinator({ institution, user, initialState, sessionEnding, linked }: StudentWorkspaceProps) {
  return (
    <MotionConfig reducedMotion="user">
      {TEMPORARY_PRESENTATION_DEMO_MODE ? (
        <StudentPortalProvider institution={institution} user={user} initialState={initialState} initialDialog={sessionEnding ? { type: 'timeout' } : null}>
          <Workspace />
        </StudentPortalProvider>
      ) : (
        <LiveStudentPortalProvider institution={institution} user={user} linked={linked}>
          <Workspace />
        </LiveStudentPortalProvider>
      )}
    </MotionConfig>
  );
}
