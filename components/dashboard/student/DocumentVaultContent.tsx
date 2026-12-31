'use client';

import React, { useRef, useState } from 'react';
import { StatCheckIcon, StatFileIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, DashedEdge, EmptyPanel, FilterChips, FOCUS, PageHeading, SearchBox, StatusBadge, StudentPage } from '@/components/dashboard/student/shared/StudentUI';
import { documentName, formatBytes, uploadedDay, VAULT_LIMIT_BYTES, type VaultDocument } from '@/data/studentVault';
import { downloadVaultAsset } from '@/lib/api';
import { saveFile } from '@/lib/live/api';

type Filter = 'all' | 'in_review' | 'approved';

function MoreInfo({ text }: { text: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" role="img" aria-label={text} className="shrink-0 opacity-70">
      <title>{text}</title>
      <path opacity="0.7" d="M7 14C10.866 14 14 10.866 14 7C14 3.13401 10.866 0 7 0C3.13401 0 0 3.13401 0 7C0 10.866 3.13401 14 7 14Z" fill="#33463A" />
      <path d="M7 3V7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
      <circle cx="7" cy="10" r="1" fill="white" />
    </svg>
  );
}

function VaultStat({ icon, label, info, children }: { icon: React.ReactNode; label: string; info: string; children: React.ReactNode }) {
  return (
    <div className="h-[145px] rounded-xl border border-[#E2EBE5] bg-white px-[7px]">
      <div className="flex h-[53px] items-center gap-2.5 pl-3 text-[12px] font-medium leading-[14px] text-[#5E7165]">
        {icon}
        {label}
      </div>
      <div className="relative h-[83px] rounded-[7px] border-[0.5px] border-[#E2EBE5] bg-[#F7FBF8] p-3">
        {children}
        <span className="absolute right-3 top-3 flex">
          <MoreInfo text={info} />
        </span>
      </div>
    </div>
  );
}

const VALUE = 'font-jakarta text-[20px] font-bold leading-5';
const NOTE = 'truncate text-[14px] leading-[14px] text-[#5E7165]';
const GHOST = 'flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2.5 text-[14px] font-semibold leading-5 text-[#15803D] transition-colors hover:bg-[#F0FDF4]';

function DocumentCard({ document }: { document: VaultDocument }) {
  const { live, openDialog, showToast } = useStudentPortal();
  const download = () => {
    if (!live) return downloadVaultAsset(document.id, document.fileName);
    saveFile(document.id, document.fileName, document.url).catch(() => showToast({ tone: 'error', title: 'Download failed', body: 'Check your connection and try again.' }));
  };
  return (
    <article className="flex min-h-[258px] flex-col rounded-xl border border-[#E2EBE5] bg-white p-[19px] pb-[11px]">
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
          <Icon name="fileText" size={22} />
        </span>
        {document.status === 'in_review' && <StatusBadge tone="outline">In review</StatusBadge>}
        {document.status === 'returned' && <StatusBadge tone="danger">Returned</StatusBadge>}
      </div>
      <div className="mt-5 min-h-[114px] rounded-[7px] border-[0.5px] border-[#E2EBE5] bg-[#F7FBF8] p-3">
        <h2 title={documentName(document)} className="truncate font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">
          {documentName(document)}
        </h2>
        <p className="mt-1 text-[13px] leading-5 text-[#5E7165]">
          {document.type} · {document.size} · Uploaded {uploadedDay(document)}
        </p>
        <span className="mt-4 inline-flex h-[26px] items-center rounded-full border border-[#E2EBE5] bg-[#F0FDF4] px-2.5 text-[12px] font-semibold leading-4 text-[#33463A]">{document.usedIn}</span>
      </div>
      <div className="mt-3 flex gap-1 max-xl:flex-wrap">
        <button type="button" className={cx(GHOST, FOCUS)} onClick={() => openDialog({ type: 'preview', document })}>
          <Icon name="eye" size={18} />
          Preview
        </button>
        <button type="button" className={cx(GHOST, FOCUS)} onClick={download}>
          <Icon name="download" size={18} />
          Download
        </button>
        <button type="button" className={cx(GHOST, FOCUS)} onClick={() => openDialog({ type: 'details', document })}>
          <Icon name="edit" size={16} />
          Details
        </button>
      </div>
    </article>
  );
}

