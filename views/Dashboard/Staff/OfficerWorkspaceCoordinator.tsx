'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import StaffSidebar, { type StaffSection } from '@/components/dashboard/staff/shared/StaffSidebar';
import StaffHeaderBar from '@/components/dashboard/staff/shared/StaffHeaderBar';
import { Toast, type ToastMessage } from '@/components/dashboard/staff/shared/StaffUI';
import OverviewContent, { OverviewError, OverviewSkeleton, type OfficerCounts } from '@/components/dashboard/staff/officer/OverviewContent';
import ClearanceQueueContent from '@/components/dashboard/staff/officer/ClearanceQueueContent';
import ClearanceSessionContent from '@/components/dashboard/staff/officer/ClearanceSessionContent';
import ReviewSubmissionContent from '@/components/dashboard/staff/officer/ReviewSubmissionContent';
import ProcessesContent, { ProcessDetailContent } from '@/components/dashboard/staff/officer/ProcessesContent';
import StudentsContent, { StudentDetailContent, matchStudents } from '@/components/dashboard/staff/officer/StudentsContent';
import ActivityContent from '@/components/dashboard/staff/officer/ActivityContent';
import StaffSettingsContent, { type SettingsTab } from '@/components/dashboard/staff/officer/StaffSettingsContent';
import AccessRestrictedContent from '@/components/dashboard/staff/officer/AccessRestrictedContent';
import { DuplicateDialog, LogOutDialog, ReturnDialog } from '@/components/dashboard/staff/officer/OfficerDialogs';
import ContactRegistryModal from '@/components/dashboard/student/ContactRegistryModal';
import {
  APPROVED_THIS_WEEK_BASELINE,
  APPROVED_TODAY_BASELINE,
  CLEARED_BASELINE,
  NOTIFICATIONS,
  OVERDUE_HOURS,
  PROCESSES,
  RETURNED_THIS_WEEK_BASELINE,
  SESSION_LABEL,
  buildOfficerData,
  clearanceNameOf,
  submissionStatus,
  type ClearanceProcess,
} from '@/data/staffOfficer';
import type { Institution, StaffProfile } from '@/types';
import { authPath } from '@/lib/authPaths';

interface OfficerWorkspaceProps {
  institution: Institution;
  profile: StaffProfile;
  greeting: string;
  preview?: 'loading' | 'error' | 'empty';
}

const SECTIONS: StaffSection[] = ['dashboard', 'queue', 'processes', 'students', 'activity', 'settings', 'builder', 'units', 'audit'];
const TABS: SettingsTab[] = ['profile', 'security', 'notifications'];

