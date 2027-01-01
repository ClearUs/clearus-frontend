'use client';

import React, { useState } from 'react';
import { BadgeCheckIcon, Info20Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Cell, PageBody, PageHeader, Pager, Segmented, Select, StudentCell, Table, TableRow } from '@/components/dashboard/staff/shared/StaffUI';
import { Waiting } from '@/components/dashboard/staff/officer/OverviewContent';
import { reviewerFor, serves, type AdminSubmission, type Unit } from '@/data/staffAdmin';
import { CLEARANCE_NAME, OVERDUE_HOURS, SESSION_LABEL, submissionStatus, type StudentRecord } from '@/data/staffOfficer';

export type QueueTab = 'waiting' | 'overdue' | 'returned' | 'all';

interface AdminQueueContentProps {
  submissions: AdminSubmission[];
  units: Unit[];
  initialTab: QueueTab;
  studentById: (id: string) => StudentRecord | undefined;
  onOpen: (submissionId: string) => void;
  onManageUnits: () => void;
}

const PAGE_SIZE = 8;
export const ADMIN_QUEUE_PAGE_SIZE = PAGE_SIZE;

const COLUMNS = [
  { label: 'Student', width: 240 },
  { label: 'Clearance', width: 220 },
  { label: 'Unit', width: 190 },
  { label: 'Waiting since', width: 120 },
  { label: 'Officer', width: 160 },
  { label: '', width: 99 },
];

const inTab = (submission: AdminSubmission, tab: QueueTab) => {
  const waiting = submissionStatus(submission) === 'needs_review';
  if (tab === 'waiting') return waiting;
  if (tab === 'overdue') return waiting && submission.waitingHours > OVERDUE_HOURS;
  if (tab === 'returned') return submissionStatus(submission) === 'returned';
  return true;
};

const TABS: { value: QueueTab; label: string }[] = [
  { value: 'waiting', label: 'Waiting' },
  { value: 'overdue', label: 'Older than 3 days' },
  { value: 'returned', label: 'Returned' },
  { value: 'all', label: 'All' },
];

export default function AdminQueueContent({ submissions, units, initialTab, studentById, onOpen, onManageUnits }: AdminQueueContentProps) {
  const [filters, setFilters] = useState<AdminQueueFilters>({ tab: initialTab, unitId: 'all', sort: 'oldest', page: 0 });
  const { tab, unitId, sort, page } = filters;

  const unitOf = (submission: AdminSubmission) => units.find((unit) => serves(unit, submission.clearanceId));
  const inUnit = submissions.filter((submission) => unitId === 'all' || unitOf(submission)?.id === unitId);
  const rows = inUnit
    .filter((submission) => inTab(submission, tab))
    .sort((a, b) => (sort === 'oldest' ? b.waitingHours - a.waitingHours : a.waitingHours - b.waitingHours));

  return (
    <AdminQueueView
      eyebrow={`Registry · ${SESSION_LABEL}`}
      filters={filters}
      onFilters={setFilters}
      counts={Object.fromEntries(TABS.map((item) => [item.value, inUnit.filter((submission) => inTab(submission, item.value)).length])) as Record<QueueTab, number>}
      units={units}
      rows={rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).flatMap((submission) => {
        const student = studentById(submission.studentId);
        const unit = unitOf(submission);
        if (!student) return [];
        return {
          id: submission.id,
          student,
          clearance: unit?.clearances.find((clearance) => clearance.id === submission.clearanceId)?.name ?? CLEARANCE_NAME[submission.clearanceId],
          unit: unit?.shortName ?? '—',
          waiting: <Waiting submission={submission} />,
          officer: reviewerFor(unit, submission.clearanceId)?.name,
        };
      })}
      total={rows.length}
      onOpen={onOpen}
      onManageUnits={onManageUnits}
    />
  );
}

export interface AdminQueueFilters {
  tab: QueueTab;
  unitId: string;
  sort: 'oldest' | 'newest';
  page: number;
}

interface AdminQueueViewProps {
  eyebrow: string;
  filters: AdminQueueFilters;
  onFilters: (filters: AdminQueueFilters) => void;
  counts: Record<QueueTab, number>;
  units: { id: string; name: string }[];
  /** The page being shown, out of `total`. */
  rows: { id: string; student: Pick<StudentRecord, 'name' | 'matric' | 'avatar'>; clearance: string; unit: string; waiting: React.ReactNode; officer?: string }[];
  total: number;
  busy?: boolean;
  onOpen: (id: string) => void;
  onManageUnits: () => void;
}

export function AdminQueueView({ eyebrow, filters, onFilters, counts, units, rows, total, busy, onOpen, onManageUnits }: AdminQueueViewProps) {
  const { tab, unitId, sort, page } = filters;
  const change = (next: Partial<AdminQueueFilters>) => onFilters({ ...filters, page: 0, ...next });

  return (
    <PageBody className="gap-6">
      <PageHeader
        eyebrow={eyebrow}
        title="Clearance Queue"
        subtitle="Everything waiting across all units. You oversee from here: only each unit’s reviewing officer can approve or return a step."
        actions={
          <Button variant="outline" onClick={onManageUnits}>
            Manage units
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-[14px] border border-[#BBF7D0] bg-[#F0FDF4] px-[18px] py-3.5">
          <Info20Icon className="shrink-0" />
          <div className="flex flex-col gap-0.5">
            <p className="text-[14px] font-medium leading-[22px] text-[#13241A]">Oversight view</p>
            <p className="text-[13px] leading-5 text-[#33463A]">You can open any submission but cannot approve or return it. Only the unit’s reviewing officer can.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented<QueueTab>
            label="Filter by status"
            value={tab}
            onChange={(value) => change({ tab: value })}
            tabs={TABS.map((item) => ({ ...item, count: counts[item.value] }))}
          />
          <div className="flex gap-3">
            <Select label="Unit" value={unitId} onChange={(value) => change({ unitId: value })} options={[{ value: 'all', label: 'All units' }, ...units.map((unit) => ({ value: unit.id, label: unit.name }))]} />
            <Select
              label="Sort"
              value={sort}
              onChange={(value) => change({ sort: value })}
              options={[
                { value: 'oldest', label: 'Oldest first' },
                { value: 'newest', label: 'Newest first' },
              ]}
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          {total === 0 && !busy ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-24 text-center">
              <BadgeCheckIcon />
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">Nothing here</h2>
              <p className="max-w-[420px] text-[15px] leading-[22px] text-[#5E7165]">No submissions match this unit and status.</p>
            </div>
          ) : (
            <>
              <Table label="Submissions" columns={COLUMNS}>
                {rows.map(({ id, student, clearance, unit, waiting, officer }) => {
                  return (
                    <TableRow key={id} columns={COLUMNS} className="h-[75px]">
                      <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                      <Cell>
                        <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{clearance}</span>
                      </Cell>
                      <Cell className="pr-3">
                        <span className="text-[13px] leading-4 text-[#33463A]">{unit}</span>
                      </Cell>
                      <Cell>
                        {waiting}
                      </Cell>
                      <Cell className="pr-3">
                        <span className={`text-[13px] leading-4 ${officer ? 'text-[#33463A]' : 'text-[#B42318]'}`}>{officer || 'No officer'}</span>
                      </Cell>
                      <Cell className="justify-end">
                        <Button variant="outline" aria-label={`View ${student.name}`} onClick={() => onOpen(id)}>
                          View
                        </Button>
                      </Cell>
                    </TableRow>
                  );
                })}
              </Table>
              <Pager page={page} pageSize={PAGE_SIZE} total={total} noun="submissions" onPage={(next) => change({ page: next })} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
