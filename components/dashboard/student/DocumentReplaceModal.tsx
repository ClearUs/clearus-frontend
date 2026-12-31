'use client';

import React, { useRef, useState } from 'react';
import { FILE_TYPES, FileProblem, fileProblems } from '@/components/dashboard/student/shared/AttachFile';
import { useStudentPortal, timeStamp } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, RoundMark } from '@/components/dashboard/student/shared/StudentUI';
import { formatBytes, type VaultDocument } from '@/data/studentVault';
import { clientSubmitClearanceStep, uploadVaultAsset } from '@/lib/api';

export default function DocumentReplaceModal({ document }: { document: VaultDocument }) {
  const { clearances, addDocument, removeDocument, submitStep, closeDialog, showToast } = useStudentPortal();
  const input = useRef<HTMLInputElement>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const replace = async (file: File) => {
    const found = fileProblems(file);
    setProblems(found);
    if (found.length > 0) return;
    setBusy(true);
    try {
      const asset = await uploadVaultAsset(file);
      const type = (file.name.split('.').pop() ?? '').toUpperCase().replace('JPEG', 'JPG');
      const clearance = clearances.find((item) => item.steps.some((step) => step.fileName === document.fileName && step.status !== 'closed'));
      const step = clearance?.steps.find((item) => item.fileName === document.fileName && item.status !== 'closed');
      if (clearance && step) {
        await clientSubmitClearanceStep(step.id, asset.id);
        submitStep({ clearanceId: clearance.id, stepId: step.id, fileName: file.name, type, size: formatBytes(file.size) });
      }
      removeDocument(document.id);
      addDocument({ ...document, id: asset.id, title: undefined, fileName: file.name, type, size: formatBytes(file.size), sizeBytes: file.size, uploadedAt: timeStamp(), status: 'in_review' });
      closeDialog();
      showToast({ tone: 'success', title: 'Document uploaded', body: `${file.name} was sent for review.` });
    } catch {
      setBusy(false);
      showToast({ tone: 'error', title: 'Upload failed', body: 'Check your connection and try again.' });
    }
  };

  return (
    <ConfirmDialog
      mark={<RoundMark icon="refresh" />}
      title="Replace this document?"
      message="The current file goes back to the officer for review and this step returns to In review."
      onClose={closeDialog}
      actions={
        <>
          <ActionButton variant="outline" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton disabled={busy} onClick={() => input.current?.click()}>
            {busy ? 'Uploading…' : 'Replace file'}
          </ActionButton>
        </>
      }
    >
      {problems.map((problem) => (
        <FileProblem key={problem}>{problem}</FileProblem>
      ))}
      <input
        ref={input}
        type="file"
        accept={FILE_TYPES}
        aria-label="Choose the new file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) replace(file);
        }}
      />
    </ConfirmDialog>
  );
}