export default function OfficerWorkspaceCoordinator({ institution, profile: initialProfile, greeting, preview }: OfficerWorkspaceProps) {
  const router = useRouter();
  const params = useSearchParams();
  const scroller = useRef<HTMLElement>(null);

  const [data, setData] = useState(() => {
    const built = buildOfficerData(institution, initialProfile.clearanceId ?? 'bursary');
    return preview === 'empty' ? { ...built, submissions: built.submissions.filter((item) => submissionStatus(item) !== 'needs_review') } : built;
  });
  const [profile, setProfile] = useState(initialProfile);
  const [processes, setProcesses] = useState(PROCESSES);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [reminded, setReminded] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [loadError, setLoadError] = useState(preview === 'error');
  const [returnOpen, setReturnOpen] = useState(false);
  const [duplicating, setDuplicating] = useState<ClearanceProcess | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [logOutOpen, setLogOutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  /* The current screen lives in the URL, so refresh, back and shared links all work. */
  const requested = params.get('view') as StaffSection | null;
  const section = requested && SECTIONS.includes(requested) ? requested : 'dashboard';
  const itemId = params.get('id');
  const stepId = params.get('step');
  const requestedTab = params.get('tab') as SettingsTab | null;
  const tab = requestedTab && TABS.includes(requestedTab) ? requestedTab : 'profile';
  const query = params.get('q') ?? '';

  const go = useCallback((view: StaffSection, extra: Record<string, string> = {}) => {
    const next = new URLSearchParams();
    const as = new URLSearchParams(window.location.search).get('as');
    if (as) next.set('as', as);
    if (view !== 'dashboard') next.set('view', view);
    Object.entries(extra).forEach(([key, value]) => next.set(key, value));
    const search = next.toString();
    window.history.pushState(null, '', search ? `?${search}` : window.location.pathname);
  }, []);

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

  const studentIndex = useMemo(() => new Map(data.students.map((student) => [student.id, student])), [data.students]);
  const studentById = (id: string) => studentIndex.get(id);

  const waiting = data.submissions.filter((submission) => submissionStatus(submission) === 'needs_review');
  const madeHere = data.decisions.filter((decision) => decision.id.startsWith('new-'));
  const approvedHere = madeHere.filter((decision) => decision.decision === 'approved').length;
  const returned = data.submissions.filter((submission) => submissionStatus(submission) === 'returned').length;
  const clearedHere = data.submissions.filter(
    (submission) => madeHere.some((decision) => decision.studentId === submission.studentId) && submission.steps.every((step) => step.status === 'approved')
  ).length;
  const cleared = CLEARED_BASELINE + clearedHere;

  const counts: OfficerCounts = {
    needsReview: waiting.length,
    overdue: waiting.filter((submission) => submission.waitingHours > OVERDUE_HOURS).length,
    returned,
    approved: data.submissions.length - waiting.length - returned,
    all: data.submissions.length,
    approvedToday: APPROVED_TODAY_BASELINE + approvedHere,
    cleared,
    notSubmitted: data.students.length - cleared - waiting.length - returned,
    total: data.students.length,
  };

  const submission = data.submissions.find((item) => item.id === itemId);
  const step = submission?.steps.find((item) => item.id === stepId && item.status !== 'not_started');
  const student = itemId ? studentById(itemId) : undefined;
  const process = processes.find((item) => item.id === itemId);

  const showToast = (title: string, body: string) => setToast({ id: Date.now(), tone: 'success', title, body });

  const decide = (decision: 'approved' | 'returned', message?: string) => {
    if (!submission || !step || !student) return;
    const now = new Date();
    const time = `${now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    setData((current) => ({
      ...current,
      submissions: current.submissions.map((item) =>
        item.id === submission.id
          ? { ...item, steps: item.steps.map((other) => (other.id === step.id ? { ...other, status: decision, decided: 'today', returnReason: message } : other)) }
          : item
      ),
      decisions: [
        { id: `new-${now.getTime()}`, time, ago: 'Just now', daysAgo: 0, studentId: student.id, studentName: student.name, document: step.document, decision },
        ...current.decisions,
      ],
    }));
    setReturnOpen(false);
    go('queue', { id: submission.id });
  };

  const createCopy = (name: string, withDetails: boolean) => {
    if (!duplicating) return;
    const copy: ClearanceProcess = {
      ...duplicating,
      id: `copy-${Date.now()}`,
      name,
      unit: profile.unit,
      officer: profile.name,
      status: 'draft',
      lastPublished: undefined,
      studentsInProgress: 0,
      steps: withDetails ? duplicating.steps : [],
    };
    setProcesses((current) => [...current, copy]);
    setDuplicating(null);
    showToast('Copy created', `${name} is now a draft in your unit.`);
    go('processes');
  };

  const logOut = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push(`${authPath(institution.code, 'student', 'signed-out')}?as=staff`);
    }
  };

  const renderContent = () => {
    switch (section) {
      case 'queue':
        if (submission && student && step) {
          return (
            <ReviewSubmissionContent
              key={`${submission.id}-${step.id}`}
              profile={profile}
              student={student}
              submission={submission}
              step={step}
              onBack={() => (step.kind === 'signoff' ? go('queue') : go('queue', { id: submission.id }))}
              onApprove={() => decide('approved')}
              onReturn={() => setReturnOpen(true)}
            />
          );
        }
        if (submission && student) {
          return (
            <ClearanceSessionContent
              key={submission.id}
              profile={profile}
              student={student}
              submission={submission}
              onBack={() => go('queue')}
              onViewStudent={() => go('students', { id: student.id })}
              onReview={(id) => go('queue', { id: submission.id, step: id })}
            />
          );
        }
        return <ClearanceQueueContent key="queue" profile={profile} counts={counts} submissions={data.submissions} studentById={studentById} onOpen={(id) => go('queue', { id })} />;
      case 'processes':
        if (process) return <ProcessDetailContent key={process.id} process={process} onBack={() => go('processes')} onDuplicate={() => setDuplicating(process)} />;
        return <ProcessesContent key="processes" profile={profile} processes={processes} onView={(id) => go('processes', { id })} onDuplicate={setDuplicating} />;
      case 'students':
        if (student) {
          return (
            <StudentDetailContent
              key={student.id}
              profile={profile}
              student={student}
              submission={submission}
              reminded={reminded.includes(student.id)}
              onBack={() => go('students')}
              onOpenClearance={() => go('queue', { id: student.id })}
              onReview={(id) => go('queue', { id: student.id, step: id })}
              onRemind={() => setReminded((current) => [...current, student.id])}
            />
          );
        }
        return <StudentsContent key={`students-${query}`} eyebrow={`${profile.unit} · ${SESSION_LABEL}`} subtitle={`Students and their progress in the ${clearanceNameOf(profile)}.`} students={data.students} initialQuery={query} onView={(id) => go('students', { id })} />;
      case 'activity':
        return (
          <ActivityContent
            key="activity"
            profile={profile}
            decisions={data.decisions}
            approvedThisWeek={APPROVED_THIS_WEEK_BASELINE + approvedHere}
            returnedThisWeek={RETURNED_THIS_WEEK_BASELINE + madeHere.length - approvedHere}
            onView={(id) => go('students', { id })}
          />
        );
      case 'settings':
        return (
          <StaffSettingsContent
            key="settings"
            profile={profile}
            tab={tab}
            onTab={(next) => go('settings', next === 'profile' ? {} : { tab: next })}
            onSaved={showToast}
            onSavePhone={(phone) => setProfile((current) => ({ ...current, phone }))}
          />
        );
      case 'builder':
      case 'units':
      case 'audit':
        return <AccessRestrictedContent key={section} area={section} profile={profile} onDashboard={() => go('dashboard')} onContactRegistry={() => setContactOpen(true)} />;
      default:
        if (preview === 'loading') return <OverviewSkeleton />;
        if (loadError) return <OverviewError onRetry={() => setLoadError(false)} />;
        return (
          <OverviewContent
            key="dashboard"
            profile={profile}
            greeting={greeting}
            counts={counts}
            waiting={waiting}
            decisions={data.decisions}
            studentById={studentById}
            onOpenQueue={() => go('queue')}
            onReview={(id, stepToReview) => go('queue', { id, step: stepToReview })}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full select-text overflow-hidden bg-[#F7FBF8] font-sans text-[#13241A]">
        <StaffSidebar
          profile={profile}
          activeSection={section}
          queueCount={counts.needsReview}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((current) => !current)}
          onNavigate={(next) => go(next)}
          onContactRegistry={() => setContactOpen(true)}
          onLogOut={() => setLogOutOpen(true)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <StaffHeaderBar
            institution={institution}
            notifications={notifications}
            searchStudents={(term) => matchStudents(data.students, term)}
            onMarkAllRead={() => setNotifications((current) => current.map((item) => ({ ...item, unread: false })))}
            onOpenActivity={() => go('activity')}
            onOpenStudent={(id) => go('students', { id })}
            onSeeAllResults={(term) => go('students', { q: term })}
            onHelp={() => setContactOpen(true)}
          />
          <main ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            {renderContent()}
          </main>
        </div>

        {student && <ReturnDialog open={returnOpen} student={student} onClose={() => setReturnOpen(false)} onReturn={(message) => decide('returned', message)} />}
        <DuplicateDialog process={duplicating} onClose={() => setDuplicating(null)} onCreate={createCopy} />
        <LogOutDialog open={logOutOpen} busy={loggingOut} onClose={() => setLogOutOpen(false)} onConfirm={logOut} />
        <ContactRegistryModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        <Toast toast={toast} onDone={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
