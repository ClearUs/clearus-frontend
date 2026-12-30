'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, RoundMark } from '@/components/dashboard/student/shared/StudentUI';
import { authPath } from '@/lib/authPaths';

/** Ends the session, then shows the "signed out" page. */
export function useSignOut() {
  const router = useRouter();
  const { institution } = useStudentPortal();
  const [leaving, setLeaving] = useState(false);
  const signOut = async () => {
    setLeaving(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push(authPath(institution.code, 'student', 'signed-out'));
    }
  };
  return { leaving, signOut };
}

export default function SignOutConfirmModal() {
  const { preview, closeDialog } = useStudentPortal();
  const { leaving, signOut } = useSignOut();
  return (
    <ConfirmDialog
      mark={<RoundMark icon="logout" />}
      title="Sign out of ClearUs?"
      message="Your progress is saved. You can sign back in at any time."
      onClose={closeDialog}
      actions={
        <>
          <ActionButton variant="outline" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton disabled={leaving} onClick={preview ? closeDialog : signOut}>
            {leaving ? 'Signing out…' : 'Sign out'}
          </ActionButton>
        </>
      }
    />
  );
}
