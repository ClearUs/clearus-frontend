'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Alert16Icon,
  ArrowGoIcon,
  Clock16Icon,
  InfoIcon,
  Mail16Icon,
  StatClearedIcon,
  StatOverdueIcon,
  StatStudentsIcon,
  StatWaitingIcon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, CardTitle, Cell, Chip, PageBody, PageHeader, StatCard, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { CLEARANCE_PROGRESS, leadOf, type RegistryEvent, type Unit } from '@/data/staffAdmin';
import { CLEARANCE_NAME, SESSION_LABEL } from '@/data/staffOfficer';
import type { ClearanceId } from '@/types';

export interface AdminCounts {
  students: number;
  joined: number;
  cleared: number;
  waiting: number;
  overdue: number;
  waitingByUnit: Record<string, number>;
  /** Unit with the most overdue submissions. */
  slowestUnit?: string;
  /** These come from the school's own dashboard; the sample school works them out. */
  clearedPercent?: number;
  waitingUnits?: number;
  unstaffed?: { id: string; name: string }[];
  staleInvites?: number;
}

interface AdminOverviewContentProps {
  greeting: string;
  school: string;
  counts: AdminCounts;
  units: Unit[];
  events: RegistryEvent[];
  /** Students cleared in each clearance; the sample figures without it. */
  progress?: { id: string; name: string; cleared: number; total: number }[];
  eyebrow?: string;
  onOpenAudit: () => void;
  onOpenBuilder: () => void;
  onOpenUnits: (unitId?: string) => void;
  onOpenOverdue: () => void;
  onUploadList: () => void;
  onAddOfficer: () => void;
}

const COLUMNS = [
  { label: 'Unit', width: 190 },
  { label: 'Officer', width: 150 },
  { label: 'Waiting', width: 90 },
  { label: 'Avg. review', width: 110 },
  { label: 'Cleared', width: 135 },
];

const number = (value: number) => value.toLocaleString('en-NG');

function Bar({ label, percent, className }: { label: string; percent: number; className: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100} className={`h-2 overflow-hidden rounded-full bg-[#DCFCE7] ${className}`}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.7, ease: 'easeOut' }} className="h-full rounded-full bg-[#16A34A]" />
    </div>
  );
}

