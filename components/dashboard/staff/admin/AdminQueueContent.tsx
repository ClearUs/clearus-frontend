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
  const [tab, setTab] = useState<QueueTab>(initialTab);
  const [unitId, setUnitId] = useState('all');
  const [sort, setSort] = useState<'oldest' | 'newest'>('oldest');
  const [page, setPage] = useState(0);

  const unitOf = (submission: AdminSubmission) => units.find((unit) => serves(unit, submission.clearanceId));
  const inUnit = submissions.filter((submission) => unitId === 'all' || unitOf(submission)?.id === unitId);
  const rows = inUnit
    .filter((submission) => inTab(submission, tab))
    .sort((a, b) => (sort === 'oldest' ? b.waitingHours - a.waitingHours : a.waitingHours - b.waitingHours));

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(0);
  };

  return (
    <PageBody className="gap-6">
      <PageHeader
        eyebrow={`Registry · ${SESSION_LABEL}`}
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
            onChange={change(setTab)}
            tabs={TABS.map((item) => ({ ...item, count: inUnit.filter((submission) => inTab(submission, item.value)).length }))}
          />
          <div className="flex gap-3">
            <Select label="Unit" value={unitId} onChange={change(setUnitId)} options={[{ value: 'all', label: 'All units' }, ...units.map((unit) => ({ value: unit.id, label: unit.name }))]} />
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
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-24 text-center">
              <BadgeCheckIcon />
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">Nothing here</h2>
              <p className="max-w-[420px] text-[15px] leading-[22px] text-[#5E7165]">No submissions match this unit and status.</p>
            </div>
          ) : (
            <>
              <Table label="Submissions" columns={COLUMNS}>
                {rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((submission) => {
                  const student = studentById(submission.studentId);
                  const unit = unitOf(submission);
                  const officer = reviewerFor(unit, submission.clearanceId);
                  if (!student) return null;
                  return (
                    <TableRow key={submission.id} columns={COLUMNS} className="h-[75px]">
                      <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                      <Cell>
                        <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{unit?.clearances.find((clearance) => clearance.id === submission.clearanceId)?.name ?? CLEARANCE_NAME[submission.clearanceId]}</span>
                      </Cell>
                      <Cell className="pr-3">
                        <span className="text-[13px] leading-4 text-[#33463A]">{unit?.shortName ?? '—'}</span>
                      </Cell>
                      <Cell>
                        <Waiting submission={submission} />
                      </Cell>
                      <Cell className="pr-3">
                        <span className={`text-[13px] leading-4 ${officer ? 'text-[#33463A]' : 'text-[#B42318]'}`}>{officer?.name ?? 'No officer'}</span>
                      </Cell>
                      <Cell className="justify-end">
                        <Button variant="outline" aria-label={`View ${student.name}`} onClick={() => onOpen(submission.id)}>
                          View
                        </Button>
                      </Cell>
                    </TableRow>
                  );
                })}
              </Table>
              <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} noun="submissions" onPage={setPage} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}
