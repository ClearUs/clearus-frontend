'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FILE_TYPES, FileProblem, fileProblems } from '@/components/dashboard/student/shared/AttachFile';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { timeStamp, useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, cx, DashedEdge, FOCUS, FormDialog, StatusBadge, SuccessMark, TextArea } from '@/components/dashboard/student/shared/StudentUI';
import { documentName, formatBytes, uploadedDay, type VaultDocument } from '@/data/studentVault';
import { uploadVaultAsset } from '@/lib/api';
import { reasonOf } from '@/lib/live/api';
import { fileType } from '@/lib/live/format';

interface UploadDocumentModalProps {
  clearanceId?: string;
  stepId?: string;
  source?: 'new' | 'vault';
  /** A file already dropped or picked on the page behind. */
  file?: File;
}

const SHORTEST_MS = 1600;

/** The browser gives no upload progress here, so the bar eases towards 90% until the file is stored. */
function startProgress(onTick: (percent: number) => void) {
  const started = Date.now();
  const elapsed = () => Date.now() - started;
  const timer = setInterval(() => onTick(Math.min(90, Math.round(4 + (elapsed() / SHORTEST_MS) * 86))), 80);
  return {
    /** Long enough for the bar to be seen, even for tiny files. */
    seen: () => new Promise((resolve) => setTimeout(resolve, Math.max(0, SHORTEST_MS - elapsed()))),
    stop: () => clearInterval(timer),
  };
}

function Dropzone({ title, note, large, small = false, onFile }: { title: string; note: string; large: boolean; small?: boolean; onFile: (file: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (event.dataTransfer.files[0]) onFile(event.dataTransfer.files[0]);
      }}
      className={cx('relative flex flex-col items-center gap-2 rounded-2xl text-center transition-colors', large ? 'p-7' : 'p-5', over ? 'bg-[#DCFCE7]' : 'bg-[#F0FDF4]')}
    >
      <DashedEdge color={over ? '#16A34A' : '#BBF7D0'} width={2} radius={16} dash="8 6" />
      <span className={cx('flex items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]', small ? 'h-12 w-12' : 'h-[52px] w-[52px]')}>
        <Icon name="upload" size={small ? 22 : 24} />
      </span>
      <p className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">{title}</p>
      <p className="text-[13px] leading-5 text-[#5E7165]">{note}</p>
      <ActionButton variant="outline" className="h-[42px]" onClick={() => input.current?.click()}>
        Browse files
      </ActionButton>
      <input
        ref={input}
        type="file"
        accept={FILE_TYPES}
        aria-label="Choose a file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </div>
  );
}

