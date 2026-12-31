'use client';

import React from 'react';
import type { ClearanceItem, ClearanceStatus, ClearanceStep } from '@/data/studentClearances';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FOCUS, LinkButton, Panel, StatusBadge, StatusMark, type BadgeTone, type MarkKind } from '@/components/dashboard/student/shared/StudentUI';

const STATUS: Record<ClearanceStatus, { badge: string; tone: BadgeTone; mark: MarkKind }> = {
  approved: { badge: 'Approved', tone: 'soft', mark: 'done' },
  action_required: { badge: 'Action required', tone: 'solid', mark: 'number' },
  ready: { badge: 'Ready to start', tone: 'solid', mark: 'number' },
  in_review: { badge: 'In review', tone: 'soft', mark: 'review' },
  returned: { badge: 'Returned', tone: 'danger', mark: 'returned' },
  hold: { badge: 'On hold', tone: 'danger', mark: 'returned' },
  paused: { badge: 'Paused', tone: 'muted', mark: 'locked' },
  locked: { badge: 'Locked', tone: 'muted', mark: 'locked' },
  closed: { badge: 'Closed', tone: 'muted', mark: 'locked' },
};

const NOTE_COLOR = { green: 'text-[#15803D]', grey: 'text-[#8A9A90]', red: 'text-[#B42318]', amber: 'text-[#B54708]' };

export function ClearanceMark({ clearance }: { clearance: ClearanceItem }) {
  return <StatusMark kind={STATUS[clearance.status].mark} number={clearance.number} />;
}

export function ClearanceBadge({ status }: { status: ClearanceStatus }) {
  return <StatusBadge tone={STATUS[status].tone}>{STATUS[status].badge}</StatusBadge>;
}

/** Mark, name, office and progress: the top line of every clearance card. */
export function ClearanceHeader({ clearance, children }: { clearance: ClearanceItem; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 max-sm:gap-3">
      <ClearanceMark clearance={clearance} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 className={cx('font-jakarta text-[16px] font-bold leading-6', clearance.status === 'locked' ? 'text-[#5E7165]' : 'text-[#13241A]')}>{clearance.title}</h3>
          <ClearanceBadge status={clearance.status} />
        </div>
        <p className="text-[13px] leading-5 text-[#5E7165]">
          {[clearance.department, clearance.officer].filter(Boolean).join(' · ')}
        </p>
        <p className={cx('text-[13px] leading-5 sm:hidden', NOTE_COLOR[clearance.progressTone])}>{clearance.progressNote}</p>
      </div>
      {children ?? <span className={cx('shrink-0 text-[13px] leading-5 max-sm:hidden', NOTE_COLOR[clearance.progressTone])}>{clearance.progressNote}</span>}
    </div>
  );
}

const stepMark = (step: ClearanceStep, overview: boolean): MarkKind => {
  if (step.status === 'pending' || step.status === 'paused') return 'file';
  if (step.status === 'approved' || overview) return 'fileDone';
  if (step.status === 'in_review') return 'review';
  return step.status === 'returned' ? 'returned' : 'locked';
};

interface StepRowProps {
  clearance: ClearanceItem;
  step: ClearanceStep;
  /** The dashboard shows shorter notes. */
  overview?: boolean;
}

