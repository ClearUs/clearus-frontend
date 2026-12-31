'use client';

import React, { useState } from 'react';
import ClearanceSessionContent from '@/components/dashboard/staff/officer/ClearanceSessionContent';
import { ReturnDialog } from '@/components/dashboard/staff/officer/OfficerDialogs';
import ReviewSubmissionContent from '@/components/dashboard/staff/officer/ReviewSubmissionContent';
import { Loaded, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import { LIVE_RETURN_REASONS } from '@/data/staffOfficer';
import { saveFile } from '@/lib/live/api';
import { decideStep, readSession, readStep } from '@/lib/live/staff';
import { useResource } from '@/lib/live/useResource';

/** One student's submission for one clearance. Admins can look but not decide. */
export function LiveSession({ workspace, id }: { workspace: Workspace; id: string }) {
  const { go } = workspace;
  const session = useResource(`session/${id}`, (signal) => readSession(id, signal));
  return (
    <Loaded resource={session} what="this clearance">
      {({ student, submission, unit, viewOnly }) => (
        <ClearanceSessionContent
          profile={{ name: submission.officerName ?? '' }}
          oversightUnit={viewOnly ? unit : undefined}
          student={student}
          submission={submission}
          onBack={() => go('queue')}
          onViewStudent={() => go('students', { id: student.id })}
          onReview={(step) => go('queue', { id, step })}
        />
      )}
    </Loaded>
  );
}

/** One step: its document and, for its officer, the decision. */
export function LiveStep({ workspace, id, onDecided }: { workspace: Workspace; id: string; onDecided: () => void }) {
  const { go, failed } = workspace;
  const [returning, setReturning] = useState(false);
  const [busy, setBusy] = useState(false);
  const detail = useResource(`step/${id}`, (signal) => readStep(id, signal));

  const decide = async (approved: boolean, message?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await decideStep(id, approved, message);
      setReturning(false);
      onDecided();
      go('queue', { id: detail.data?.submission.id });
    } catch (error) {
      failed(approved ? 'This step was not approved' : 'This step was not returned')(error);
      // Someone else may have decided it already: show how it stands now.
      detail.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Loaded resource={detail} what="this submission">
      {({ student, submission, step, unit, viewOnly }) => (
        <>
          <ReviewSubmissionContent
            profile={{ name: submission.officerName ?? '' }}
            oversightUnit={viewOnly ? unit : undefined}
            student={student}
            submission={submission}
            step={step}
            busy={busy}
            onBack={() => (step.kind === 'signoff' || viewOnly ? go('queue') : go('queue', { id: submission.id }))}
            onApprove={() => decide(true)}
            onReturn={() => setReturning(true)}
            onDownload={() => {
              if (step.asset) saveFile(step.asset.id, step.asset.name, step.asset.downloadUrl).catch(failed('The file was not downloaded'));
            }}
          />
          <ReturnDialog open={returning} busy={busy} reasons={LIVE_RETURN_REASONS} student={student} onClose={() => setReturning(false)} onReturn={(message) => decide(false, message)} />
        </>
      )}
    </Loaded>
  );
}
