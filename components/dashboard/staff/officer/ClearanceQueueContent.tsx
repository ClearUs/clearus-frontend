'use client';

import React, { useState } from 'react';
import { BadgeCheckIcon, File16Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Cell, Chip, PageBody, PageHeader, Pager, Segmented, Select, StudentCell, Table, TableRow } from '@/components/dashboard/staff/shared/StaffUI';
import { WaitingLabel, isOverdue, type OfficerCounts } from '@/components/dashboard/staff/officer/OverviewContent';
import { clearanceNameOf, placeLine, submissionStatus, type StudentRecord, type Submission, type SubmissionStatus } from '@/data/staffOfficer';
import type { QueueRow } from '@/lib/live/staff';
import type { StaffProfile } from '@/types';

interface ClearanceQueueContentProps {
  profile: StaffProfile;
  counts: OfficerCounts;
  submissions: Submission[];
  studentById: (id: string) => StudentRecord | undefined;
  onOpen: (submissionId: string) => void;
}

export type QueueTab = SubmissionStatus | 'all';

export const QUEUE_PAGE_SIZE = 8;

const COLUMNS = [
  { label: 'Student', width: 250 },
  { label: 'Clearance', width: 240 },
  { label: 'To review', width: 190 },
  { label: 'Waiting since', width: 120 },
  { label: 'Status', width: 120 },
  { label: '', width: 99 },
];

const STATUS_CHIP = {
  needs_review: { label: 'In review', tone: 'outline' },
  returned: { label: 'Returned', tone: 'danger' },
  approved: { label: 'Approved', tone: 'outline' },
} as const;

export interface QueueFilters {
  tab: QueueTab;
  /** A clearance id, or "all". */
  clearance: string;
  sort: 'oldest' | 'newest';
  page: number;
}

export const FIRST_FILTERS: QueueFilters = { tab: 'needs_review', clearance: 'all', sort: 'oldest', page: 0 };

/** The sample queue: every submission is here, so it is filtered on the page. */
export default function ClearanceQueueContent({ profile, counts, submissions, studentById, onOpen }: ClearanceQueueContentProps) {
  const [filters, setFilters] = useState(FIRST_FILTERS);
  const { tab, sort, page } = filters;

  const rows = submissions
    .filter((submission) => tab === 'all' || submissionStatus(submission) === tab)
    .sort((a, b) => (sort === 'oldest' ? b.waitingHours - a.waitingHours : a.waitingHours - b.waitingHours));
  const lastPage = Math.max(0, Math.ceil(rows.length / QUEUE_PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const clearanceName = clearanceNameOf(profile);
  const visible = rows.slice(current * QUEUE_PAGE_SIZE, (current + 1) * QUEUE_PAGE_SIZE).flatMap((submission): ShownRow[] => {
    const student = studentById(submission.studentId);
    if (!student) return [];
    const status = submissionStatus(submission);
    const steps = submission.steps.filter((step) => (status === 'needs_review' ? step.status === 'in_review' : step.status === status)).length;
    return [{ id: submission.id, student, clearance: clearanceName, steps, waiting: submission.waiting, overdue: isOverdue(submission), status, canReview: true }];
  });

  return (
    <QueueView
      profile={profile}
      counts={counts}
      filters={{ ...filters, page: current }}
      onFilters={setFilters}
      clearances={[{ value: profile.clearanceId ?? 'all', label: clearanceName }]}
      rows={visible}
      total={rows.length}
      onOpen={onOpen}
    />
  );
}

type ShownRow = Pick<QueueRow, 'id' | 'student' | 'clearance' | 'steps' | 'waiting' | 'overdue' | 'status' | 'canReview'>;

interface QueueViewProps {
  profile: StaffProfile;
  counts: Pick<OfficerCounts, 'needsReview' | 'returned' | 'approved' | 'all'>;
  filters: QueueFilters;
  onFilters: (filters: QueueFilters) => void;
  clearances: { value: string; label: string }[];
  rows: ShownRow[];
  total: number;
  /** New rows are on their way. */
  busy?: boolean;
  onOpen: (id: string) => void;
}

export function QueueView({ profile, counts, filters, onFilters, clearances, rows, total, busy, onOpen }: QueueViewProps) {
  const { tab, clearance, sort, page } = filters;
  const change = (next: Partial<QueueFilters>) => onFilters({ ...filters, page: 0, ...next });

  return (
    <PageBody className="gap-8">
      <PageHeader
        eyebrow={placeLine(profile)}
        title="Clearance Queue"
        subtitle="Review the clearances students submit for your unit. Open one to approve or return its steps."
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented<QueueTab>
            label="Filter by status"
            value={tab}
            onChange={(value) => change({ tab: value })}
            tabs={[
              { value: 'needs_review', label: 'Needs review', count: counts.needsReview },
              { value: 'returned', label: 'Returned', count: counts.returned },
              { value: 'approved', label: 'Approved', count: counts.approved },
              { value: 'all', label: 'All', count: counts.all },
            ]}
          />
          <div className="flex gap-3">
            <Select
              label="Clearance"
              value={clearance}
              onChange={(value) => change({ clearance: value })}
              options={[
                { value: 'all', label: 'All clearances' },
                ...clearances,
              ]}
            />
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

        <Card className={`overflow-hidden transition-opacity ${busy ? 'opacity-60' : ''}`}>
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-24 text-center">
              <BadgeCheckIcon />
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">You are all caught up</h2>
              <p className="max-w-[420px] text-[15px] leading-[22px] text-[#5E7165]">New submissions for {profile.unit} will show up here as students upload them.</p>
              {tab !== 'approved' && (
                <Button variant="outline" onClick={() => change({ tab: 'approved' })}>
                  View approved submissions
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table label="Clearances" columns={COLUMNS}>
                {rows.map(({ id, student, clearance: name, steps, waiting, overdue, status, canReview }) => {
                  return (
                    <TableRow key={id} columns={COLUMNS} className="h-[75px]">
                      <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                      <Cell>
                        <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{name}</span>
                      </Cell>
                      <Cell className="gap-3">
                        <File16Icon />
                        <span className="text-[13px] leading-4 text-[#33463A]">
                          {steps} {steps === 1 ? 'step' : 'steps'}
                        </span>
                      </Cell>
                      <Cell>
                        <WaitingLabel overdue={overdue}>{waiting}</WaitingLabel>
                      </Cell>
                      <Cell>
                        <Chip tone={STATUS_CHIP[status].tone} className={status === 'returned' ? '' : 'h-[26px]!'}>
                          {STATUS_CHIP[status].label}
                        </Chip>
                      </Cell>
                      <Cell className="justify-end">
                        <Button variant="outline" onClick={() => onOpen(id)}>
                          {status === 'needs_review' && canReview ? 'Review' : 'View'}
                        </Button>
                      </Cell>
                    </TableRow>
                  );
                })}
              </Table>
              <Pager page={page} pageSize={QUEUE_PAGE_SIZE} total={total} noun="clearances" onPage={(next) => change({ page: next })} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