export function StepRow({ clearance, step, overview = false }: StepRowProps) {
  const { openClearance, openDialog, openDocument } = useStudentPortal();
  const upload = () => openDialog({ type: 'upload', clearanceId: clearance.id, stepId: step.id });
  const locked = step.status === 'locked';
  const note = step.fileName
    ? `${step.fileName} · Uploaded ${step.uploadedOn}`
    : step.status === 'paused'
      ? 'Paused after the deadline'
      : step.status === 'closed'
        ? 'Nothing more can be handed in'
      : overview || step.signOff || step.hint.includes('5 MB')
        ? step.hint
        : `${step.hint} · up to 5 MB`;

  return (
    <li className="flex items-center gap-3 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 py-3 max-sm:flex-wrap">
      <StatusMark size={36} kind={stepMark(step, overview)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => openClearance(clearance.id, step.id)}
          className={cx(
            'w-fit cursor-pointer rounded-sm text-left text-[14px] font-medium leading-[22px] underline-offset-2',
            FOCUS,
            'text-[#15803D] underline'
          )}
        >
          {step.name}
        </button>
        <span className={cx('break-words text-[13px] leading-5', locked ? 'text-[#8A9A90]' : 'text-[#5E7165]')}>{note}</span>
        {step.returned && (
          <span className={cx('text-[13px]', overview ? 'leading-5 text-[#5E7165]' : 'max-w-[454px] leading-4 text-[#B42318]')}>
            {step.returned.by} · {step.returned.date}: {step.returned.reason}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2.5 max-sm:w-full max-sm:pl-12">
        {step.status === 'pending' && (
          <ActionButton size="sm" onClick={upload}>
            Add document
            <Icon name="send" size={15.5} className="-m-px" />
          </ActionButton>
        )}
        {step.status === 'returned' && (
          <>
            <StatusBadge tone="danger">Returned</StatusBadge>
            <ActionButton size="sm" onClick={upload}>
              Resubmit
              <Icon name="send" size={15.5} className="-m-px" />
            </ActionButton>
          </>
        )}
        {step.status === 'in_review' && <StatusBadge tone="soft">In review</StatusBadge>}
        {step.status === 'locked' && <StatusBadge tone="muted">Locked</StatusBadge>}
        {step.status === 'paused' && <StatusBadge tone="muted">Paused</StatusBadge>}
        {step.status === 'closed' && <StatusBadge tone="muted">Closed</StatusBadge>}
        {step.status === 'approved' && (
          <span className="flex items-center gap-4">
            <span className="text-[13px] leading-5 text-[#15803D]">Approved {step.approvedOn}</span>
            {!overview && step.fileName && (
              <LinkButton className="text-[13px] leading-4" onClick={() => openDocument(step.documentId ?? step.fileName!)}>
                View document
              </LinkButton>
            )}
          </span>
        )}
      </div>
    </li>
  );
}

/* ─── Side cards ─── */

export function AboutClearance({ clearance }: { clearance: ClearanceItem }) {
  // A closed clearance has no officer, review time or closing date left to show.
  const rows =
    clearance.status === 'closed'
      ? [['Office', clearance.department]]
      : [
          ['Office', clearance.department],
          ['Officer', clearance.officer],
          ...(clearance.approvedOn ? [['Approved', clearance.approvedOn]] : [['Review time', clearance.reviewTime], ['Closes', clearance.closesOn]]),
        ].filter(([, value]) => value);
  return (
    <Panel className="flex flex-col gap-3.5">
      <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">About this clearance</h2>
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <span className="text-[13px] leading-4 text-[#5E7165]">{label}</span>
          <span className="text-right text-[14px] font-medium leading-[17px] text-[#13241A]">{value}</span>
        </div>
      ))}
    </Panel>
  );
}

export function ClearanceHelp({ clearance, stepId }: { clearance: ClearanceItem; stepId?: string }) {
  const { live, openDialog } = useStudentPortal();
  // A closed clearance has no officer any more, and some offices have no address to write to.
  if (clearance.status === 'closed' || (live && !clearance.officerEmail)) {
    return (
      <Panel className="flex flex-col gap-2.5">
        <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">Need help with this clearance?</h2>
        <ActionButton variant="outline" className="h-[39px] w-full" onClick={() => openDialog({ type: 'registry' })}>
          Contact the Registry
        </ActionButton>
      </Panel>
    );
  }
  return (
    <Panel className="flex flex-col gap-2.5">
      <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">Need help with this clearance?</h2>
      <p className="text-[13px] leading-4 text-[#5E7165]">Message the officer if you are unsure what to upload.</p>
      <ActionButton variant="outline" className="h-[39px] w-full" onClick={() => openDialog({ type: 'message', clearanceId: clearance.id, stepId })}>
        Message {clearance.officer}
      </ActionButton>
    </Panel>
  );
}
