'use client';

import React from 'react';
import { Lock18Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, CardTitle, Chip, PageBody } from '@/components/dashboard/staff/shared/StaffUI';
import { BackLink, STEP_TEXT, StepDot, StudentHeader, clearanceChip, inSentence } from '@/components/dashboard/staff/officer/StepParts';
import { STEP_STATUS_LABEL, clearanceNameOf, type ClearanceStep, type Reviewer, type StudentRecord, type Submission } from '@/data/staffOfficer';

interface ClearanceSessionContentProps {
  profile: Reviewer;
  /** Full unit name. Set when an admin looks in: they can open steps but not decide them. */
  oversightUnit?: string;
  student: StudentRecord;
  submission: Submission;
  onBack: () => void;
  onViewStudent: () => void;
  onReview: (stepId: string) => void;
}

function stepDetail(step: ClearanceStep) {
  // A step an officer only signs has no file.
  const line = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');
  if (step.status === 'approved') return line(step.fileName, `Approved ${step.decided}`);
  if (step.status === 'returned') return line(step.fileName, `Returned ${step.decided}`);
  if (step.status === 'in_review') return line(step.fileName, step.fileSize, `Submitted ${inSentence(step.submitted)}`);
  return 'Not submitted yet';
}

export default function ClearanceSessionContent({ profile, oversightUnit, student, submission, onBack, onViewStudent, onReview }: ClearanceSessionContentProps) {
  const waiting = submission.steps.filter((step) => step.status === 'in_review').length;
  const chip = waiting > 0 ? ({ label: 'In review', tone: 'outline' } as const) : clearanceChip(submission.steps);
  const submitted = submission.steps.filter((step) => step.status !== 'not_started').length;
  const summary = [
    ...(oversightUnit ? [['Unit', oversightUnit]] : []),
    ['Steps submitted', `${submitted} of ${submission.steps.length}`],
    ['Waiting for review', String(waiting)],
    ['Waiting since', waiting > 0 ? submission.waiting : '—'],
    ['Reviewing officer', profile.name],
  ];

  return (
    <PageBody className="gap-6">
      <BackLink onClick={onBack}>Back to Clearance Queue</BackLink>
      <StudentHeader
        student={student}
        chip={chip}
        action={
          <Button variant="outline" onClick={onViewStudent}>
            View student
          </Button>
        }
      />

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[#E2EBE5] p-[18px]">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">{clearanceNameOf(profile, submission)}</h2>
              <p className="text-[12px] leading-[15px] text-[#5E7165]">Reviewing officer: {profile.name}</p>
            </div>
            <Chip tone={chip.tone}>{chip.label}</Chip>
          </div>
          {submission.steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3 border-b border-[#E2EBE5] px-[18px] py-3 last:border-b-0">
              <StepDot status={step.status} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">{step.title}</p>
                <p className="break-words text-[12px] leading-[15px] text-[#5E7165]">{stepDetail(step)}</p>
                {step.returnReason && <p className="text-[12px] leading-[15px] text-[#B42318]">{step.returnReason}</p>}
              </div>
              {step.status === 'in_review' ? (
                <div className="flex shrink-0 items-center gap-2.5">
                  <Chip className="h-[23px]! text-[11px]! leading-[13px]!">In review</Chip>
                  <Button variant="outline" onClick={() => onReview(step.id)}>
                    {oversightUnit ? 'View' : 'Review'}
                  </Button>
                </div>
              ) : (
                <span className={`shrink-0 text-[13px] leading-4 ${STEP_TEXT[step.status]}`}>{STEP_STATUS_LABEL[step.status]}</span>
              )}
            </div>
          ))}
        </Card>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[360px]">
          <Card className="flex flex-col gap-3.5 p-[21px]">
            <CardTitle>This clearance</CardTitle>
            <dl className="flex flex-col gap-3.5">
              {summary.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 text-[13px] leading-4">
                  <dt className="text-[#5E7165]">{label}</dt>
                  <dd className="text-right font-semibold text-[#13241A]">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <div className="flex gap-2.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <Lock18Icon className="shrink-0" />
            <p className="text-[12px] leading-[18px] text-[#33463A]">
              {oversightUnit
                ? `View only. You oversee every unit. Only the reviewing officer, ${profile.name}, can approve or return these steps.`
                : 'Open each document to approve it or return it with a reason. When every step is approved, this clearance is cleared and the next one unlocks.'}
            </p>
          </div>
        </div>
      </div>
    </PageBody>
  );
}
