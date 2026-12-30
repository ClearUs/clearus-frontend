'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertIcon,
  ArrowRight16Icon,
  CalendarIcon,
  Check16Icon,
  InfoIcon,
  StatCheckIcon,
  StatClockIcon,
  StatFileIcon,
  StatReturnIcon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, CardTitle, Cell, Chip, PageBody, PageHeader, StatCard, StudentCell, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { CLEARANCE_NAME, OVERDUE_HOURS, SESSION_LABEL, type Decision, type StudentRecord, type Submission } from '@/data/staffOfficer';
import type { StaffProfile } from '@/types';

export interface OfficerCounts {
  needsReview: number;
  overdue: number;
  returned: number;
  approved: number;
  all: number;
  approvedToday: number;
  cleared: number;
  notSubmitted: number;
  total: number;
}

interface OverviewContentProps {
  profile: StaffProfile;
  greeting: string;
  counts: OfficerCounts;
  waiting: Submission[];
  decisions: Decision[];
  studentById: (id: string) => StudentRecord | undefined;
  onOpenQueue: () => void;
  onReview: (submissionId: string, stepId: string) => void;
}

const COLUMNS = [
  { label: 'Student', width: 250 },
  { label: 'Step', width: 220 },
  { label: 'Waiting', width: 110 },
  { label: '', width: 90 },
];