function DropCard() {
  const { openDialog } = useStudentPortal();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const send = (file?: File) => file && openDialog({ type: 'upload', file });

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
        send(event.dataTransfer.files[0]);
      }}
      className={cx('relative flex min-h-[272px] flex-col items-center justify-center rounded-xl px-4 text-center transition-colors', over ? 'bg-[#DCFCE7]' : 'bg-[#F0FDF4]')}
    >
      <DashedEdge color="#16A34A" />
      <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
        <Icon name="upload" size={24} />
      </span>
      <p className="mt-2.5 font-jakarta text-[16px] font-bold leading-4 text-[#13241A]">Drag and drop files here</p>
      <p className="mt-2.5 text-[14px] leading-[14px] text-[#5E7165]">PDF, JPG or PNG · up to 5 MB each</p>
      <ActionButton variant="outline" className="mt-6 h-[42px]" onClick={() => input.current?.click()}>
        Browse files
      </ActionButton>
      <input
        ref={input}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        aria-label="Choose a file for your vault"
        className="hidden"
        onChange={(event) => {
          send(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </div>
  );
}

export default function DocumentVaultContent() {
  const { live, documents, openDialog } = useStudentPortal();
  const limit = live?.quotaBytes || VAULT_LIMIT_BYTES;
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const heading = (
    <PageHeading
      title="Document vault"
      subtitle="All your clearance documents in one secure place."
      action={
        <ActionButton onClick={() => openDialog({ type: 'upload' })}>
          <Icon name="send" size={15.5} className="-m-px" />
          Upload document
        </ActionButton>
      }
    />
  );

  if (documents.length === 0) {
    return (
      <StudentPage className="gap-5">
        {heading}
        <EmptyPanel title="No documents yet" body="Files you upload to a clearance step are stored here securely." />
      </StudentPage>
    );
  }

  const approved = documents.filter((item) => item.status === 'approved');
  const reviewing = documents.filter((item) => item.status === 'in_review');
  const used = documents.reduce((sum, item) => sum + item.sizeBytes, 0);
  const term = query.trim().toLowerCase();
  const shown = documents.filter((item) => (filter === 'all' || item.status === filter) && [documentName(item), item.fileName, item.usedIn].some((text) => text.toLowerCase().includes(term)));

  return (
    <StudentPage className="gap-5">
      {heading}
      <div className="grid max-w-[838px] grid-cols-3 gap-4 max-md:grid-cols-1">
        <VaultStat icon={<StatFileIcon />} label="Documents tracked" info="Every file you have uploaded to ClearUs">
          <p className={cx(VALUE, 'text-[#13241A]')}>{documents.length}</p>
          <p className={cx(NOTE, 'mt-4')}>
            {approved.length} approved · {reviewing.length} in review
          </p>
        </VaultStat>
        <VaultStat icon={<StatCheckIcon />} label="In review" info="Files an officer is checking now">
          <p className={cx(VALUE, 'text-[#15803D]')}>{reviewing.length}</p>
          <p className={cx(NOTE, 'mt-4')}>{reviewing.length === 0 ? 'Nothing waiting' : reviewing.length === 1 ? documentName(reviewing[0]).replace(/\.\w+$/, '').replaceAll('_', ' ').replace(/ (\w)/g, (letter) => letter.toLowerCase()) : `${reviewing.length} documents`}</p>
        </VaultStat>
        <VaultStat icon={<Icon name="cloud" size={16} />} label="Storage used" info="Space your files take up in the vault">
          <p className={cx(VALUE, 'text-[#13241A]')}>{formatBytes(used)}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E2EBE5]">
            <div style={{ width: `${Math.max(2, Math.min(100, (used / limit) * 100))}%` }} className="h-full rounded-full bg-[#16A34A] transition-[width] duration-500" />
          </div>
          <p className={cx(NOTE, 'mt-1.5')}>of {formatBytes(limit).replace('.0', '')} available</p>
        </VaultStat>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-stretch xl:pr-[91px]">
          <FilterChips
            label="Filter documents"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: documents.length },
              { value: 'in_review', label: 'In review', count: reviewing.length },
              { value: 'approved', label: 'Approved', count: approved.length },
            ]}
          />
          <SearchBox label="Search documents" value={query} onChange={setQuery} className="w-[282px] max-md:w-full" />
        </div>
        {shown.length === 0 ? (
          <EmptyPanel
            action={{
              label: term ? 'Clear search' : 'Show all',
              onClick: () => {
                setQuery('');
                setFilter('all');
              },
            }}
            title={term ? `No documents match “${query.trim()}”` : 'No documents here yet'} body={term ? 'Check the spelling or try a different file name.' : 'Choose another filter to see your documents.'} />
        ) : (
          <div className="grid grid-cols-3 gap-5 max-xl:grid-cols-2 max-md:grid-cols-1">
            {shown.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))}
            {filter === 'all' && !term && <DropCard />}
          </div>
        )}
      </div>
    </StudentPage>
  );
}
