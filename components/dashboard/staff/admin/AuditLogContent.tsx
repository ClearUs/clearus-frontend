'use client';

import React, { useMemo, useState } from 'react';
import { Lock14DocIcon, SearchFieldIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import {
  Avatar,
  Button,
  Card,
  Cell,
  Chip,
  DialogActions,
  DialogWindow,
  PageBody,
  PageHeader,
  Pager,
  Select,
  Table,
  TableRow,
  TextButton,
  type ChipTone,
} from '@/components/dashboard/staff/shared/StaffUI';
import type { AuditEntry } from '@/data/staffAdmin';
import { SESSION_LABEL } from '@/data/staffOfficer';
import { downloadCsv } from '@/lib/csv';

const PAGE_SIZE = 8;

const COLUMNS = [
  { label: 'Time', width: 170 },
  { label: 'Staff', width: 200 },
  { label: 'Action', width: 140 },
  { label: 'Student & step', width: 260 },
  { label: 'Unit', width: 190 },
  { label: '', width: 80 },
];

type Range = '7' | '30' | 'all';

const toneOf = (action: string): ChipTone => (action === 'Approved' ? 'outline' : action === 'Returned' ? 'danger' : 'neutral');

const distinct = (values: string[]) => [...new Set(values)].sort();

export default function AuditLogContent({ entries, onOpen }: { entries: AuditEntry[]; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('all');
  const [unit, setUnit] = useState('all');
  const [range, setRange] = useState<Range>('7');
  const [page, setPage] = useState(0);

  const actions = useMemo(() => distinct(entries.map((entry) => entry.action)), [entries]);
  const units = useMemo(() => distinct(entries.map((entry) => entry.unit)), [entries]);

  const term = query.trim().toLowerCase();
  const rows = entries.filter(
    (entry) =>
      (action === 'all' || entry.action === action) &&
      (unit === 'all' || entry.unit === unit) &&
      (range === 'all' || entry.daysAgo < Number(range)) &&
      (!term || [entry.staff, entry.subject, entry.matric ?? ''].some((value) => value.toLowerCase().includes(term)))
  );

  const change = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(0);
  };

  const exportCsv = () =>
    downloadCsv('audit-log.csv', [
      ['Time', 'Staff', 'Action', 'Student or item', 'Matric number', 'Step', 'Unit', 'Device', 'Message to student'],
      ...rows.map((entry) => [entry.time, entry.staff, entry.action, entry.subject, entry.matric ?? '', entry.detail, entry.unit, entry.device, entry.message ?? '']),
    ]);

  const options = (all: string, values: string[]) => [{ value: 'all', label: all }, ...values.map((value) => ({ value, label: value }))];

  return (
    <PageBody inset="wide" className="gap-6">
      <PageHeader
        strongEyebrow
        eyebrow={`Registry · ${SESSION_LABEL}`}
        title="Audit Log"
        subtitle="A permanent record of every decision, edit and sign-in on this school’s ClearUs. Entries cannot be edited or deleted."
        actions={
          <Button variant="outline" onClick={exportCsv}>
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-[42px] w-full max-w-[320px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 transition-colors focus-within:border-[#C9D8CE]">
            <SearchFieldIcon className="shrink-0" />
            <span className="sr-only">Search staff, student or matric number</span>
            <input
              type="search"
              value={query}
              placeholder="Search staff, student or matric no."
              onChange={(event) => change(setQuery)(event.target.value)}
              className="w-full min-w-0 bg-transparent text-[14px] leading-[22px] text-[#13241A] caret-[#15803D] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          <Select label="Action" value={action} onChange={change(setAction)} options={options('All actions', actions)} />
          <Select label="Unit" value={unit} onChange={change(setUnit)} options={options('All units', units)} />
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
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-20 text-center">
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">No entries match</h2>
              <p className="max-w-[440px] text-[15px] leading-[22px] text-[#5E7165]">Try another name, or choose a longer period.</p>
            </div>
          ) : (
            <>
              <Table label="Audit log" columns={COLUMNS}>
                {rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((entry) => (
                  <TableRow key={entry.id} columns={COLUMNS} className="min-h-[62px] py-3.5">
                    <Cell>
                      <span className="text-[13px] leading-4 text-[#5E7165]">{entry.time}</span>
                    </Cell>
                    <Cell className="gap-2.5 pr-3">
                      <Avatar name={entry.staff} src={entry.avatar} size={28} />
                      <span className="truncate text-[13px] font-medium leading-4 text-[#13241A]">{entry.staff}</span>
                    </Cell>
                    <Cell>
                      <Chip tone={toneOf(entry.action)}>{entry.action}</Chip>
                    </Cell>
                    <Cell className="pr-4">
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-[13px] font-medium leading-4 text-[#13241A]">{entry.subject}</span>
                        <span className="truncate text-[12px] leading-[15px] text-[#5E7165]">{entry.detail}</span>
                      </span>
                    </Cell>
                    <Cell>
                      <span className="text-[13px] leading-4 text-[#33463A]">{entry.unit}</span>
                    </Cell>
                    <Cell className="justify-end">
                      <TextButton className="text-[13px] leading-4" aria-label={`Details of ${entry.action.toLowerCase()}, ${entry.subject}`} onClick={() => onOpen(entry.id)}>
                        Details
                      </TextButton>
                    </Cell>
                  </TableRow>
                ))}
              </Table>
              <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} noun="entries" onPage={setPage} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}

export function AuditEntryDialog({ entry, onClose }: { entry: AuditEntry; onClose: () => void }) {
  const rows = [
    ['Time', entry.time],
    ['Staff', `${entry.staff} (${entry.staffUnit})`],
    ['Action', entry.action],
    [entry.matric ? 'Student' : 'Item', entry.matric ? `${entry.subject} · ${entry.matric}` : entry.subject],
    ...(entry.detail === '—' ? [] : [[entry.matric ? 'Step' : 'Detail', entry.clearance ? `${entry.clearance} · ${entry.detail}` : entry.detail]]),
    ['Device', entry.device],
  ];

  return (
    <DialogWindow showClose title="Audit entry" top={150} onClose={onClose}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 border-b border-[#E2EBE5] pb-[10px] pt-2.5 text-[13px] leading-4">
          <span className="shrink-0 text-[#5E7165]">{label}</span>
          <span className="min-w-0 break-words text-right font-medium text-[#13241A]">{value}</span>
        </div>
      ))}
      {entry.message && (
        <div className="flex flex-col gap-1.5 rounded-xl bg-[#F7FBF8] p-3.5">
          <p className="text-[12px] font-semibold leading-[15px] text-[#5E7165]">Message sent to student</p>
          <p className="text-[14px] leading-[21px] text-[#13241A]">{entry.message}</p>
        </div>
      )}
      <p className="flex items-center gap-2 text-[12px] leading-[15px] text-[#5E7165]">
        <Lock14DocIcon className="shrink-0" />
        This entry is permanent and cannot be edited.
      </p>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </DialogWindow>
  );
}
