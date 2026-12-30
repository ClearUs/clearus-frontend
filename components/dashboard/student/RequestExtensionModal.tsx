'use client';

import React, { useId, useRef, useState } from 'react';
import { FILE_TYPES, FileProblem, fileProblems } from '@/components/dashboard/student/shared/AttachFile';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FieldLabel, FOCUS, FormDialog, SelectField, TextArea } from '@/components/dashboard/student/shared/StudentUI';

const REASONS = ['Medical reasons', 'Waiting for a document', 'Payment delay', 'Family emergency', 'Other'];
const EARLIEST = '2026-12-01';

export default function RequestExtensionModal() {
  const { closeDialog, showToast } = useStudentPortal();
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('2026-12-15');
  const [details, setDetails] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const dateId = useId();
  const problems = file ? fileProblems(file) : [];
  const ready = reason !== '' && date >= EARLIEST && details.trim() !== '' && problems.length === 0;
  const shownDate = date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Choose a date';

  return (
    <FormDialog
      icon="clock"
      title="Request a deadline extension"
      subtitle="The Registry reviews requests within 2 working days."
      width={560}
      onClose={closeDialog}
      footer={
        <>
          <ActionButton variant="ghost" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton
            disabled={!ready}
            onClick={() => {
              closeDialog();
              showToast({ tone: 'success', title: 'Request sent', body: 'The Registry will reply within 2 working days.' });
            }}
          >
            Submit request
          </ActionButton>
        </>
      }
    >
      <p className="flex items-center gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-3 text-[14px] font-medium leading-[22px] text-[#13241A]">
        <Icon name="clock" size={18} className="text-[#15803D]" />
        Current deadline: 30 Nov 2026
      </p>
      <SelectField label="Reason" value={reason} onChange={setReason} options={REASONS} placeholder="Choose a reason" />
      <FieldLabel label="Requested new date" htmlFor={dateId}>
        <span className="relative flex h-12 items-center justify-between rounded-xl border border-[#C9D8CE] bg-white px-3.5 transition-colors focus-within:border-[#16A34A] focus-within:ring-1 focus-within:ring-[#16A34A]">
          <span aria-hidden="true" className="text-[14px] font-medium leading-[22px] text-[#13241A]">{shownDate}</span>
          <Icon name="calendar" size={16} className="text-[#8A9A90]" />
          <input
            id={dateId}
            type="date"
            min={EARLIEST}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            onClick={(event) => event.currentTarget.showPicker?.()}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </span>
      </FieldLabel>
      <TextArea label="Explain your situation" value={details} onChange={setDetails} height={100} placeholder="Tell the Registry why you need more time…" />
      <button
        type="button"
        onClick={() => picker.current?.click()}
        className={cx('flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3.5 text-left text-[#15803D] transition-colors hover:border-[#16A34A]', FOCUS)}
      >
        <Icon name="upload" />
        <span className="flex min-w-0 flex-col gap-px">
          <span className="truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{file ? file.name : 'Attach a supporting document (optional)'}</span>
          <span className="text-[13px] leading-5 text-[#5E7165]">Medical letter, receipt or official note · PDF, JPG, PNG</span>
        </span>
      </button>
      {problems.map((problem) => (
        <FileProblem key={problem}>{problem}</FileProblem>
      ))}
      <input ref={picker} type="file" accept={FILE_TYPES} aria-label="Attach a supporting document" className="hidden" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
    </FormDialog>
  );
}
