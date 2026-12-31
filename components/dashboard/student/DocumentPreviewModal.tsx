'use client';

import React from 'react';
import StoredFile from '@/components/dashboard/StoredFile';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, FormDialog } from '@/components/dashboard/student/shared/StudentUI';
import { documentName, type VaultDocument } from '@/data/studentVault';
import { downloadVaultAsset } from '@/lib/api';
import { saveFile } from '@/lib/live/api';

/** Width, height and colour of each line on the drawn page. */
const PAGE: [number, number, string][] = [
  [220, 16, '#C9D8CE'], [150, 10, '#E2EBE5'],
  ...Array.from({ length: 3 }, (): [number, number, string][] => [[308, 8, '#E2EBE5'], [308, 8, '#E2EBE5'], [200, 8, '#E2EBE5']]).flat(),
  [120, 12, '#C9D8CE'],
  [308, 8, '#E2EBE5'], [240, 8, '#E2EBE5'], [308, 8, '#E2EBE5'], [240, 8, '#E2EBE5'], [308, 8, '#E2EBE5'],
];

export default function DocumentPreviewModal({ document, sample = false }: { document: VaultDocument; sample?: boolean }) {
  const { live, closeDialog, openDialog, documents, showToast } = useStudentPortal();
  const download = () => {
    if (!live) return downloadVaultAsset(document.id, document.fileName);
    saveFile(document.id, document.fileName, document.url).catch(() => showToast({ tone: 'error', title: 'Download failed', body: 'Check your connection and try again.' }));
  };
  const facts = [
    ['Uploaded', document.uploadedAt],
    ['Clearance', document.usedIn],
    ['Reviewed by', document.reviewedBy],
    ['Reviewed on', document.reviewedAt],
  ].filter((fact): fact is [string, string] => !!fact[1]);
  const stored = documents.some((item) => item.id === document.id);

  return (
    <FormDialog icon="fileText" title={documentName(document)} subtitle={[document.type, document.size, document.pages].filter(Boolean).join(' · ')} width={960} onClose={closeDialog}>
      <div className="flex gap-5 max-md:flex-col">
        <div className="flex min-w-0 flex-1 justify-center rounded-2xl border border-[#E2EBE5] bg-[#F7FBF8] p-6 max-sm:p-4">
          {live ? <StoredFile id={document.id} url={document.url} name={document.fileName} type={document.type} className="h-[512px] w-[380px] rounded-md border border-[#E2EBE5] bg-white max-md:w-full" /> : <div role="img" aria-label={`Preview of ${document.fileName}`} className="flex h-[512px] w-[380px] flex-col gap-3 rounded-md border border-[#E2EBE5] bg-white p-9 max-md:h-auto max-md:w-full max-sm:p-5">
            {PAGE.map(([width, height, color], index) => (
              <span key={index} style={{ width, height, backgroundColor: color }} className="max-w-full shrink-0 rounded-[4px]" />
            ))}
            <span className="flex gap-6">
              <span className="h-0.5 w-[130px] bg-[#8A9A90]" />
              <span className="h-0.5 w-[130px] bg-[#8A9A90]" />
            </span>
          </div>}
        </div>
        <div className="flex w-[300px] shrink-0 flex-col gap-3.5 max-md:w-full">
          {facts.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5">
              <span className="text-[13px] leading-5 text-[#5E7165]">{label}</span>
              <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{value}</span>
            </div>
          ))}
          <span className="h-px bg-[#E2EBE5]" />
          {document.status === 'approved' && (
            <p className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-3 text-[13px] leading-5 text-[#33463A]">
              <Icon name="lock" size={16} className="mt-px text-[#15803D]" />
              Documents from approved steps are locked and cannot be replaced.
            </p>
          )}
          <ActionButton variant="outline" onClick={download}>
            <Icon name="download" size={18} />
            Download
          </ActionButton>
          {stored && !sample && (
            <ActionButton variant="outline" onClick={() => openDialog({ type: 'details', document })}>
              <Icon name="edit" size={18} />
              Edit details
            </ActionButton>
          )}
          {stored && !sample && document.status === 'in_review' && (
            <ActionButton variant="outline" onClick={() => openDialog({ type: 'replace', document })}>
              <Icon name="refresh" size={18} />
              Replace file
            </ActionButton>
          )}
          {stored && !sample && document.status !== 'approved' && (
            <ActionButton variant="ghost" className="text-[#B42318]! hover:bg-[#FEF3F2]" onClick={() => openDialog({ type: 'remove', document })}>
              <Icon name="trash" size={18} />
              Remove
            </ActionButton>
          )}
        </div>
      </div>
    </FormDialog>
  );
}
