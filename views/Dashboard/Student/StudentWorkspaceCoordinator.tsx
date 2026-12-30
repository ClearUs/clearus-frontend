'use client';

import React, { useEffect, useState } from 'react';
import type { Institution, User } from '@/types';
import StudentSidebar from '@/components/dashboard/student/Sidebar';
import HeaderBar from '@/components/dashboard/student/HeaderBar';
import OverviewContent from '@/components/dashboard/student/OverviewContent';
import MyClearancesContent from '@/components/dashboard/student/MyClearancesContent';
import ClearanceDetailContent from '@/components/dashboard/student/ClearanceDetailContent';
import ClearanceStepDetailContent from '@/components/dashboard/student/ClearanceStepDetailContent';
import DocumentVaultContent from '@/components/dashboard/student/DocumentVaultContent';
import TimelineContent from '@/components/dashboard/student/TimelineContent';
import NotificationsContent from '@/components/dashboard/student/NotificationsContent';
import ProfileSettingsContent from '@/components/dashboard/student/ProfileSettingsContent';
import UploadDocumentModal, {
  type UploadContext,
} from '@/components/dashboard/student/UploadDocumentModal';

interface StudentWorkspaceProps {
  institution: Institution;
  user: User;
}

const NARROW = '(max-width: 1023px)';

export default function StudentWorkspaceCoordinator({ institution, user }: StudentWorkspaceProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  // null until the screen width is known
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean | null>(null);
  const [selectedClearanceId, setSelectedClearanceId] = useState<string | null>(null);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [uploadModalContext, setUploadModalContext] = useState<UploadContext | null>(null);
  const [unreadCount, setUnreadCount] = useState(2);

  // Below 1024px the sidebar rests as a slim bar and opens over the page.
  useEffect(() => {
    const narrow = window.matchMedia(NARROW);
    const sync = () => setSidebarCollapsed(narrow.matches);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && narrow.matches) setSidebarCollapsed(true);
    };
    sync();
    narrow.addEventListener('change', sync);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      narrow.removeEventListener('change', sync);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const handleSelectClearance = (clearanceId: string, stepId?: string) => {
    setSelectedClearanceId(clearanceId);
    setSelectedStepId(stepId || null);
    setActiveSection('clearances');
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'clearances':
        if (selectedClearanceId && selectedStepId) {
          return (
            <ClearanceStepDetailContent
              user={user}
              clearanceId={selectedClearanceId}
              stepId={selectedStepId}
              onBackToClearance={() => setSelectedStepId(null)}
              onBackToAllClearances={() => {
                setSelectedStepId(null);
                setSelectedClearanceId(null);
              }}
              onSelectStep={(stepId) => setSelectedStepId(stepId)}
              onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            />
          );
        }
        if (selectedClearanceId) {
          return (
            <ClearanceDetailContent
              user={user}
              clearanceId={selectedClearanceId}
              onBack={() => {
                setSelectedStepId(null);
                setSelectedClearanceId(null);
              }}
              onSelectStep={(stepId) => setSelectedStepId(stepId)}
              onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            />
          );
        }
        return (
          <MyClearancesContent
            user={user}
            selectedClearanceId={selectedClearanceId}
            onSelectClearance={handleSelectClearance}
            onNavigate={setActiveSection}
          />
        );
      case 'notifications':
        return (
          <NotificationsContent
            user={user}
            onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            onNavigate={setActiveSection}
            onUnreadCountChange={setUnreadCount}
          />
        );
      case 'timeline':
        return (
          <TimelineContent
            user={user}
            onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            onNavigate={setActiveSection}
          />
        );
      case 'vault':
        return (
          <DocumentVaultContent
            user={user}
            onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            onNavigate={setActiveSection}
          />
        );
      case 'settings':
        return (
          <ProfileSettingsContent
            user={user}
            institution={institution}
            onNavigate={setActiveSection}
          />
        );
      case 'dashboard':
      default:
        return (
          <OverviewContent
            user={user}
            onNavigate={setActiveSection}
            onOpenUploadModal={(ctx) => setUploadModalContext(ctx)}
            onSelectClearance={handleSelectClearance}
          />
        );
    }
  };

  return (
    <div className="student-portal flex h-screen max-lg:h-dvh w-full bg-white overflow-hidden">
      <StudentSidebar
        user={user}
        activeSection={activeSection}
        onNavigate={(section) => {
          setSelectedClearanceId(null);
          setSelectedStepId(null);
          setActiveSection(section);
          if (window.matchMedia(NARROW).matches) setSidebarCollapsed(true);
        }}
        collapsed={sidebarCollapsed ?? false}
        className={`h-screen max-lg:h-dvh max-lg:overflow-y-auto max-lg:overflow-x-hidden max-lg:[&>nav]:flex-[1_0_auto] max-lg:[&>nav]:pb-4 ${sidebarCollapsed ? '' : 'max-lg:fixed max-lg:left-0 max-lg:top-0 max-lg:z-40 max-lg:shadow-2xl'} ${sidebarCollapsed === null ? 'max-lg:hidden' : ''}`}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        unreadCount={unreadCount}
      />
      {sidebarCollapsed === false && (
        <div aria-hidden="true" onClick={() => setSidebarCollapsed(true)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />
      )}
      <div className={`flex-1 flex flex-col min-w-0 ${sidebarCollapsed ? '' : 'max-lg:pl-18'}`}>
        <HeaderBar
          institution={institution}
          onNavigate={(section) => {
            setSelectedClearanceId(null);
            setSelectedStepId(null);
            setActiveSection(section);
          }}
          unreadCount={unreadCount}
        />
        {renderContent()}
      </div>

      {/* Shared Upload Modal */}
      <UploadDocumentModal
        isOpen={!!uploadModalContext}
        context={uploadModalContext}
        onClose={() => setUploadModalContext(null)}
        onUploadSuccess={(docName) => {
          console.log(`Document uploaded successfully: ${docName}`);
        }}
      />
    </div>
  );
}
