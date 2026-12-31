'use client';

import React from 'react';
import { Lock14GreenIcon, Lock14Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, Chip, PageBody } from '@/components/dashboard/staff/shared/StaffUI';
import { placeLine, type ClearanceProcess } from '@/data/staffOfficer';
import type { StaffProfile } from '@/types';

const GRID = 'grid grid-cols-[330px_240px_110px_150px_1fr] items-center px-6';
const HEAD = 'text-[11px] font-semibold leading-[13px] text-[#5E7165]';

function StatusChip({ status }: { status: ClearanceProcess['status'] }) {
  return status === 'published' ? <Chip>Published</Chip> : <Chip tone="neutral">Draft</Chip>;
}

const countSteps = (count: number) => `${count} ${count === 1 ? 'step' : 'steps'}`;

interface ProcessesContentProps {
  profile: StaffProfile;
  processes: ClearanceProcess[];
  onView: (id: string) => void;
  /** Left out where officers cannot make copies: the API keeps copies to the Registry. */
  onDuplicate?: (process: ClearanceProcess) => void;
}

export default function ProcessesContent({ profile, processes, onView, onDuplicate }: ProcessesContentProps) {
  return (
    <PageBody className="gap-6">
      <header className="flex max-w-[720px] flex-col gap-2">
        <p className="text-[12px] font-semibold uppercase leading-[15px] text-[#15803D]">
          {placeLine(profile)}
        </p>
        <h1 className="font-jakarta text-[32px] font-bold leading-10 text-[#13241A]">Clearance Processes</h1>
        <p className="text-[15px] leading-[18px] text-[#5E7165]">
          See how every clearance is set up. {onDuplicate ? 'You can view any process and make your own copy, but only the Registry Admin can edit or publish the original.' : 'You can view any process, but only the Registry Admin can edit or publish it.'}
        </p>
      </header>

            <div className="flex items-center gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3.5">
        <Lock14GreenIcon className="shrink-0" />
        <div className="flex flex-col gap-0.5">
          <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">Read-only for officers</p>
          <p className="text-[13px] leading-4 text-[#5E7165]">{onDuplicate ? 'Processes are locked. Open one to review it, or duplicate it to start your own draft.' : 'Processes are locked. Open one to review it.'}</p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <div role="table" aria-label="Clearance processes" className="min-w-[1121px]">
            <div role="row" className={`${GRID} h-12 bg-[#F7FBF8]`}>
              {['CLEARANCE', 'UNIT', 'STEPS', 'STATUS'].map((label) => (
                <span key={label} role="columnheader" className={HEAD}>
                  {label}
                </span>
              ))}
              <span role="columnheader" className="sr-only">
                Actions
              </span>
            </div>
            {processes.map((process) => (
              <div key={process.id} role="row" className={`${GRID} h-[78px] border-t border-[#E2EBE5] transition-colors hover:bg-[#FBFDFC]`}>
                <div role="cell" className="flex min-w-0 flex-col gap-0.5 pr-4">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-[15px] font-semibold leading-[18px] text-[#13241A]">{process.name}</span>
                    {process.status === 'published' && <Lock14Icon className="shrink-0" />}
                  </span>
                  <span className="truncate text-[13px] leading-4 text-[#5E7165]">Reviewing officer: {process.officer}</span>
                </div>
                <span role="cell" className="text-[14px] leading-[17px] text-[#13241A]">
                  {process.unit}
                </span>
                <span role="cell" className="text-[14px] leading-[17px] text-[#13241A]">
                  {countSteps(process.stepCount ?? process.steps.length)}
                </span>
                <span role="cell">
                  <StatusChip status={process.status} />
                </span>
                <div role="cell" className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" aria-label={`View ${process.name}`} onClick={() => onView(process.id)}>
                    View
                  </Button>
                  {onDuplicate && (
                    <Button variant="outline" size="sm" aria-label={`Duplicate ${process.name}`} onClick={() => onDuplicate(process)}>
                      Duplicate
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="border-t border-[#E2EBE5] px-6 py-4 text-[13px] leading-4 text-[#5E7165]">
          Showing {processes.length} of {processes.length} clearances
        </p>
      </Card>
    </PageBody>
  );
}

interface ProcessDetailContentProps {
  process: ClearanceProcess;
  onBack: () => void;
  onDuplicate?: () => void;
}

export function ProcessDetailContent({ process, onBack, onDuplicate }: ProcessDetailContentProps) {
  const published = process.status === 'published';
  const summary = [
    ['Steps', String(process.steps.length)],
    ['Documents', String(process.documentCount ?? process.steps.length)],
    ...(published
      ? [
          ['Opens', process.opens ?? 'Immediately'],
          ['Reviewing officer', process.officer],
          ['Students in progress', String(process.studentsInProgress)],
        ]
      : [['Reviewing officer', process.officer]]),
  ];

  return (
    <PageBody className="gap-5">
      <button
        type="button"
        onClick={onBack}
        className="w-fit cursor-pointer rounded-sm text-[13px] font-semibold leading-4 text-[#15803D] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        ← Back to Clearance Processes
      </button>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2EBE5] bg-white p-6">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-jakarta text-[26px] font-bold leading-[33px] text-[#13241A]">{process.name}</h1>
            <StatusChip status={process.status} />
            {published && (
              <Chip tone="neutral">
                <Lock14Icon />
                Read-only
              </Chip>
            )}
          </div>
          <p className="text-[14px] leading-[17px] text-[#5E7165]">
            {process.unit} · Reviewing officer: {process.officer}
            {process.lastPublished && ` · Last published ${process.lastPublished}`}
          </p>
        </div>
        {onDuplicate && (
          <Button size="sm" onClick={onDuplicate}>
            Duplicate clearance
          </Button>
        )}
      </section>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Steps</h2>
            <p className="text-[13px] leading-4 text-[#5E7165]">Students complete these in order. Officers can read every detail but cannot change them.</p>
          </div>
          {process.steps.map((step, index) => (
            <article key={step.id} className="flex items-start gap-4 rounded-2xl border border-[#E2EBE5] bg-white p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[14px] font-bold leading-[17px] text-[#15803D]">{index + 1}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[16px] font-semibold leading-[19px] text-[#13241A]">{step.title}</h3>
                  <Chip tone="neutral">Required</Chip>
                </div>
                <p className="text-[13px] leading-4 text-[#5E7165]">{step.requirement}</p>
                {step.instructions && <p className="text-[13px] leading-4 text-[#13241A]">{step.instructions}</p>}
                {step.sample && (
                  <span className="flex h-[34px] w-fit max-w-full items-center gap-2 rounded-[10px] border border-[#E2EBE5] bg-[#F7FBF8] px-3">
                    <span className="text-[12px] font-semibold leading-[15px] text-[#5E7165]">Sample</span>
                    <span className="truncate text-[13px] leading-4 text-[#13241A]">{step.sample}</span>
                  </span>
                )}
              </div>
              {published && <Lock14Icon className="shrink-0" />}
            </article>
          ))}
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3.5 xl:w-[355px]">
          <Card className="flex flex-col gap-3.5 p-[22px]">
            <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">Process summary</h2>
            {summary.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 text-[13px] leading-4">
                <span className="text-[#5E7165]">{label}</span>
                <span className="text-right font-semibold text-[#13241A]">{value}</span>
              </div>
            ))}
          </Card>
          {published && (
            <div className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
              <Lock14GreenIcon className="shrink-0" />
              <p className="text-[13px] leading-4 text-[#5E7165]">This process is locked. Only the Registry Admin can edit or publish it.{onDuplicate && ' Duplicate it to make your own draft.'}</p>
            </div>
          )}
        </div>
      </div>
    </PageBody>
  );
}
