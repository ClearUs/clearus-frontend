'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AdminOverviewContent from '@/components/dashboard/staff/admin/AdminOverviewContent';
import { ADMIN_QUEUE_PAGE_SIZE, AdminQueueView, type AdminQueueFilters, type QueueTab } from '@/components/dashboard/staff/admin/AdminQueueContent';
import { AUDIT_PAGE_SIZE, AuditEntryDialog, AuditLogView, FIRST_AUDIT_FILTERS, exportEntries } from '@/components/dashboard/staff/admin/AuditLogContent';
import { LiveBuilder } from '@/components/dashboard/staff/live/BuilderScreens';
import { LiveSession, LiveStep } from '@/components/dashboard/staff/live/ReviewScreens';
import StaffShell, { Loaded, useStaffWorkspace, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import { AdminStudent, AdminStudents } from '@/components/dashboard/staff/live/StudentAdmin';
import { LiveUnits } from '@/components/dashboard/staff/live/UnitScreens';
import { useBuilder } from '@/components/dashboard/staff/live/useBuilder';
import { WaitingLabel } from '@/components/dashboard/staff/officer/OverviewContent';
import StaffSettingsContent from '@/components/dashboard/staff/officer/StaffSettingsContent';
import type { Unit } from '@/data/staffAdmin';
import { AUDIT_ACTIONS, averageReview, readAdminDashboard, readAudit, readAuditEntry, readUnits, toAuditEntry, toEvent, type AuditQuery } from '@/lib/live/admin';
import { everyPage, readQueue, toQueueRow } from '@/lib/live/staff';
import { useResource, type Resource } from '@/lib/live/useResource';
import { useSettled } from '@/lib/live/useSettled';
import type { Institution, StaffProfile } from '@/types';

interface LiveAdminWorkspaceProps {
  institution: Institution;
  profile: StaffProfile;
  greeting: string;
}

/** The Registry's workspace on the school's own data. */
export default function LiveAdminWorkspace({ institution, profile: initial, greeting }: LiveAdminWorkspaceProps) {
  const workspace = useStaffWorkspace(institution, initial, true);
  const { profile, section, itemId, stepId, params, tab, go, notify, setPhone } = workspace;
  const waiting = useResource(`waiting?${section}/${itemId}/${stepId}`, (signal) => readQueue({ status: 'waiting', page: 1, page_size: 1 }, signal));
  const units = useResource(section === 'units' || section === 'builder' || section === 'audit' ? 'units' : null, readUnits);
  const builder = useBuilder(section === 'builder');

  const content = () => {
    switch (section) {
      case 'queue':
        if (stepId) return <LiveStep key={stepId} workspace={workspace} id={stepId} onDecided={waiting.reload} />;
        if (itemId) return <LiveSession key={itemId} workspace={workspace} id={itemId} />;
        return <LiveQueue key={params.get('tab')} workspace={workspace} />;
      case 'builder':
        return <LiveBuilder workspace={workspace} builder={builder} units={units} />;
      case 'units':
        return <LiveUnits workspace={workspace} units={units} />;
      case 'students':
        return itemId ? <AdminStudent key={itemId} workspace={workspace} id={itemId} /> : <AdminStudents workspace={workspace} />;
      case 'audit':
        return <LiveAudit workspace={workspace} units={units} />;
      case 'settings':
        return <StaffSettingsContent admin profile={profile} tab={tab} onTab={(next) => go('settings', next === 'profile' ? {} : { tab: next })} onSaved={notify} onSavePhone={setPhone} />;
      default:
        return <LiveOverview workspace={workspace} greeting={greeting} />;
    }
  };

  return (
    <StaffShell
      {...workspace.shell}
      workspace={workspace}
      queueCount={waiting.data?.counts.waiting ?? 0}
      activityName="Audit Log"
      onOpenActivity={() => go('audit')}
      onOpenNotification={({ target }) => {
        if (target?.type === 'session') go('queue', { id: target.id });
        else if (target?.type === 'step') go('queue', { step: target.id });
        else if (target?.type === 'unit') go('units', { id: target.id });
        else go('queue');
      }}
      dialogs={<AnimatePresence>{section === 'audit' && itemId && <LiveAuditEntry key={itemId} workspace={workspace} id={itemId} />}</AnimatePresence>}
    >
      {content()}
    </StaffShell>
  );
}

function LiveOverview({ workspace, greeting }: { workspace: Workspace; greeting: string }) {
  const { institution, profile, go } = workspace;
  const dashboard = useResource('admin-dashboard', readAdminDashboard);
  return (
    <Loaded resource={dashboard} what="your dashboard">
      {(data) => (
        <AdminOverviewContent
          eyebrow="Registry"
          greeting={`${greeting}, ${profile.firstName}`}
          school={institution.name}
          counts={{
            students: data.registered_students,
            joined: data.registered_this_week,
            cleared: data.fully_cleared_students,
            clearedPercent: Math.round(data.fully_cleared_percent ?? 0),
            waiting: data.waiting_count,
            waitingUnits: data.waiting_unit_count,
            overdue: data.overdue_count,
            waitingByUnit: Object.fromEntries(data.units.map((unit) => [unit.unit_id, unit.waiting_count])),
            slowestUnit: data.needs_attention.most_overdue_unit ?? undefined,
            unstaffed: data.needs_attention.units_without_officer,
            staleInvites: data.needs_attention.stale_invitation_count,
          }}
          units={data.units.map(
            (unit): Unit => ({
              id: unit.unit_id,
              name: unit.name,
              shortName: unit.name,
              clearances: [],
              permissions: [],
              officers: unit.officer_name ? [{ id: unit.unit_id, name: unit.officer_name, email: '', status: 'active', permissions: null }] : [],
              averageReview: averageReview(unit.average_review_seconds),
              cleared: Math.round(unit.cleared_percent ?? 0),
            })
          )}
          events={data.recent_activity.map((item) => toEvent(item, profile.name))}
          progress={data.progress.map((item) => ({ id: item.template_id, name: item.name, cleared: item.cleared, total: item.total_students }))}
          onOpenAudit={() => go('audit')}
          onOpenBuilder={() => go('builder')}
          onOpenUnits={(id) => go('units', { id })}
          onOpenOverdue={() => go('queue', { tab: 'overdue' })}
          onUploadList={() => go('students', { open: 'upload' })}
          onAddOfficer={() => go('units', { open: 'add-officer' })}
        />
      )}
    </Loaded>
  );
}

const TAB_STATUS: Record<QueueTab, string> = { waiting: 'waiting', overdue: 'older_than_3_days', returned: 'returned', all: 'all' };
const isTab = (value: string | null): value is QueueTab => value !== null && value in TAB_STATUS;

function LiveQueue({ workspace }: { workspace: Workspace }) {
  const { params, go } = workspace;
  const asked = params.get('tab');
  const [filters, setFilters] = useState<AdminQueueFilters>({ tab: isTab(asked) ? asked : 'waiting', unitId: 'all', sort: 'oldest', page: 0 });
  const { tab, unitId, sort, page } = filters;
  const queue = useResource(`queue?${JSON.stringify(filters)}`, (signal) =>
    readQueue({ status: TAB_STATUS[tab], unit_id: unitId === 'all' ? undefined : unitId, sort: `${sort}_first`, page: page + 1, page_size: ADMIN_QUEUE_PAGE_SIZE }, signal)
  );
  return (
    <Loaded resource={queue} what="the queue">
      {({ counts, units, items, total_count: total }) => (
        <AdminQueueView
          eyebrow="Registry"
          filters={filters}
          onFilters={setFilters}
          counts={{ waiting: counts.waiting ?? 0, overdue: counts.older_than_3_days ?? 0, returned: counts.returned ?? 0, all: counts.all }}
          units={units}
          rows={items.map((item) => {
            const row = toQueueRow(item);
            return { id: row.id, student: row.student, clearance: row.clearance, unit: row.unit, waiting: <WaitingLabel overdue={row.overdue}>{row.waiting}</WaitingLabel>, officer: row.officer };
          })}
          total={total}
          busy={queue.loading}
          onOpen={(id) => go('queue', { id })}
          onManageUnits={() => go('units')}
        />
      )}
    </Loaded>
  );
}

const DAYS = { '7': 7, '30': 30, all: null } as const;
const EXPORT_PAGE = 100;

function LiveAudit({ workspace, units }: { workspace: Workspace; units: Resource<Unit[]> }) {
  const { go, failed } = workspace;
  const [filters, setFilters] = useState(FIRST_AUDIT_FILTERS);
  const [exporting, setExporting] = useState(false);
  const { action, unit, range, page } = filters;
  const search = useSettled(filters.query);
  const asked = (next: number, page_size: number): AuditQuery => ({ search, action, unit, days: DAYS[range], page: next, page_size });
  const log = useResource(`audit?${JSON.stringify([search, action, unit, range, page])}`, (signal) => readAudit(asked(page + 1, AUDIT_PAGE_SIZE), signal));

  const exportAll = async () => {
    setExporting(true);
    try {
      exportEntries((await everyPage((next) => readAudit(asked(next, EXPORT_PAGE)))).map(toAuditEntry), false);
    } catch (error) {
      failed('The audit log was not exported')(error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Loaded resource={log} what="the audit log">
      {({ items, total_count: total }) => (
        <AuditLogView
          eyebrow="Registry"
          allTime="All time"
          filters={filters}
          onFilters={setFilters}
          actions={AUDIT_ACTIONS}
          units={(units.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
          rows={items.map(toAuditEntry)}
          total={total}
          busy={log.loading}
          exporting={exporting}
          onExport={exportAll}
          onOpen={(id) => go('audit', { id })}
        />
      )}
    </Loaded>
  );
}

function LiveAuditEntry({ workspace, id }: { workspace: Workspace; id: string }) {
  const { go, failed } = workspace;
  const entry = useResource(`audit-entry/${id}`, (signal) => readAuditEntry(id, signal));
  const { error } = entry;
  useEffect(() => {
    if (!error) return;
    failed('This entry could not be opened')(error);
    go('audit');
  }, [error, failed, go]);
  return entry.data && <AuditEntryDialog entry={entry.data} onClose={() => go('audit')} />;
}
