'use client';

import React, { useState } from 'react';
import { InfoIcon, StatCheckIcon, StatClockIcon, StatReturnIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Cell, Chip, PageBody, PageHeader, Pager, Select, StatCard, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { SESSION_LABEL, type Decision } from '@/data/staffOfficer';
import { downloadCsv } from '@/lib/csv';
import type { StaffProfile } from '@/types';

const PAGE_SIZE = 7;

const COLUMNS = [
  { label: 'Time', width: 190 },
  { label: 'Student', width: 240 },
  { label: 'Step', width: 260 },
  { label: 'Decision', width: 130 },
  { label: '', width: 130 },
];

type Range = '7' | '30' | 'all';

interface ActivityContentProps {
  profile: StaffProfile;
  decisions: Decision[];
  approvedThisWeek: number;
  returnedThisWeek: number;
  onView: (studentId: string) => void;
}

export default function ActivityContent({ profile, decisions, approvedThisWeek, returnedThisWeek, onView }: ActivityContentProps) {
  const [decision, setDecision] = useState<'all' | Decision['decision']>('all');
  const [document, setDocument] = useState('all');
  const [range, setRange] = useState<Range>('7');
  const [page, setPage] = useState(0);

  const rows = decisions.filter(
    (item) =>
      (decision === 'all' || item.decision === decision) &&
      (document === 'all' || item.document === document) &&
      (range === 'all' || item.daysAgo < Number(range))
  );
  const documents = [...new Set(decisions.map((item) => item.document))];

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(0);
  };

  const exportCsv = () =>
    downloadCsv('my-activity.csv', [
      ['Time', 'Student', 'Step', 'Decision'],
      ...rows.map((item) => [item.time, item.studentName, item.document, item.decision === 'approved' ? 'Approved' : 'Returned']),
    ]);

  return (
    <PageBody inset="wide" className="gap-6">
      <PageHeader
        strongEyebrow
        eyebrow={`${profile.unit} · ${SESSION_LABEL}`}
        title="My Activity"
        subtitle="Every decision you have made on a student’s submission. Your decisions are also recorded in the Registry audit log."
        actions={
          <Button variant="outline" onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />

      <div className="grid max-w-[836px] grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard icon={<StatCheckIcon />} info={<InfoIcon />} label="Approved this week" value={String(approvedThisWeek)} note="Up from 33 last week" />
        <StatCard
          icon={<StatReturnIcon />}
          info={<InfoIcon />}
          label="Returned this week"
          value={String(returnedThisWeek)}
          note={`${Math.round((returnedThisWeek / (approvedThisWeek + returnedThisWeek)) * 100)}% of your decisions`}
        />
        <StatCard icon={<StatClockIcon />} info={<InfoIcon />} label="Average review time" value="1.6 Days" note="From upload to decision" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <Select
            label="Decision"
            value={decision}
            onChange={change(setDecision)}
            options={[
              { value: 'all', label: 'All decisions' },
              { value: 'approved', label: 'Approved' },
              { value: 'returned', label: 'Returned' },
            ]}
          />
          <Select label="Step" value={document} onChange={change(setDocument)} options={[{ value: 'all', label: 'All steps' }, ...documents.map((name) => ({ value: name, label: name }))]} />
          <Select<Range>
            label="Period"
            value={range}
            onChange={change(setRange)}
            options={[
              { value: '7', label: 'Last 7 days' },
              { value: '30', label: 'Last 30 days' },
              { value: 'all', label: 'This session' },
            ]}
          />
        </div>

        <Card className="overflow-hidden">
          <Table label="My activity" columns={COLUMNS}>
            {rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((item) => (
              <TableRow key={item.id} columns={COLUMNS} className="py-3.5">
                <Cell>
                  <span className="text-[13px] leading-4 text-[#5E7165]">{item.time}</span>
                </Cell>
                <Cell>
                  <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{item.studentName}</span>
                </Cell>
                <Cell>
                  <span className="text-[13px] leading-4 text-[#33463A]">{item.document}</span>
                </Cell>
                <Cell>
                  <Chip tone={item.decision === 'approved' ? 'outline' : 'danger'}>{item.decision === 'approved' ? 'Approved' : 'Returned'}</Chip>
                </Cell>
                <Cell className="justify-end">
                  <TextButton className="text-[13px] leading-4" aria-label={`View ${item.studentName}`} onClick={() => onView(item.studentId)}>
                    View
                  </TextButton>
                </Cell>
              </TableRow>
            ))}
          </Table>
          <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} noun="decisions" onPage={setPage} />
        </Card>
      </div>
    </PageBody>
  );
}