export default function AdminOverviewContent({ greeting, school, counts, units, events, progress, eyebrow = `Registry · ${SESSION_LABEL}`, onOpenAudit, onOpenBuilder, onOpenUnits, onOpenOverdue, onUploadList, onAddOfficer }: AdminOverviewContentProps) {
  const clearanceName = (id: ClearanceId) => units.flatMap((unit) => unit.clearances).find((clearance) => clearance.id === id)?.name ?? CLEARANCE_NAME[id];
  const clearances = progress ?? CLEARANCE_PROGRESS.map(({ id, cleared }) => ({ id, name: clearanceName(id), cleared, total: counts.students }));
  const invites = counts.staleInvites ?? units.flatMap((unit) => unit.officers).filter((officer) => officer.inviteOverdue).length;
  const waitingLong = `${counts.overdue} ${counts.overdue === 1 ? 'submission has' : 'submissions have'}`;
  const attention = [
    ...(counts.unstaffed ?? units.filter((unit) => unit.officers.length === 0))
      .map((unit) => ({ id: unit.id, Icon: Alert16Icon, title: `${unit.name} has no officer`, body: 'Students cannot clear this unit.', onClick: () => onOpenUnits(unit.id) })),
    ...(counts.overdue
      ? [{ id: 'overdue', Icon: Clock16Icon, title: `${counts.overdue} ${counts.overdue === 1 ? 'submission' : 'submissions'} older than 3 days`, body: counts.slowestUnit ? `Mostly in ${counts.slowestUnit}.` : 'Open the queue to see them.', onClick: onOpenOverdue }]
      : []),
    ...(invites
      ? [{ id: 'invites', Icon: Mail16Icon, title: `${invites} officer ${invites === 1 ? 'invite' : 'invites'} not accepted`, body: 'Sent more than 48 hours ago.', onClick: () => onOpenUnits() }]
      : []),
  ];
  const actions = [
    { label: 'Upload student list', onClick: onUploadList },
    { label: 'Add an officer', onClick: onAddOfficer },
    { label: 'Edit a clearance', onClick: onOpenBuilder },
  ];

  return (
    <PageBody className="gap-8">
      <PageHeader
        eyebrow={eyebrow}
        title={greeting}
        subtitle={`Clearance across all units at ${school}. ${waitingLong} been waiting more than 3 days.`}
        actions={
          <>
            <Button variant="outline" onClick={onOpenAudit}>
              Open audit log
            </Button>
            <Button onClick={onOpenBuilder}>Open clearance builder</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<StatStudentsIcon />} info={<InfoIcon />} label="Students registered" value={number(counts.students)} note={`${number(counts.joined)} joined this week`} />
        <StatCard highlight icon={<StatClearedIcon />} info={<InfoIcon />} label="Fully cleared" value={number(counts.cleared)} note={`${counts.clearedPercent ?? (counts.students ? Math.round((counts.cleared / counts.students) * 100) : 0)}% of all students`} />
        <StatCard icon={<StatWaitingIcon />} info={<InfoIcon />} label="Waiting for review" value={number(counts.waiting)} note={`Across ${counts.waitingUnits ?? units.length} ${(counts.waitingUnits ?? units.length) === 1 ? 'unit' : 'units'}`} />
        <StatCard icon={<StatOverdueIcon />} info={<InfoIcon />} label="Waiting more than 3 days" value={number(counts.overdue)} note={counts.overdue ? 'Needs attention' : 'Nothing is late'} noteTone={counts.overdue ? 'danger' : 'muted'} />
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Card className="overflow-hidden">
            <div className="flex h-16 items-center justify-between border-b border-[#E2EBE5] px-5">
              <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Units at a glance</h2>
              <TextButton className="text-[14px] leading-[17px]" onClick={() => onOpenUnits()}>
                Manage units
              </TextButton>
            </div>
            <Table label="Units at a glance" columns={COLUMNS}>
              {units.map((unit) => {
                const officer = leadOf(unit);
                return (
                  <TableRow key={unit.id} columns={COLUMNS} className="min-h-[46px] py-3.5 last:border-b-0">
                    <Cell className="pr-3">
                      <span className="break-words text-[14px] font-semibold leading-[17px] text-[#13241A]">{unit.name}</span>
                    </Cell>
                    <Cell className="pr-3">{officer ? <span className="truncate text-[13px] leading-4 text-[#33463A]">{officer.name}</span> : <Chip tone="danger">No officer</Chip>}</Cell>
                    <Cell>
                      <span className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{counts.waitingByUnit[unit.id] ?? 0}</span>
                    </Cell>
                    <Cell>
                      <span className="text-[13px] leading-4 text-[#5E7165]">{unit.averageReview ?? '—'}</span>
                    </Cell>
                    <Cell className="gap-2">
                      <Bar label={`${unit.name} cleared`} percent={unit.cleared} className="w-[70px]" />
                      <span className="text-[12px] font-medium leading-[15px] text-[#33463A]">{unit.cleared}%</span>
                    </Cell>
                  </TableRow>
                );
              })}
            </Table>
          </Card>

          <Card className="flex flex-col gap-3.5 p-5">
            <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Progress by clearance</h2>
            {clearances.map(({ id, name, cleared, total }) => {
              const percent = total ? (cleared / total) * 100 : 0;
              return (
                <div key={id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{name}</span>
                    <span className="text-right text-[13px] leading-4 text-[#5E7165]">
                      {number(cleared)} of {number(total)} cleared · {Math.round(percent)}%
                    </span>
                  </div>
                  <Bar label={name} percent={percent} className="" />
                </div>
              );
            })}
          </Card>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[380px]">
          {attention.length > 0 && (
            <Card className="flex flex-col gap-3.5 border-[#B42318]! p-5">
              <CardTitle>Needs your attention</CardTitle>
              {attention.map(({ id, Icon, title, body, onClick }) => (
                <button key={id} type="button" onClick={onClick} className="group flex cursor-pointer items-start gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE4E2]">
                    <Icon />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[14px] font-semibold leading-[17px] text-[#13241A] underline-offset-4 group-hover:underline">{title}</span>
                    <span className="text-[12px] leading-[15px] text-[#5E7165]">{body}</span>
                  </span>
                </button>
              ))}
            </Card>
          )}

          <Card className="flex flex-col gap-2.5 p-5">
            <CardTitle>Quick actions</CardTitle>
            {actions.map(({ label, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="group flex h-[43px] cursor-pointer items-center justify-between rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 text-left text-[14px] font-medium leading-[17px] text-[#13241A] transition-colors hover:border-[#BBF7D0] hover:bg-[#F0FDF4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
              >
                {label}
                <ArrowGoIcon className="transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none" />
              </button>
            ))}
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <CardTitle>Recent registry activity</CardTitle>
            {events.slice(0, 3).map((event) => (
              <div key={event.id} className="flex flex-col gap-px">
                <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">{event.title}</p>
                <p className="text-[12px] leading-[15px] text-[#5E7165]">{event.detail}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </PageBody>
  );
}
