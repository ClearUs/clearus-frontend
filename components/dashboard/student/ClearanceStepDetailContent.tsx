'use client';

import React from 'react';
import { AboutClearance, ClearanceHelp } from '@/components/dashboard/student/shared/ClearanceParts';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, Breadcrumb, cx, FOCUS, Notice, Panel, StatusBadge, StatusMark, StudentPage, TwoColumns, type BadgeTone, type MarkKind } from '@/components/dashboard/student/shared/StudentUI';
import { downloadVaultAsset } from '@/lib/api';
import { saveFile } from '@/lib/live/api';
import type { ClearanceItem, ClearanceStep, StepStatus } from '@/data/studentClearances';

const STATUS: Record<StepStatus, { label: string; tone: BadgeTone; mark: MarkKind }> = {
  pending: { label: 'Action required', tone: 'solid', mark: 'number' },
  in_review: { label: 'In review', tone: 'soft', mark: 'review' },
  approved: { label: 'Approved', tone: 'soft', mark: 'done' },
  returned: { label: 'Returned', tone: 'danger', mark: 'returned' },
  locked: { label: 'Locked', tone: 'muted', mark: 'locked' },
  paused: { label: 'Paused', tone: 'muted', mark: 'locked' },
  closed: { label: 'Closed', tone: 'muted', mark: 'locked' },
};

const CARD = 'flex flex-col gap-3.5 rounded-2xl border border-[#E2EBE5] bg-white px-6 py-[22px] max-sm:px-4';
const TITLE = 'font-jakarta text-[16px] font-bold leading-6 text-[#13241A]';
const LINES = [60, 76, 76, 40, 76, 76, 50];

