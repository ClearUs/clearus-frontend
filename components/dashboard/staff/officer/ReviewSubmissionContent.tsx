'use client';

import React, { useState } from 'react';
import { Check12Icon, File20Icon, Lock14DocIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Button, Card, Chip, PageBody } from '@/components/dashboard/staff/shared/StaffUI';
import StoredFile from '@/components/dashboard/StoredFile';
import { BackLink, STEP_TEXT, inSentence } from '@/components/dashboard/staff/officer/StepParts';
import { SESSION_LABEL, STEP_STATUS_LABEL, checklistFor, clearanceNameOf, type ClearanceStep, type Reviewer, type StudentRecord, type Submission } from '@/data/staffOfficer';

interface ReviewSubmissionContentProps {
  profile: Reviewer;
  /** Short unit name. Set when an admin looks in: they can read the document but not decide. */
  oversightUnit?: string;
  student: StudentRecord;
  submission: Submission;
  step: ClearanceStep;
  onBack: () => void;
  onApprove?: () => void;
  onReturn?: () => void;
  /** Real submissions: saves the student's file. */
  onDownload?: () => void;
  /** A decision is being saved. */
  busy?: boolean;
}

const CARD_TITLE = 'font-jakarta text-[16px] font-bold leading-5 text-[#13241A]';

const STATUS_TONE = { approved: 'outline', in_review: 'outline', returned: 'danger', not_started: 'neutral' } as const;

