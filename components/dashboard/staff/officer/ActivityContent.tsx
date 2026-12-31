'use client';

import React, { useState } from 'react';
import { InfoIcon, StatCheckIcon, StatClockIcon, StatReturnIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Cell, Chip, PageBody, PageHeader, Pager, Select, StatCard, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { placeLine, type Decision } from '@/data/staffOfficer';
import { downloadCsv } from '@/lib/csv';
import type { StaffProfile } from '@/types';

export const ACTIVITY_PAGE_SIZE = 7;

const COLUMNS = [
  { label: 'Time', width: 190 },
  { label: 'Student', width: 240 },
  { label: 'Step', width: 260 },
  { label: 'Decision', width: 130 },
  { label: '', width: 130 },
];

export type Range = '7' | '30' | 'all';

interface ActivityContentProps {
  profile: StaffProfile;
  decisions: Decision[];
  approvedThisWeek: number;
  returnedThisWeek: number;
  onView: (studentId: string) => void;
}

export interface ActivityFilters {
  decision: 'all' | Decision['decision'];
  document: string;
  range: Range;
  page: number;
}

export const THIS_WEEK: ActivityFilters = { decision: 'all', document: 'all', range: '7', page: 0 };

export const exportDecisions = (rows: Decision[]) =>
  downloadCsv('my-activity.csv', [
    ['Time', 'Student', 'Step', 'Decision'],
    ...rows.map((item) => [item.time, item.studentName, item.document, item.decision === 'approved' ? 'Approved' : 'Returned']),
  ]);

/** The sample officer's decisions, all on the page already. */
export default function ActivityContent({ profile, decisions, approvedThisWeek, returnedThisWeek, onView }: ActivityContentProps) {
  const [filters, setFilters] = useState(THIS_WEEK);
  const { decision, document, range, page } = filters;

  const rows = decisions.filter(
    (item) =>
      (decision === 'all' || item.decision === decision) &&
      (document === 'all' || item.document === document) &&
      (range === 'all' || item.daysAgo < Number(range))
  );
  const documents = [...new Set(decisions.map((item) => item.document))];

  return (
    <ActivityView
      profile={profile}
      filters={filters}
      onFilters={setFilters}
      documents={documents}
      summary={{
        approved: approvedThisWeek,
        approvedNote: 'Up from 33 last week',
        returned: returnedThisWeek,
        returnedPercent: Math.round((returnedThisWeek / (approvedThisWeek + returnedThisWeek)) * 100),
        averageReview: '1.6 Days',
      }}
      rows={rows.slice(page * ACTIVITY_PAGE_SIZE, (page + 1) * ACTIVITY_PAGE_SIZE)}
      total={rows.length}
      onExport={() => exportDecisions(rows)}
      onView={(item) => onView(item.studentId)}
    />
  );
}

interface ActivityViewProps {
  profile: StaffProfile;
  filters: ActivityFilters;
  onFilters: (filters: ActivityFilters) => void;
  documents: string[];
  summary: { approved: number; approvedNote: string; returned: number; returnedPercent: number; averageReview: string };
  rows: Decision[];
  total: number;
  /** New rows are on their way. */
  busy?: boolean;
  exporting?: boolean;
  onExport: () => void;
  onView: (decision: Decision) => void;
}

export function ActivityView({ profile, filters, onFilters, documents, summary, rows, total, busy, exporting, onExport, onView }: ActivityViewProps) {
  const { decision, document, range, page } = filters;
  const change = (next: Partial<ActivityFilters>) => onFilters({ ...filters, page: 0, ...next });

  return (
    <PageBody inset="wide" className="gap-6">
      <PageHeader
        strongEyebrow
        eyebrow={placeLine(profile)}
        title="My Activity"
        subtitle="Every decision you have made on a student’s submission. Your decisions are also recorded in the Registry audit log."
        actions={
          <Button variant="outline" disabled={exporting} onClick={onExport}>
            Export CSV
          </Button>
        }
      />

      <div className="grid max-w-[836px] grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard icon={<StatCheckIcon />} info={<InfoIcon />} label="Approved this week" value={String(summary.approved)} note={summary.approvedNote} />
        <StatCard
          icon={<StatReturnIcon />}
          info={<InfoIcon />}
          label="Returned this week"
          value={String(summary.returned)}
          note={`${summary.returnedPercent}% of your decisions`}
        />
        <StatCard icon={<StatClockIcon />} info={<InfoIcon />} label="Average review time" value={summary.averageReview} note="From upload to decision" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <Select
            label="Decision"
            value={decision}
            onChange={(value) => change({ decision: value })}
            options={[
              { value: 'all', label: 'All decisions' },
              { value: 'approved', label: 'Approved' },
              { value: 'returned', label: 'Returned' },
            ]}
          />
          <Select label="Step" value={document} onChange={(value) => change({ document: value })} options={[{ value: 'all', label: 'All steps' }, ...documents.map((name) => ({ value: name, label: name }))]} />
          <Select<Range>
            label="Period"
            value={range}
            onChange={(value) => change({ range: value })}
            options={[
              { value: '7', label: 'Last 7 days' },
              { value: '30', label: 'Last 30 days' },
              { value: 'all', label: profile.live ? 'All time' : 'This session' },
            ]}
          />
        </div>

        <Card className={`overflow-hidden transition-opacity ${busy ? 'opacity-60' : ''}`}>
          <Table label="My activity" columns={COLUMNS}>
            {rows.map((item) => (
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
                  <TextButton className="text-[13px] leading-4" aria-label={`View ${item.studentName}`} onClick={() => onView(item)}>
                    View
                  </TextButton>
                </Cell>
              </TableRow>
            ))}
          </Table>
          <Pager page={page} pageSize={ACTIVITY_PAGE_SIZE} total={total} noun="decisions" onPage={(next) => change({ page: next })} />
        </Card>
      </div>
    </PageBody>
  );
}