export default function ClearanceStepDetailContent({ clearance, step }: { clearance: ClearanceItem; step: ClearanceStep }) {
  const { live, goTo, openClearance, openDialog, openDocument, showToast } = useStudentPortal();
  const number = clearance.steps.indexOf(step) + 1;
  const status = STATUS[step.status];
  const position = `Step ${number} of ${clearance.steps.length}`;
  const upload = () => openDialog({ type: 'upload', clearanceId: clearance.id, stepId: step.id });
  const { sample } = step;

  const downloadSample = () => {
    if (!sample) return;
    if (!live) return downloadVaultAsset(`sample-${step.id}`, sample.name);
    saveFile(sample.assetId!, sample.name, sample.url).catch(() => showToast({ tone: 'error', title: 'Download failed', body: 'Check your connection and try again.' }));
  };
  const previewSample = () =>
    sample &&
    openDialog({
      type: 'preview',
      sample: true,
      document: { id: sample.assetId ?? `sample-${step.id}`, url: sample.url, fileName: sample.name, type: sample.type, size: sample.size, sizeBytes: 0, uploadedAt: '', usedIn: clearance.title, status: 'stored', pages: sample.pages },
    });

  return (
    <StudentPage>
      <TwoColumns
        rail={
          <>
            <Panel className="flex flex-col gap-2.5 py-[21px]">
              <h2 className="text-[14px] font-medium leading-[22px] text-[#13241A]">Steps in this clearance</h2>
              {clearance.steps.map((item, index) => {
                const active = item.id === step.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'step' : undefined}
                    onClick={() => openClearance(clearance.id, item.id)}
                    className={cx(
                      'flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[14px] leading-[22px] transition-colors',
                      FOCUS,
                      active ? 'border border-[#BBF7D0] bg-[#F0FDF4] font-medium text-[#13241A]' : 'text-[#33463A] hover:bg-[#F7FBF8]'
                    )}
                  >
                    <span className={cx('flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[12px] font-semibold leading-4', active ? 'bg-[#15803D] text-white' : 'bg-[#E2EBE5] text-[#5E7165]')}>
                      {index + 1}
                    </span>
                    <span className="min-w-0">{item.name}</span>
                  </button>
                );
              })}
            </Panel>
            <AboutClearance clearance={clearance} />
            {step.status !== 'approved' && step.status !== 'locked' && <ClearanceHelp clearance={clearance} stepId={step.id} />}
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Breadcrumb
            items={[
              { label: 'My Clearances', onClick: () => goTo('clearances') },
              { label: clearance.title, onClick: () => openClearance(clearance.id) },
              { label: step.shortTitle },
            ]}
          />

          <section className="flex items-center gap-4 rounded-2xl border border-[#E2EBE5] bg-white p-6 max-sm:gap-3 max-sm:p-4">
            <StatusMark kind={status.mark} number={number} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h1 className="font-jakarta text-[22px] font-bold leading-7 text-[#13241A] max-sm:text-[20px]">{step.name}</h1>
                <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
              </div>
              <p className="text-[13px] leading-4 text-[#5E7165]">
                {position} · {clearance.title}
              </p>
            </div>
            <span className="shrink-0 text-[13px] leading-4 text-[#8A9A90] max-sm:hidden">{position}</span>
          </section>

          {step.returned ? (
            <Notice tone="red" lead={`Returned by ${step.returned.by}, ${step.returned.date}.`}>
              {step.returned.notice}
            </Notice>
          ) : (
            (clearance.id === 'bursary' || clearance.status === 'closed' || clearance.status === 'paused') && clearance.notice && <Notice tone={clearance.notice.tone} lead={clearance.notice.lead}>{clearance.notice.body}</Notice>
          )}

          <section className={CARD}>
            <h2 className={TITLE}>About this step</h2>
            {step.aboutText && <p className="text-[14px] leading-[22px] text-[#33463A]">{step.aboutText}</p>}
            {step.checklist && (
              <>
                <h3 className="text-[14px] font-medium leading-[22px] text-[#13241A]">{step.checklistTitle}</h3>
                <ul className="flex flex-col gap-2">
                  {step.checklist.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] leading-[22px] text-[#33463A]">
                      <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                        <Icon name="tick" size={12} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {step.workflow && (
              <ol className="flex flex-col gap-2.5">
                {step.workflow.map((item, index) => (
                  <li key={item.heading} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-[12px] font-semibold leading-4 text-white">{index + 1}</span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{item.heading}</span>
                      <span className="text-[13px] leading-5 text-[#5E7165]">{item.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {sample && (
            <section className={CARD}>
              <h2 className={TITLE}>Sample document</h2>
              <div className="flex gap-5 max-sm:flex-col">
                <div aria-hidden="true" className="flex h-[136px] w-[104px] shrink-0 flex-col gap-[7px] rounded-[10px] border border-[#C9D8CE] bg-white p-3.5">
                  {LINES.map((width, index) => (
                    <span key={index} style={{ width }} className="h-[5px] rounded-[3px] bg-[#E2EBE5]" />
                  ))}
                </div>
                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="break-words text-[14px] font-medium leading-[22px] text-[#13241A]">{sample.name}</p>
                  <p className="text-[12px] font-semibold leading-4 text-[#5E7165]">{[sample.type, sample.size, sample.pages].filter(Boolean).join(' · ')}</p>
                  <p className="text-[14px] leading-[22px] text-[#33463A]">{sample.description}</p>
                  <div className="flex flex-wrap gap-2.5">
                    <ActionButton size="md" onClick={downloadSample}>
                      <Icon name="downloadTray" size={16} />
                      {sample.downloadLabel}
                    </ActionButton>
                    <ActionButton variant="outline" size="md" onClick={previewSample}>
                      <Icon name="eye" size={16} />
                      Preview
                    </ActionButton>
                  </div>
                </div>
              </div>
            </section>
          )}

          {step.status === 'returned' && (
            <section className={CARD}>
              <h2 className={TITLE}>Resubmit this step</h2>
              <div className="flex items-center gap-3 rounded-xl bg-[#FEE4E2] px-3.5 py-3">
                <Icon name="fileText" className="text-[#B42318]" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="break-words text-[14px] font-medium leading-[22px] text-[#13241A]">{step.fileName}</p>
                  <p className="text-[12px] font-semibold leading-4 text-[#5E7165]">
                    {step.fileMeta} · Returned {step.returned?.date}
                  </p>
                </div>
                <StatusBadge tone="danger">Returned</StatusBadge>
              </div>
              <p className="text-[14px] leading-[22px] text-[#33463A]">Upload the corrected file or choose one already in your vault.</p>
              <ActionButton size="md" className="w-fit" onClick={upload}>
                <Icon name="uploadTray" size={16} />
                Resubmit
              </ActionButton>
            </section>
          )}

          {step.status === 'pending' && (
            <section className={CARD}>
              <h2 className={TITLE}>Complete this step</h2>
              <p className="text-[14px] leading-[22px] text-[#33463A]">Upload a new file or choose one already in your vault.</p>
              <ActionButton size="md" className="w-fit" onClick={upload}>
                <Icon name="uploadTray" size={16} />
                Add document
              </ActionButton>
            </section>
          )}

          {step.fileName && (step.status === 'in_review' || step.status === 'approved' || step.status === 'closed') && (
            <section className={CARD}>
              <h2 className={TITLE}>Your document</h2>
              <div className="flex items-center gap-3 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 py-3">
                <Icon name="fileText" className="text-[#15803D]" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="break-words text-[14px] font-medium leading-[22px] text-[#13241A]">{step.fileName}</p>
                  <p className="text-[12px] font-semibold leading-4 text-[#5E7165]">
                    {step.fileMeta} · Uploaded {step.uploadedOn}
                  </p>
                </div>
                <StatusBadge tone="soft">{status.label}</StatusBadge>
              </div>
              <ActionButton variant="outline" size="md" className="w-fit" onClick={() => openDocument(step.documentId ?? step.fileName!)}>
                <Icon name="eye" size={16} />
                Preview
              </ActionButton>
            </section>
          )}
        </div>
      </TwoColumns>
    </StudentPage>
  );
}
