'use client';

import React, { useState } from 'react';
import { BadgeCheckIcon, File16Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Cell, Chip, PageBody, PageHeader, Pager, Segmented, Select, StudentCell, Table, TableRow } from '@/components/dashboard/staff/shared/StaffUI';
import { Waiting, type OfficerCounts } from '@/components/dashboard/staff/officer/OverviewContent';
import { CLEARANCE_NAME, SESSION_LABEL, submissionStatus, type StudentRecord, type Submission, type SubmissionStatus } from '@/data/staffOfficer';
import type { StaffProfile } from '@/types';

interface ClearanceQueueContentProps {
  profile: StaffProfile;
  counts: OfficerCounts;
  submissions: Submission[];
  studentById: (id: string) => StudentRecord | undefined;
  onOpen: (submissionId: string) => void;
}

type Tab = SubmissionStatus | 'all';

const PAGE_SIZE = 8;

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

export default function ClearanceQueueContent({ profile, counts, submissions, studentById, onOpen }: ClearanceQueueContentProps) {
  const [tab, setTab] = useState<Tab>('needs_review');
  const [clearance, setClearance] = useState('all');
  const [sort, setSort] = useState<'oldest' | 'newest'>('oldest');
  const [page, setPage] = useState(0);

  const rows = submissions
    .filter((submission) => tab === 'all' || submissionStatus(submission) === tab)
    .sort((a, b) => (sort === 'oldest' ? b.waitingHours - a.waitingHours : a.waitingHours - b.waitingHours));
  const lastPage = Math.max(0, Math.ceil(rows.length / PAGE_SIZE) - 1);
  const current = Math.min(page, lastPage);
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const clearanceName = CLEARANCE_NAME[profile.clearanceId];

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(0);
  };

  return (
    <PageBody className="gap-8">
      <PageHeader
        eyebrow={`${profile.unit} · ${SESSION_LABEL}`}
        title="Clearance Queue"
        subtitle="Review the clearances students submit for your unit. Open one to approve or return its steps."
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented<Tab>
            label="Filter by status"
            value={tab}
            onChange={change(setTab)}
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
              onChange={change(setClearance)}
              options={[
                { value: 'all', label: 'All clearances' },
                { value: profile.clearanceId, label: clearanceName },
              ]}
            />
            <Select
              label="Sort"
              value={sort}
              onChange={change(setSort)}
              options={[
                { value: 'oldest', label: 'Oldest first' },
                { value: 'newest', label: 'Newest first' },
              ]}
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-24 text-center">
              <BadgeCheckIcon />
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">You are all caught up</h2>
              <p className="max-w-[420px] text-[15px] leading-[22px] text-[#5E7165]">New submissions for {profile.unit} will show up here as students upload them.</p>
              {tab !== 'approved' && (
                <Button variant="outline" onClick={() => change(setTab)('approved')}>
                  View approved submissions
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table label="Clearances" columns={COLUMNS}>
                {visible.map((submission) => {
                  const student = studentById(submission.studentId);
                  if (!student) return null;
                  const status = submissionStatus(submission);
                  const steps = submission.steps.filter((step) => (status === 'needs_review' ? step.status === 'in_review' : step.status === status)).length;
                  return (
                    <TableRow key={submission.id} columns={COLUMNS} className="h-[75px]">
                      <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                      <Cell>
                        <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{clearanceName}</span>
                      </Cell>
                      <Cell className="gap-3">
                        <File16Icon />
                        <span className="text-[13px] leading-4 text-[#33463A]">
                          {steps} {steps === 1 ? 'step' : 'steps'}
                        </span>
                      </Cell>
                      <Cell>
                        <Waiting submission={submission} />
                      </Cell>
                      <Cell>
                        <Chip tone={STATUS_CHIP[status].tone} className={status === 'returned' ? '' : 'h-[26px]!'}>
                          {STATUS_CHIP[status].label}
                        </Chip>
                      </Cell>
                      <Cell className="justify-end">
                        <Button variant="outline" onClick={() => onOpen(submission.id)}>
                          {status === 'needs_review' ? 'Review' : 'View'}
                        </Button>
                      </Cell>
                    </TableRow>
                  );
                })}
              </Table>
              <Pager page={current} pageSize={PAGE_SIZE} total={rows.length} noun="clearances" onPage={setPage} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
