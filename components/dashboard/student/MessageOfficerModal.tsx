'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AttachFile, fileProblems } from '@/components/dashboard/student/shared/AttachFile';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { HELP_EMAIL, openEmail } from '@/lib/live/api';
import { ActionButton, FormDialog, TextArea } from '@/components/dashboard/student/shared/StudentUI';

export default function MessageOfficerModal({ clearanceId, stepId }: { clearanceId: string; stepId?: string }) {
  const { live, clearances, closeDialog, showToast } = useStudentPortal();
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const clearance = clearances.find((item) => item.id === clearanceId);
  if (!clearance) return null;
  const step = clearance.steps.find((item) => item.id === stepId) ?? clearance.steps.find((item) => item.status !== 'approved') ?? clearance.steps[0];
  const ready = message.trim() !== '' && (!file || fileProblems(file).length === 0);

  return (
    <FormDialog
      icon="mail"
      title="Message the officer"
      subtitle={`About: ${clearance.title}${step ? ` · ${step.name}` : ''}`}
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
              if (live) {
                openEmail(clearance.officerEmail ?? HELP_EMAIL, `${clearance.title}${step ? ` · ${step.name}` : ''}`, message.trim());
                return showToast({ tone: 'info', title: 'Send it from your email app', body: 'Your message is ready there.' });
              }
              showToast({ tone: 'success', title: 'Message sent', body: `${clearance.officer} will reply by email.` });
            }}
          >
            Send message
          </ActionButton>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 py-3">
        {!live && <Image src="/images/staff/head-of-department.webp" width={36} height={36} alt="" className="h-9 w-9 rounded-full object-cover" />}
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-[12px] font-semibold leading-4 text-[#8A9A90]">To</span>
          <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{clearance.officer}</span>
          <span className="text-[13px] leading-5 text-[#5E7165]">{clearance.department}</span>
        </div>
        <Icon name="lock" size={16} className="text-[#8A9A90]" />
      </div>
      <TextArea label="Message" value={message} onChange={setMessage} height={120} placeholder="Ask about the returned form or what needs to change…" data-autofocus />
      {!live && <AttachFile file={file} onChange={setFile} />}
    </FormDialog>
  );
}
