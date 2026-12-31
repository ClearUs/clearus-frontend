'use client';

import React, { useState } from 'react';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, RoundMark } from '@/components/dashboard/student/shared/StudentUI';
import { documentName, type VaultDocument } from '@/data/studentVault';
import { reasonOf } from '@/lib/live/api';

export default function DocumentRemoveModal({ document }: { document: VaultDocument }) {
  const { live, closeDialog, removeDocument, showToast } = useStudentPortal();
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    if (live) {
      setBusy(true);
      try {
        await live.remove(document.id);
      } catch (error) {
        setBusy(false);
        return showToast({ tone: 'error', title: 'The document was not removed', body: reasonOf(error) });
      }
    } else removeDocument(document.id);
    closeDialog();
    showToast({ tone: 'success', title: 'Document removed', body: `${documentName(document)} was deleted from your vault.` });
  };
  return (
    <ConfirmDialog
      mark={<RoundMark icon="trash" tone="red" />}
      title="Remove this document?"
      message={`${documentName(document)} will be deleted from your vault. You can upload it again at any time.`}
      onClose={closeDialog}
      actions={
        <>
          <ActionButton variant="outline" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton variant="danger" disabled={busy} onClick={remove}>
            Remove
          </ActionButton>
        </>
      }
    />
  );
}
