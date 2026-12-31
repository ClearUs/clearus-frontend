'use client';

import React from 'react';
import CertificateContent from '@/components/dashboard/student/CertificateContent';
import ChangePasswordModal from '@/components/dashboard/student/ChangePasswordModal';
import ClearanceDetailContent from '@/components/dashboard/student/ClearanceDetailContent';
import ClearanceStepDetailContent from '@/components/dashboard/student/ClearanceStepDetailContent';
import ContactRegistryModal from '@/components/dashboard/student/ContactRegistryModal';
import DocumentDetailsModal from '@/components/dashboard/student/DocumentDetailsModal';
import DocumentPreviewModal from '@/components/dashboard/student/DocumentPreviewModal';
import DocumentRemoveModal from '@/components/dashboard/student/DocumentRemoveModal';
import DocumentReplaceModal from '@/components/dashboard/student/DocumentReplaceModal';
import DocumentVaultContent from '@/components/dashboard/student/DocumentVaultContent';
import EditContactModal from '@/components/dashboard/student/EditContactModal';
import MessageOfficerModal from '@/components/dashboard/student/MessageOfficerModal';
import MyClearancesContent from '@/components/dashboard/student/MyClearancesContent';
import NotificationsContent from '@/components/dashboard/student/NotificationsContent';
import OverviewContent from '@/components/dashboard/student/OverviewContent';
import ProfileSettingsContent from '@/components/dashboard/student/ProfileSettingsContent';
import RequestExtensionModal from '@/components/dashboard/student/RequestExtensionModal';
import SignOutConfirmModal from '@/components/dashboard/student/SignOutConfirmModal';
import TimelineContent from '@/components/dashboard/student/TimelineContent';
import UploadDocumentModal from '@/components/dashboard/student/UploadDocumentModal';
import { useStudentPortal, type StudentDialog } from '@/components/dashboard/student/shared/StudentPortal';
import { Presence, StudentToastView } from '@/components/dashboard/student/shared/StudentUI';

/** The page the student is on. Each one starts at the top. */
export function StudentScreen() {
  const { live, section, clearance, step, showCertificate, state } = useStudentPortal();
  // Until the account is read, or when it cannot be, no page has anything true to show.
  if (live && (state === 'loading' || state === 'offline')) return <OverviewContent key={state} />;
  if (section === 'clearances' && clearance) {
    if (showCertificate && clearance.certificate) return <CertificateContent key={`${clearance.id}-certificate`} clearance={clearance} />;
    if (step) return <ClearanceStepDetailContent key={step.id} clearance={clearance} step={step} />;
    return <ClearanceDetailContent key={clearance.id} clearance={clearance} />;
  }
  switch (section) {
    case 'clearances':
      return <MyClearancesContent />;
    case 'timeline':
      return <TimelineContent />;
    case 'vault':
      return <DocumentVaultContent />;
    case 'notifications':
      return <NotificationsContent />;
    case 'settings':
      return <ProfileSettingsContent />;
    default:
      return <OverviewContent key={state} />;
  }
}

function OpenDialog({ dialog }: { dialog: StudentDialog }) {
  switch (dialog.type) {
    case 'upload':
      return <UploadDocumentModal clearanceId={dialog.clearanceId} stepId={dialog.stepId} source={dialog.source} file={dialog.file} />;
    case 'message':
      return <MessageOfficerModal clearanceId={dialog.clearanceId} stepId={dialog.stepId} />;
    case 'preview':
      return <DocumentPreviewModal document={dialog.document} sample={dialog.sample} />;
    case 'details':
      return <DocumentDetailsModal document={dialog.document} />;
    case 'replace':
      return <DocumentReplaceModal document={dialog.document} />;
    case 'remove':
      return <DocumentRemoveModal document={dialog.document} />;
    case 'extension':
      return <RequestExtensionModal />;
    case 'contact':
      return <EditContactModal />;
    case 'password':
      return <ChangePasswordModal />;
    case 'signout':
      return <SignOutConfirmModal />;
    default:
      return null;
  }
}

/** Every pop-up and message of the student portal. */
export function StudentDialogs() {
  const { live, dialog, closeDialog, toast, showToast, dismissToast } = useStudentPortal();
  return (
    <>
      <Presence show={!!dialog && dialog.type !== 'registry' && dialog.type !== 'timeout'}>{dialog && <OpenDialog key={dialog.type} dialog={dialog} />}</Presence>
      <ContactRegistryModal
        isOpen={dialog?.type === 'registry'}
        onClose={closeDialog}
        live={!!live}
        onSuccess={() =>
          showToast(
            live
              ? { tone: 'info', title: 'Send it from your email app', body: 'Your message is ready there.' }
              : { tone: 'success', title: 'Message sent', body: 'Replies usually arrive within 1 working day.' }
          )
        }
      />
      <StudentToastView toast={toast} onDone={dismissToast} />
    </>
  );
}
