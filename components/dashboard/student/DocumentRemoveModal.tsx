'use client';

import React from 'react';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, RoundMark } from '@/components/dashboard/student/shared/StudentUI';
import { documentName, type VaultDocument } from '@/data/studentVault';

export default function DocumentRemoveModal({ document }: { document: VaultDocument }) {
  const { closeDialog, removeDocument, showToast } = useStudentPortal();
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
          <ActionButton
            variant="danger"
            onClick={() => {
              removeDocument(document.id);
              closeDialog();
              showToast({ tone: 'success', title: 'Document removed', body: `${documentName(document)} was deleted from your vault.` });
            }}
          >
            Remove
          </ActionButton>
        </>
      }
    />
  );
}
