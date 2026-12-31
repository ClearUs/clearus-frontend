'use client';

import React, { useId, useState } from 'react';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FormDialog } from '@/components/dashboard/student/shared/StudentUI';
import type { VaultDocument } from '@/data/studentVault';
import { reasonOf } from '@/lib/live/api';

export default function DocumentDetailsModal({ document }: { document: VaultDocument }) {
  const { live, closeDialog, renameDocument, showToast } = useStudentPortal();
  const [title, setTitle] = useState(document.title ?? document.fileName.replace(/\.\w+$/, '').replaceAll('_', ' '));
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const id = useId();

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return setError(true);
    if (live) {
      setSaving(true);
      try {
        await live.rename(document.id, title.trim());
      } catch (problem) {
        setSaving(false);
        return showToast({ tone: 'error', title: 'The title was not saved', body: reasonOf(problem) });
      }
    } else renameDocument(document.id, title.trim());
    closeDialog();
    showToast({ tone: 'success', title: 'Document renamed', body: 'Your new title now shows in your vault and on your steps.' });
  };

  const facts = [
    ['Original file name', document.fileName],
    ['Uploaded', document.uploadedAt],
    ['File', `${document.type} · ${document.size}`],
    ['Used in', document.usedIn],
  ];

  return (
    <FormDialog
      icon="edit"
      title="Document details"
      subtitle="Change the title. Your original file stays unchanged."
      onClose={closeDialog}
      bodyClassName="gap-5"
      footer={
        <>
          <ActionButton variant="ghost" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton type="submit" disabled={error || saving} form={`${id}-form`} className="bg-[#15803D] hover:bg-[#14532D]">
            Save changes
          </ActionButton>
        </>
      }
    >
      <form id={`${id}-form`} onSubmit={save} noValidate className="flex flex-col gap-2">
        <label htmlFor={id} className="text-[14px] font-medium leading-[22px] text-[#13241A]">
          Document title
        </label>
        <input
          id={id}
          data-autofocus
          value={title}
          maxLength={80}
          placeholder="e.g. Department handover form"
          aria-invalid={error}
          aria-describedby={`${id}-note`}
          onChange={(event) => {
            setTitle(event.target.value);
            setError(false);
          }}
          className={cx(
            'h-12 w-full rounded-xl border-[1.5px] bg-white px-4 text-[14px] leading-[22px] text-[#13241A] outline-none placeholder:text-[#8A9A90]',
            error ? 'border-[#B42318]' : 'border-[#C9D8CE] focus:border-[#16A34A]'
          )}
        />
        <p id={`${id}-note`} role={error ? 'alert' : undefined} className={cx('text-[13px] leading-5', error ? 'text-[#B42318]' : 'text-[#5E7165]')}>
          {error ? 'Enter a title for this document.' : 'Shown in your vault and on your clearance steps.'}
        </p>
      </form>
      <dl className="rounded-xl border border-[#E2EBE5] bg-[#F7FBF8]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-center gap-4 border-b border-[#E2EBE5] px-4 py-3 last:border-b-0">
            <dt className="w-[140px] shrink-0 text-[12px] font-semibold leading-4 text-[#5E7165] max-sm:w-[104px]">{label}</dt>
            <dd className="min-w-0 break-words text-[14px] font-medium leading-[22px] text-[#13241A]">{value}</dd>
          </div>
        ))}
      </dl>
    </FormDialog>
  );
}