export default function OverviewContent({ profile, greeting, counts, waiting, decisions, studentById, onOpenQueue, onReview }: OverviewContentProps) {
  const clearance = CLEARANCE_NAME[profile.clearanceId];
  const percent = Math.round((counts.cleared / counts.total) * 100);
  const legend = [
    { label: 'Cleared', value: counts.cleared, color: 'bg-[#16A34A]' },
    { label: 'Waiting for you', value: counts.needsReview, color: 'bg-[#15803D]' },
    { label: 'Returned to students', value: counts.returned, color: 'bg-[#B42318]' },
    { label: 'Not submitted yet', value: counts.notSubmitted, color: 'bg-[#8A9A90]' },
  ];

  return (
    <PageBody className="gap-8">
      <PageHeader
        eyebrow={`${profile.unit} · ${SESSION_LABEL}`}
        title={`${greeting}, ${profile.firstName}`}
        subtitle={`${counts.needsReview} submissions are waiting for your review. ${counts.overdue} have been in the queue for more than 3 days.`}
        actions={<Button onClick={onOpenQueue}>Open clearance queue</Button>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard highlight icon={<StatFileIcon />} info={<InfoIcon />} label="Waiting for your review" value={String(counts.needsReview)} note={`${counts.overdue} waiting more than 3 days`} noteTone="danger" />
        <StatCard icon={<StatReturnIcon />} info={<InfoIcon />} label="Returned to students" value={String(counts.returned)} note="Waiting for students to resubmit" />
        <StatCard icon={<StatCheckIcon />} info={<InfoIcon />} label="Approved today" value={String(counts.approvedToday)} note="Since 8:00 AM" />
        <StatCard icon={<StatClockIcon />} info={<InfoIcon />} label="Average review time" value="1.6 Days" note="Over the last 30 days" />
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="flex h-[65px] items-center justify-between border-b border-[#E2EBE5] px-5">
            <div className="flex items-center gap-2.5">
              <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Needs your review</h2>
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#16A34A] px-1 text-[12px] font-semibold leading-3 text-white">{counts.needsReview}</span>
            </div>
            <TextButton className="text-[14px] leading-[17px]" onClick={onOpenQueue}>
              View all {counts.needsReview}
            </TextButton>
          </div>
          <Table label="Needs your review" columns={COLUMNS}>
            {waiting.slice(0, 5).map((submission, index) => {
              const student = studentById(submission.studentId);
              const open = submission.steps.filter((step) => step.status === 'in_review');
              const step = open[open.length - 1];
              if (!student || !step) return null;
              return (
                <TableRow key={submission.id} columns={COLUMNS} className={`min-h-[75px] py-3.5 ${index === 4 ? 'border-b-0' : ''}`}>
                  <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                  <Cell className="pr-3">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{step.title}</span>
                      <span className="text-[12px] leading-[15px] text-[#5E7165]">{clearance}</span>
                    </span>
                  </Cell>
                  <Cell>
                    <Waiting submission={submission} />
                  </Cell>
                  <Cell className="justify-end">
                    <Button variant="outline" onClick={() => onReview(submission.id, step.id)}>
                      Review
                    </Button>
                  </Cell>
                </TableRow>
              );
            })}
          </Table>
        </Card>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[380px]">
          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>{clearance} progress</CardTitle>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[14px] font-semibold leading-[17px]">
                <span className="text-[#13241A]">
                  {counts.cleared.toLocaleString('en-NG')} of {counts.total.toLocaleString('en-NG')} cleared
                </span>
                <span className="text-[#15803D]">{percent}%</span>
              </div>
              <div role="progressbar" aria-label={`${clearance} progress`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-[#DCFCE7]">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(counts.cleared / counts.total) * 100}%` }} transition={{ duration: 0.7, ease: 'easeOut' }} className="h-full rounded-full bg-[#16A34A]" />
              </div>
            </div>
            {legend.map((item) => (
              <div key={item.label} className="flex items-center gap-2.5 text-[14px] leading-[17px]">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${item.color}`} />
                <span className="flex-1 text-[#33463A]">{item.label}</span>
                <span className="font-semibold text-[#13241A]">{item.value.toLocaleString('en-NG')}</span>
              </div>
            ))}
          </Card>

          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>Your recent decisions</CardTitle>
            {decisions.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.decision === 'approved' ? 'bg-[#F0FDF4]' : 'bg-[#FEE4E2]'}`}>
                  {item.decision === 'approved' ? <Check16Icon /> : <ArrowRight16Icon />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">
                    {item.decision === 'approved' ? 'Approved' : 'Returned'} · {item.studentName}
                  </span>
                  <span className="text-[12px] leading-[15px] text-[#5E7165]">{item.document}</span>
                </span>
                <span className="shrink-0 text-[12px] leading-[15px] text-[#8A9A90]">{item.ago}</span>
              </div>
            ))}
          </Card>

          <div className="flex items-center gap-3 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <CalendarIcon className="shrink-0" />
            <span className="flex flex-col gap-0.5">
              <span className="text-[14px] font-semibold leading-[17px] text-[#13241A]">Clearance window closes 30 Nov 2026</span>
              <span className="text-[12px] leading-[15px] text-[#33463A]">30 days left for students to complete clearance.</span>
            </span>
          </div>
        </div>
      </div>
    </PageBody>
  );
}

/** Plain text while recent, a red chip once it has waited too long. */
export function Waiting({ submission }: { submission: Submission }) {
  const overdue = submission.waitingHours > OVERDUE_HOURS && submission.steps.some((step) => step.status === 'in_review');
  if (overdue) return <Chip tone="danger">{submission.waiting}</Chip>;
  return <span className="text-[13px] leading-4 text-[#5E7165]">{submission.waiting}</span>;
}

const Bone = ({ className }: { className: string }) => <span className={`block max-w-full rounded-lg bg-[#DCFCE7] ${className}`} />;

export function OverviewSkeleton() {
  return (
    <PageBody className="lg:p-[52px] lg:pr-[52px]">
      <div role="status" aria-label="Loading your dashboard" className="flex animate-pulse flex-col gap-6 motion-reduce:animate-none">
        <div className="flex flex-col gap-3">
          <Bone className="h-3 w-40" />
          <Bone className="h-[34px] w-[360px]" />
          <Bone className="h-3.5 w-[560px]" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} className="flex h-[122px] flex-col gap-3 p-5">
              <Bone className="h-3 w-[120px]" />
              <Bone className="h-8 w-[70px] shrink-0" />
              <Bone className="h-3 w-[150px]" />
            </Card>
          ))}
        </div>
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <Card className="flex min-w-0 flex-1 flex-col gap-[18px] p-5">
            <Bone className="h-5 w-[200px]" />
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex h-9 items-center gap-3">
                <span className="h-9 w-9 shrink-0 rounded-full bg-[#DCFCE7]" />
                <div className="flex flex-col gap-1.5">
                  <Bone className="h-3 w-[220px]" />
                  <Bone className="h-2.5 w-[120px]" />
                </div>
              </div>
            ))}
          </Card>
          <Card className="flex w-full shrink-0 flex-col gap-3.5 p-5 xl:w-[380px]">
            <Bone className="h-[18px] w-[200px]" />
            {[0, 1, 2, 3].map((item) => (
              <Bone key={item} className="h-3 w-[330px]" />
            ))}
          </Card>
        </div>
      </div>
    </PageBody>
  );
}

export function OverviewError({ reassurance = 'Your decisions so far are safe.', onRetry }: { reassurance?: string; onRetry: () => void }) {
  return (
    <PageBody>
      <Card className="flex flex-col items-center gap-3.5 px-5 py-[120px] text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE4E2]">
          <AlertIcon />
        </span>
        <h1 className="font-jakarta text-[26px] font-extrabold leading-8 tracking-[-0.13px] text-[#13241A]">We couldn’t load your dashboard</h1>
        <p className="max-w-[440px] text-[15px] leading-[22px] text-[#5E7165]">Check your internet connection and try again. {reassurance}</p>
        <Button onClick={onRetry}>Try again</Button>
      </Card>
    </PageBody>
  );
}