export default function ReviewSubmissionContent({ profile, oversightUnit, student, submission, step, onBack, onApprove, onReturn, onDownload, busy }: ReviewSubmissionContentProps) {
  const [zoomed, setZoomed] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);

  const signOff = step.kind === 'signoff';
  const clearance = clearanceNameOf(profile, submission);
  const submitted = inSentence(step.submitted ?? step.decided);
  const hasFile = !onDownload || !!step.asset;
  const badge = <Chip tone={STATUS_TONE[step.status]} className={step.status === 'returned' ? '' : 'h-[26px]!'}>{STEP_STATUS_LABEL[step.status]}</Chip>;

  const downloadButton = (
    <Button
      variant="outline"
      aria-disabled={!step.fileUrl && !step.asset}
      title={step.fileUrl || step.asset ? undefined : 'This is a sample document, so there is no file to download'}
      onClick={() => (step.asset ? onDownload?.() : step.fileUrl && window.open(step.fileUrl, '_blank', 'noopener'))}
    >
      Download
    </Button>
  );

  return (
    <PageBody className={signOff ? 'gap-6' : 'gap-8'}>
      <div className="flex flex-col gap-6">
        <BackLink onClick={onBack}>{signOff || oversightUnit ? 'Back to Clearance Queue' : 'Back to clearance session'}</BackLink>
        <header className={`flex flex-wrap justify-between gap-4 ${signOff ? 'items-center' : 'items-end'}`}>
          <div className={`flex max-w-[640px] flex-col ${signOff ? 'gap-1.5' : 'gap-2'}`}>
            <p className={`text-[12px] text-[#15803D] ${signOff ? 'font-semibold leading-[15px] tracking-[0.96px]' : 'font-medium leading-3 tracking-[0.72px]'}`}>
              {signOff ? 'REVIEW SUBMISSION · SIGN-OFF STEP' : oversightUnit ? 'REVIEW SUBMISSION · VIEW ONLY' : 'REVIEW SUBMISSION'}
            </p>
            <h1 className={`font-jakarta font-extrabold text-[#13241A] ${signOff ? 'text-[30px] leading-[38px] tracking-[-0.3px]' : 'text-[32px] leading-10 tracking-[-0.32px]'}`}>{step.title}</h1>
            <p className={`text-[15px] text-[#5E7165] ${signOff ? 'leading-[18px]' : 'leading-[22px]'}`}>
              {clearance} · Submitted {submitted}
            </p>
          </div>
          {badge}
        </header>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="flex min-h-[75px] flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE5] px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <File20Icon className="shrink-0" />
              <div className="flex min-w-0 flex-col gap-px">
                <p className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{step.fileName ?? 'No file for this step'}</p>
                <p className="text-[12px] leading-[15px] text-[#5E7165]">
                  {hasFile ? `${step.asset?.type ?? 'PDF'} · ${step.fileSize} · ${signOff ? 'Filled in and signed by the student' : `Uploaded ${submitted}`}` : 'The student asks for your sign-off'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {!signOff && hasFile && (
                <Button variant="outline" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)}>
                  Zoom
                </Button>
              )}
              {hasFile && downloadButton}
            </div>
          </div>

          <div className={`overflow-auto bg-[#F7FBF8] p-3 sm:p-7 ${hasFile ? 'h-[616px]' : ''}`}>
            {!hasFile && <p className="py-10 text-center text-[13px] leading-5 text-[#5E7165]">There is no document to read. Check your own records before you sign off.</p>}
            {hasFile && <div style={{ zoom: zoomed ? 1.4 : 1 }} className="mx-auto h-[560px] w-full max-w-[480px]">
              {step.asset ? <StoredFile key={step.asset.id} id={step.asset.id} url={step.asset.previewUrl} name={step.asset.name} type={step.asset.type} className="h-[560px] w-full rounded-lg border border-[#E2EBE5] bg-white" /> : signOff ? <SignOffPage student={student} /> : <ReceiptPage student={student} step={step} />}
            </div>}
          </div>

          {!signOff && hasFile && (
            <div className="flex min-h-11 items-center gap-2 border-t border-[#E2EBE5] px-5 py-3.5">
              <Lock14DocIcon className="shrink-0" />
              <p className="text-[12px] leading-[15px] text-[#5E7165]">Viewing a copy. The student’s original stays in their vault.</p>
            </div>
          )}
        </Card>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[400px]">
          <Card className="flex flex-col gap-3.5 p-5">
            <div className="flex items-center gap-3">
              <Avatar name={student.name} src={student.avatar} size={48} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 className={CARD_TITLE}>{student.name}</h2>
                <p className="text-[13px] leading-4 text-[#5E7165]">
                  {student.matric}
                  {signOff && student.level > 0 && ` · ${student.level} level`}
                </p>
              </div>
            </div>
            {!signOff &&
              [
                ['Faculty', student.faculty],
                ['Department', student.department],
                ['Level', student.level ? `${student.level} level` : ''],
              ].filter(([, value]) => value).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 text-[13px] leading-4">
                  <span className="text-[#5E7165]">{label}</span>
                  <span className="text-right font-medium text-[#13241A]">{value}</span>
                </div>
              ))}
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className={CARD_TITLE}>What to check</h2>
            {(step.checklist ?? checklistFor(step)).map((item) => {
              const on = checked.includes(item);
              return (
                <label key={item} className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-[19px] text-[#33463A]">
                  <input type="checkbox" checked={on} onChange={() => setChecked(on ? checked.filter((other) => other !== item) : [...checked, item])} className="peer sr-only" />
                  <span aria-hidden="true" className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-lg border text-white transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#16A34A] peer-focus-visible:ring-offset-2 ${on ? 'border-[#16A34A] bg-[#16A34A]' : 'border-[#C9D8CE] bg-white'}`}>
                    {on && <Check12Icon />}
                  </span>
                  {item}
                </label>
              );
            })}
          </Card>

          {!signOff && (
            <Card className="flex flex-col gap-3 p-5">
              <h2 className={CARD_TITLE}>{clearance} · this student</h2>
              {submission.steps.map((item) => (
                <div key={item.id} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${{ approved: 'bg-[#16A34A]', in_review: 'bg-[#15803D]', returned: 'bg-[#B42318]', not_started: 'bg-[#C9D8CE]' }[item.status]}`} />
                  <span className={`flex-1 text-[13px] leading-4 ${item.id === step.id ? 'font-semibold text-[#13241A]' : 'text-[#33463A]'}`}>{item.title}</span>
                  <span className={`text-[12px] leading-[15px] ${STEP_TEXT[item.status]}`}>{STEP_STATUS_LABEL[item.status]}</span>
                </div>
              ))}
            </Card>
          )}

          {oversightUnit && (
            <Card className="flex flex-col gap-3 border-[#16A34A] p-5">
              <h2 className={CARD_TITLE}>View only</h2>
              <p className="text-[13px] leading-[19px] text-[#5E7165]">
                You oversee all units. Only the {oversightUnit} reviewing officer, {profile.name}, can approve or return this step.
              </p>
            </Card>
          )}

          {!oversightUnit && step.status === 'in_review' && step.canReview !== false && (
            <Card className="flex flex-col gap-3 border-[#16A34A] p-5">
              <h2 className={CARD_TITLE}>Your decision</h2>
              <p className="text-[13px] leading-[19px] text-[#5E7165]">
                {signOff
                  ? 'Signing off records your name and the time against this step. Return it if anything is missing.'
                  : 'Approve to move the student to their next step. If something is wrong, return it with a reason and the student can resubmit.'}
              </p>
              <Button disabled={busy} onClick={onApprove}>{signOff ? 'Sign off step' : 'Approve step'}</Button>
              <Button variant="outline" disabled={busy} onClick={onReturn}>
                Return with reason
              </Button>
            </Card>
          )}
        </div>
      </div>
    </PageBody>
  );
}

function PageLine({ label, value, compact }: { label: string; value: string; compact?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 border-b border-[#E2EBE5] text-[13px] leading-4 ${compact ? 'h-[35px] pt-[9px]' : 'h-[37px] pt-2.5'}`}>
      <span className="text-[#5E7165]">{label}</span>
      <span className="truncate font-medium text-[#13241A]">{value}</span>
    </div>
  );
}

const PAGE = 'flex min-h-full flex-col rounded-lg border border-[#E2EBE5] bg-white p-5 sm:p-8';

/** Sample receipt shown until the student's uploaded file is available. */
function ReceiptPage({ student, step }: { student: StudentRecord; step: ClearanceStep }) {
  const faculty = step.id === 'faculty-dues';
  const issuer = faculty ? `Faculty of ${student.faculty}` : 'Bursary & Student Accounts';
  const lines = [
    ['Student', student.name],
    ['Matric no.', student.matric],
    ['Session', SESSION_LABEL],
    ...(faculty ? [['Amount', 'NGN 10,000'], ['Receipt no.', 'ENG/DUES/0048213']] : []),
    ['Date', '24 Oct 2026'],
  ];
  return (
    <div className={`${PAGE} gap-3.5`}>
      <p className="font-jakarta text-[14px] font-bold uppercase leading-[18px] tracking-[0.56px] text-[#13241A]">{issuer}</p>
      <p className="text-[13px] leading-4 text-[#5E7165]">{faculty ? 'Official dues receipt' : step.document}</p>
      {lines.map(([label, value]) => (
        <PageLine key={label} label={label} value={value} />
      ))}
      {faculty && (
        <span className="w-fit rounded-lg border border-[#16A34A] px-3.5 py-2 text-[12px] font-bold leading-[15px] tracking-[0.48px] text-[#16A34A]">PAID · FACULTY ACCOUNTS</span>
      )}
    </div>
  );
}

function SignOffPage({ student }: { student: StudentRecord }) {
  return (
    <div className={`${PAGE} gap-3`}>
      <p className="font-jakarta text-[13px] font-bold uppercase leading-4 tracking-[0.52px] text-[#13241A]">Department of {student.department}</p>
      <p className="text-[13px] leading-4 text-[#5E7165]">Handover and clearance form</p>
      <PageLine compact label="Student" value={student.name} />
      <PageLine compact label="Matric no." value={student.matric} />
      <PageLine compact label="Project supervisor" value="Dr. E. Nwachukwu" />
      <PageLine compact label="Lab equipment returned" value="Yes, all items" />
      <PageLine compact label="Project title" value="Design of a solar crop dryer" />
      <div className="flex gap-5 py-[18px]">
        {['Student signature', 'Supervisor signature'].map((label) => (
          <div key={label} className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="h-[22px] w-[120px] max-w-full rounded bg-[#DCFCE7]" />
            <span className="h-px bg-[#13241A]" />
            <span className="text-[12px] leading-[15px] text-[#5E7165]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