function VaultPicker({ picked, onPick, onUploadNew }: { picked: string | null; onPick: (id: string) => void; onUploadNew: () => void }) {
  const { documents } = useStudentPortal();
  const [query, setQuery] = useState('');

  if (documents.length === 0) {
    return (
      <div className="relative flex flex-col items-center gap-3 rounded-2xl bg-[#F0FDF4] px-6 py-[33.5px] text-center">
        <DashedEdge color="#BBF7D0" width={1.5} radius={16} dash="6 6" />
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
          <Icon name="folder" size={24} />
        </span>
        <p className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">Your vault is empty</p>
        <p className="max-w-[400px] text-[13px] leading-5 text-[#5E7165]">Documents you upload are saved here, so you can reuse them on other steps. Upload a file to get started.</p>
        <ActionButton variant="outline" className="h-[42px]" onClick={onUploadNew}>
          Upload new file
        </ActionButton>
      </div>
    );
  }

  const term = query.trim().toLowerCase();
  const shown = documents.filter((item) => `${documentName(item)} ${item.fileName}`.toLowerCase().includes(term));
  return (
    <div className="flex flex-col gap-3">
      <label className="flex h-11 items-center gap-2.5 rounded-xl border border-[#C9D8CE] bg-white px-3.5 text-[#8A9A90] transition-colors focus-within:border-[#16A34A]">
        <Icon name="search" size={16} />
        <input
          type="search"
          aria-label="Search your vault"
          placeholder="Search your vault"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full min-w-0 bg-transparent text-[14px] leading-[22px] text-[#13241A] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      <div role="radiogroup" aria-label="Your vault documents" className="-m-0.5 flex max-h-[286px] flex-col gap-2 overflow-y-auto p-0.5">
        {shown.length === 0 && <p className="py-6 text-center text-[13px] leading-5 text-[#5E7165]">No documents match “{query.trim()}”</p>}
        {shown.map((item) => {
          const active = item.id === picked;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onPick(item.id)}
              className={cx(
                'flex shrink-0 cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors',
                FOCUS,
                active ? 'border-[1.5px] border-[#16A34A] bg-[#F0FDF4]' : 'border border-[#E2EBE5] bg-white hover:bg-[#F7FBF8]'
              )}
            >
              <span className={cx('flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px]', active ? 'border-[#16A34A] bg-[#16A34A]' : 'border-[#C9D8CE] bg-white')}>
                {active && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#DCFCE7] text-[#15803D]">
                <Icon name="fileText" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{documentName(item)}</span>
                <span className="text-[12px] font-semibold leading-4 text-[#5E7165]">
                  {item.type} · {item.size} · Uploaded {uploadedDay(item)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[13px] leading-5 text-[#5E7165]">Only documents already in your vault are listed. To add a new file, switch to Upload new.</p>
    </div>
  );
}

export default function UploadDocumentModal({ clearanceId, stepId, source = 'new', file: firstFile }: UploadDocumentModalProps) {
  const { live, clearances, documents, addDocument, submitStep, closeDialog, goTo, showToast } = useStudentPortal();
  // The step stays as it was when the pop-up opened, so its wording does not change once the file is sent.
  const [target] = useState(() => {
    const clearance = clearances.find((item) => item.id === clearanceId);
    const step = clearance?.steps.find((item) => item.id === stepId);
    // A closed step takes nothing, so the pop-up only adds to the vault.
    return clearance && step && step.status !== 'closed' ? { clearance, step } : null;
  });
  const returned = target?.step.returned;

  const [tab, setTab] = useState(source);
  const [file, setFile] = useState<File | null>(firstFile ?? null);
  const [picked, setPicked] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [sentName, setSentName] = useState<string | null>(null);
  const attempt = useRef(0);
  const request = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      attempt.current = -1;
      request.current?.abort();
    },
    []
  );

  const limits = { accepts: target?.step.accepts, maxBytes: target?.step.maxBytes };
  const problems = file ? fileProblems(file, limits) : [];
  const uploading = progress !== null;

  const send = async (chosen: File) => {
    const mine = attempt.current + 1;
    attempt.current = mine;
    setProgress(4);
    const bar = startProgress((percent) => {
      if (attempt.current === mine) setProgress(percent);
    });
    try {
      if (live) {
        request.current = new AbortController();
        await live.send(chosen, target?.step.id, request.current.signal);
      }
      const asset = live ? null : await uploadVaultAsset();
      await bar.seen();
      if (attempt.current !== mine) return;
      if (asset) {
        const details = { fileName: chosen.name, type: fileType(chosen.name), size: formatBytes(chosen.size) };
        addDocument({
          id: asset.id,
          ...details,
          sizeBytes: chosen.size,
          uploadedAt: timeStamp(),
          usedIn: target?.clearance.title ?? 'Student record',
          status: target ? 'in_review' : 'stored',
        });
        if (target) submitStep({ clearanceId: target.clearance.id, stepId: target.step.id, ...details });
      }
      setProgress(100);
      if (returned) {
        closeDialog();
        showToast({ tone: 'success', title: 'Document uploaded', body: `${chosen.name} was sent for review.` });
      } else {
        setSentName(chosen.name);
      }
    } catch (error) {
      if (attempt.current !== mine) return;
      setProgress(null);
      showToast({ tone: 'error', title: 'Upload failed', body: reasonOf(error), action: { label: 'Retry', onClick: () => send(chosen) } });
    } finally {
      bar.stop();
    }
  };

  const attach = async (document: VaultDocument) => {
    if (!target) return;
    const mine = attempt.current + 1;
    attempt.current = mine;
    setProgress(50);
    try {
      if (live) {
        request.current = new AbortController();
        await live.attach(document.id, target.step.id, request.current.signal);
      }
      if (attempt.current !== mine) return;
      submitStep({ clearanceId: target.clearance.id, stepId: target.step.id, fileName: document.fileName, type: document.type, size: document.size });
      closeDialog();
      showToast({ tone: 'success', title: 'Document attached', body: `${document.fileName} was added from your vault.` });
    } catch (error) {
      if (attempt.current !== mine) return;
      setProgress(null);
      showToast({ tone: 'error', title: 'Upload failed', body: reasonOf(error), action: { label: 'Retry', onClick: () => attach(document) } });
    }
  };

  const finish = () => {
    closeDialog();
    if (target?.clearance.id === 'bursary') {
      showToast({ tone: 'info', title: 'Receipt received', body: 'The Bursary will review it and update your Bursary Clearance.' });
    }
  };

  if (sentName) {
    return (
      <ConfirmDialog
        mark={<SuccessMark />}
        title="Document uploaded"
        message={target ? `${sentName} was sent to ${live ? target.clearance.officer || target.clearance.department : `the ${target.clearance.officer}`} for review. You will be notified once it is approved.` : `${sentName} is stored in your vault.`}
        width={460}
        onClose={finish}
        actions={
          <>
            <ActionButton
              variant="outline"
              onClick={() => {
                closeDialog();
                goTo('vault');
              }}
            >
              View in vault
            </ActionButton>
            <ActionButton onClick={finish}>Done</ActionButton>
          </>
        }
      />
    );
  }

  const chosen = documents.find((item) => item.id === picked);
  const submitLabel = returned ? 'Resubmit' : tab === 'vault' ? 'Attach document' : 'Upload';
  const canSubmit = tab === 'vault' ? !!chosen : !!file && problems.length === 0;
  const cancelUpload = () => {
    attempt.current += 1;
    request.current?.abort();
    setProgress(null);
  };

  return (
    <FormDialog
      icon="upload"
      title={returned ? 'Resubmit document' : 'Upload document'}
      subtitle={returned ? `${target.step.name} was returned` : target ? `${target.clearance.title} · ${target.step.name}` : 'All your clearance documents in one secure place.'}
      width={returned ? 560 : 520}
      onClose={closeDialog}
      footer={
        uploading ? (
          <>
            <ActionButton variant="ghost" onClick={cancelUpload}>
              Cancel upload
            </ActionButton>
            <ActionButton disabled>Uploading…</ActionButton>
          </>
        ) : (
          <>
            <ActionButton variant="ghost" onClick={closeDialog}>
              Cancel
            </ActionButton>
            <ActionButton
              disabled={!canSubmit}
              onClick={() => {
                if (tab === 'vault') {
                  if (chosen) attach(chosen);
                } else if (file) send(file);
              }}
            >
              {submitLabel}
            </ActionButton>
          </>
        )
      }
    >
      {returned && target && (
        <>
          <p className="flex gap-2.5 rounded-xl bg-[#FEE4E2] px-3.5 py-3 text-[13px] leading-5 text-[#B42318]">
            <Icon name="alert" size={18} className="mt-px" />
            {returned.by} · {returned.date}: {returned.reason.replace(/\.$/, '')}. {returned.reason.includes('Please') ? '' : live ? 'Please correct it and upload it again.' : 'Please sign the form and upload it again.'}
          </p>
          <div className="flex items-center gap-3 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#FEE4E2] text-[#B42318]">
              <Icon name="fileText" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{target.step.fileName}</span>
              <span className="text-[13px] leading-5 text-[#5E7165]">
                {target.step.fileMeta} · Returned {returned.date}
              </span>
            </span>
            <StatusBadge tone="danger">Returned</StatusBadge>
          </div>
        </>
      )}

      {target && (
        <div role="tablist" aria-label="Where the file comes from" className="flex h-[54px] items-center gap-1 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-1">
          {([['new', returned ? 'Upload corrected file' : 'Upload new', 'uploadTray'], ['vault', 'Choose from vault', 'folderSmall']] as const).map(([value, label, icon]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              disabled={uploading}
              onClick={() => setTab(value)}
              className={cx(
                'flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg text-[14px] leading-[22px] transition-colors disabled:cursor-default',
                FOCUS,
                tab === value ? 'border border-[#C9D8CE] bg-white font-medium text-[#13241A]' : 'text-[#5E7165] hover:text-[#13241A]'
              )}
            >
              <Icon name={icon} size={16} className={cx('max-sm:hidden', tab === value && 'text-[#15803D]')} />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      )}

      {target && !returned && (
        <p className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-[13px] leading-5 text-[#33463A]">
          <Icon name="info" size={18} className="mt-px text-[#15803D]" />
          {target.step.requirement}
        </p>
      )}

      {tab === 'vault' ? (
        <VaultPicker picked={picked} onPick={setPicked} onUploadNew={() => setTab('new')} />
      ) : (
        <>
          {file && (
            <div className={cx('flex flex-col gap-3 rounded-xl border p-3.5', problems.length ? 'border-[#B42318] bg-[#FEE4E2]' : 'border-[#E2EBE5] bg-[#F7FBF8]')}>
              <div className="flex items-center gap-3">
                <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]', problems.length ? 'bg-white text-[#B42318]' : 'bg-[#DCFCE7] text-[#15803D]')}>
                  <Icon name="fileText" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{file.name}</span>
                  <span className={cx('text-[13px] leading-5', problems.length ? 'text-[#B42318]' : 'text-[#5E7165]')}>
                    {fileType(file.name)} · {formatBytes(file.size)}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={uploading ? 'Cancel upload' : `Remove ${file.name}`}
                  onClick={() => {
                    if (uploading) cancelUpload();
                    setFile(null);
                  }}
                  className={cx('cursor-pointer rounded-md', 'text-[#5E7165] hover:text-[#13241A]', FOCUS)}
                >
                  <Icon name="x" size={18} />
                </button>
              </div>
              {uploading && (
                <>
                  <div role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-2 overflow-hidden rounded-full bg-[#DCFCE7]">
                    <div style={{ width: `${progress}%` }} className="h-full rounded-full bg-[#16A34A] transition-[width] duration-150 ease-linear" />
                  </div>
                  <div className="flex items-center justify-between text-[13px] leading-5">
                    <span className="text-[#15803D]">Uploading… {progress}%</span>
                    <span className="text-[#5E7165]">Almost there</span>
                  </div>
                </>
              )}
            </div>
          )}
          {problems.map((problem) => (
            <FileProblem key={problem}>{problem}</FileProblem>
          ))}
          {(!file || problems.length > 0) && (
            <Dropzone
              title={file ? 'Choose a different file' : returned ? 'Upload the corrected file' : 'Drag and drop your file here'}
              note={target?.step.accepts ? target.step.hint : 'PDF, JPG or PNG · up to 5 MB'}
              large={!file && !returned}
              small={!!returned}
              onFile={setFile}
            />
          )}
        </>
      )}

      {/* The API takes no note with a file. */}
      {returned && !uploading && !live && <TextArea label="Note for the officer (optional)" value={note} onChange={setNote} height={84} placeholder="e.g. Signed on page 2 and rescanned" />}
    </FormDialog>
  );
}
