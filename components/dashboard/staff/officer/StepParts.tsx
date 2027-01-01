import React from 'react';
import { ArrowLeftIcon, Check12Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Chip, type ChipTone } from '@/components/dashboard/staff/shared/StaffUI';
import type { StepStatus, StudentRecord } from '@/data/staffOfficer';

export function BackLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-fit cursor-pointer items-center gap-2 rounded-sm text-[14px] font-semibold leading-[17px] text-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
    >
      <ArrowLeftIcon className="transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
      {children}
    </button>
  );
}

/** "Yesterday" as it reads inside a sentence. Dates keep their capital. */
export const inSentence = (text = '') => text.charAt(0).toLowerCase() + text.slice(1);

export function StepDot({ status }: { status: StepStatus }) {
  if (status === 'approved') {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
        <Check12Icon />
      </span>
    );
  }
  const border = { in_review: 'border-[#16A34A]', returned: 'border-[#B42318]', not_started: 'border-[#C9D8CE]' }[status];
  return <span className={`h-5 w-5 shrink-0 rounded-full border ${border}`} />;
}

export const STEP_TEXT: Record<StepStatus, string> = {
  approved: 'text-[#15803D]',
  in_review: 'text-[#5E7165]',
  returned: 'text-[#B42318]',
  not_started: 'text-[#5E7165]',
};

/** Overall state of one clearance, worked out from its steps. */
export function clearanceChip(steps: { status: StepStatus }[]): { label: string; tone: ChipTone } {
  if (steps.length > 0 && steps.every((step) => step.status === 'approved')) return { label: 'Cleared', tone: 'solid' };
  if (steps.every((step) => step.status === 'not_started')) return { label: 'Not started', tone: 'neutral' };
  if (steps.some((step) => step.status === 'returned') && !steps.some((step) => step.status === 'in_review')) return { label: 'Returned', tone: 'danger' };
  return { label: 'In progress', tone: 'outline' };
}

export function StudentHeader({ student, chip, action }: { student: StudentRecord; chip: { label: string; tone: ChipTone }; action: React.ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-[#E2EBE5] bg-white p-6">
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={student.name} src={student.avatar} size={64} />
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">{student.name}</h1>
            <Chip tone={chip.tone}>{chip.label}</Chip>
          </div>
          <p className="text-[14px] leading-[17px] text-[#5E7165]">
            {[student.matric, student.department, student.level ? `${student.level} level` : ''].filter(Boolean).join(' · ')}
          </p>
          <p className="break-words text-[13px] leading-4 text-[#5E7165]">
            {student.email} · {student.registered ? `Registered ${student.registered}` : 'Not registered yet'}
          </p>
        </div>
      </div>
      {action}
    </section>
  );
}
