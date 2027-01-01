'use client';

import React, { useState } from 'react';
import AccessRestrictedContent from '@/components/dashboard/staff/officer/AccessRestrictedContent';
import { ACTIVITY_PAGE_SIZE, ActivityView, THIS_WEEK, exportDecisions } from '@/components/dashboard/staff/officer/ActivityContent';
import { FIRST_FILTERS, QUEUE_PAGE_SIZE, QueueView } from '@/components/dashboard/staff/officer/ClearanceQueueContent';
import { OverviewView } from '@/components/dashboard/staff/officer/OverviewContent';
import ProcessesContent, { ProcessDetailContent } from '@/components/dashboard/staff/officer/ProcessesContent';
import StaffSettingsContent from '@/components/dashboard/staff/officer/StaffSettingsContent';
import { LiveSession, LiveStep } from '@/components/dashboard/staff/live/ReviewScreens';
import StaffShell, { Loaded, useStaffWorkspace, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import { LiveStudent, LiveStudents } from '@/components/dashboard/staff/live/StudentScreens';
import type { Decision } from '@/data/staffOfficer';
import type { ActivitySummaryResponse } from '@/lib/api/schema';
import { duration } from '@/lib/live/format';
import { everyPage, readActivity, readOfficerDashboard, readProcess, readProcesses, readQueue, readSession, readStep, toDecision, toQueueRow, type ActivityQuery } from '@/lib/live/staff';
import { useResource } from '@/lib/live/useResource';
import type { Institution, StaffProfile } from '@/types';

interface LiveOfficerWorkspaceProps {
  institution: Institution;
  profile: StaffProfile;
  greeting: string;
}

/** The officer's workspace on the school's own data. */
export default function LiveOfficerWorkspace({ institution, profile: initial, greeting }: LiveOfficerWorkspaceProps) {
  const workspace = useStaffWorkspace(institution, initial, false);
  const { profile, section, itemId, stepId, tab, query, go, notify, setPhone, contactRegistry } = workspace;
  // Read again on every section, so the sidebar count keeps up with the queue.
  const waiting = useResource(`waiting?${section}/${itemId}/${stepId}`, (signal) => readQueue({ status: 'needs_review', page: 1, page_size: 1 }, signal));

  const content = () => {
    switch (section) {
      case 'queue':
        if (stepId) return <LiveStep key={stepId} workspace={workspace} id={stepId} onDecided={waiting.reload} />;
        if (itemId) return <LiveSession key={itemId} workspace={workspace} id={itemId} />;
        return <LiveQueue workspace={workspace} />;
      case 'processes':
        return itemId ? <LiveProcess key={itemId} workspace={workspace} id={itemId} /> : <LiveProcesses workspace={workspace} />;
      case 'students':
        if (itemId) return <LiveStudent key={itemId} workspace={workspace} id={itemId} />;
        return <LiveStudents key={query} workspace={workspace} eyebrow={profile.unit} subtitle="Students and their progress in the clearances you review." />;
      case 'activity':
        return <LiveActivity workspace={workspace} />;
      case 'settings':
        return <StaffSettingsContent profile={profile} tab={tab} onTab={(next) => go('settings', next === 'profile' ? {} : { tab: next })} onSaved={notify} onSavePhone={setPhone} />;
      case 'builder':
      case 'units':
      case 'audit':
        return <AccessRestrictedContent key={section} area={section} profile={profile} onDashboard={() => go('dashboard')} onContactRegistry={contactRegistry} />;
      default:
        return <LiveOverview workspace={workspace} greeting={greeting} />;
    }
  };

  return (
    <StaffShell
      {...workspace.shell}
      workspace={workspace}
      queueCount={waiting.data?.counts.needs_review ?? 0}
      onOpenActivity={() => go('activity')}
      onOpenNotification={({ target }) => {
        if (target?.type === 'session') go('queue', { id: target.id });
        else if (target?.type === 'step') go('queue', { step: target.id });
        else go('queue');
      }}
    >
      {content()}
    </StaffShell>
  );
}

function LiveOverview({ workspace, greeting }: { workspace: Workspace; greeting: string }) {
  const { profile, go } = workspace;
  const dashboard = useResource('officer-dashboard', readOfficerDashboard);
  return (
    <Loaded resource={dashboard} what="your dashboard">
      {(data) => (
        <OverviewView
          profile={profile}
          greeting={greeting}
          counts={{ needsReview: data.waiting_count, overdue: data.overdue_count, returned: data.returned_count, approvedToday: data.approved_today }}
          averageReview={duration(data.average_review_seconds)}
          rows={data.needs_review.map(toQueueRow).map((row) => ({ ...row, step: row.nextStep, onReview: () => go('queue', { id: row.id }) }))}
          progress={data.progress.map((item) => ({ id: item.template_id, name: item.name, cleared: item.cleared, total: item.total_students, waiting: item.waiting, returned: item.returned, notSubmitted: item.not_submitted }))}
          decisions={data.recent_decisions.map(toDecision)}
          onOpenQueue={() => go('queue')}
        />
      )}
    </Loaded>
  );
}

function LiveQueue({ workspace }: { workspace: Workspace }) {
  const { profile, go } = workspace;
  const [filters, setFilters] = useState(FIRST_FILTERS);
  const { tab, clearance, sort, page } = filters;
  const queue = useResource(`queue?${JSON.stringify(filters)}`, (signal) =>
    readQueue({ status: tab, template_id: clearance === 'all' ? undefined : clearance, sort: `${sort}_first`, page: page + 1, page_size: QUEUE_PAGE_SIZE }, signal)
  );
  return (
    <Loaded resource={queue} what="the queue">
      {({ counts, available_clearances: clearances, items, total_count: total }) => (
        <QueueView
          profile={profile}
          counts={{ needsReview: counts.needs_review ?? 0, returned: counts.returned ?? 0, approved: counts.approved ?? 0, all: counts.all }}
          filters={filters}
          onFilters={setFilters}
          clearances={clearances.map((item) => ({ value: item.id, label: item.name }))}
          rows={items.map(toQueueRow)}
          total={total}
          busy={queue.loading}
          onOpen={(id) => go('queue', { id })}
        />
      )}
    </Loaded>
  );
}

function LiveProcesses({ workspace }: { workspace: Workspace }) {
  const processes = useResource('processes', readProcesses);
  return (
    <Loaded resource={processes} what="the clearance processes">
      {(items) => <ProcessesContent profile={workspace.profile} processes={items} onView={(id) => workspace.go('processes', { id })} />}
    </Loaded>
  );
}

function LiveProcess({ workspace, id }: { workspace: Workspace; id: string }) {
  const process = useResource(`process/${id}`, (signal) => readProcess(id, signal));
  return (
    <Loaded resource={process} what="this process">
      {(item) => <ProcessDetailContent process={item} onBack={() => workspace.go('processes')} />}
    </Loaded>
  );
}

function weekNote({ approved_this_week: now, approved_last_week: before }: ActivitySummaryResponse) {
  if (now === before) return `Same as last week`;
  return `${now > before ? 'Up' : 'Down'} from ${before} last week`;
}

const DAYS = { '7': 7, '30': 30, all: null } as const;
const EXPORT_PAGE = 100;

function LiveActivity({ workspace }: { workspace: Workspace }) {
  const { profile, go, failed } = workspace;
  const [filters, setFilters] = useState(THIS_WEEK);
  const [exporting, setExporting] = useState(false);
  const asked = (page: number, page_size: number): ActivityQuery => ({ decision: filters.decision, step: filters.document, days: DAYS[filters.range], page, page_size });
  const activity = useResource(`activity?${JSON.stringify(filters)}`, (signal) => readActivity(asked(filters.page + 1, ACTIVITY_PAGE_SIZE), signal));

  const exportAll = async () => {
    setExporting(true);
    try {
      exportDecisions((await everyPage((page) => readActivity(asked(page, EXPORT_PAGE)))).map(toDecision));
    } catch (error) {
      failed('Your activity was not exported')(error);
    } finally {
      setExporting(false);
    }
  };

  const view = async ({ sessionId, stepId }: Decision) => {
    try {
      // An entry names the step or the submission, and either one leads to its student.
      const found = stepId ? await readStep(stepId) : sessionId ? await readSession(sessionId) : null;
      go('students', { id: found?.student.id });
    } catch (error) {
      failed('This student could not be opened')(error);
    }
  };

  return (
    <Loaded resource={activity} what="your activity">
      {({ items, total_count: total, summary, step_names: steps }) => (
        <ActivityView
          profile={profile}
          filters={filters}
          onFilters={setFilters}
          documents={steps}
          summary={{
            approved: summary.approved_this_week,
            approvedNote: weekNote(summary),
            returned: summary.returned_this_week,
            returnedPercent: Math.round(summary.returned_percent ?? 0),
            averageReview: duration(summary.average_review_seconds),
          }}
          rows={items.map(toDecision)}
          total={total}
          busy={activity.loading}
          exporting={exporting}
          onExport={exportAll}
          onView={view}
        />
      )}
    </Loaded>
  );
}
