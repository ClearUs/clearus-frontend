'use client';

import React, { useState } from 'react';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, EmptyPanel, FilterChips, FOCUS, PageHeading, Panel, PanelTitle, StatusBadge, StudentPage, TwoColumns, type BadgeTone } from '@/components/dashboard/student/shared/StudentUI';
import type { TimelineEvent } from '@/data/studentTimeline';

type Filter = 'all' | 'approvals' | 'rejections' | 'uploads' | 'receipts';

const MARK: Record<TimelineEvent['category'], { icon: IconName; className: string }> = {
  approvals: { icon: 'check', className: 'bg-[#16A34A] text-white' },
  uploads: { icon: 'upload', className: 'bg-[#DCFCE7] text-[#15803D]' },
  system: { icon: 'shield', className: 'bg-[#DCFCE7] text-[#15803D]' },
  rejections: { icon: 'alert', className: 'bg-[#FEE4E2] text-[#B42318]' },
  receipts: { icon: 'clock', className: 'border-2 border-[#16A34A] bg-[#F0FDF4] text-[#15803D]' },
};

const BADGE: Record<NonNullable<TimelineEvent['badge']>['variant'], BadgeTone> = { action_required: 'solid', approved: 'soft', returned: 'danger' };

/** Saves the whole history as a spreadsheet file. */
function downloadHistory(events: TimelineEvent[]) {
  const cell = (text: string) => `"${text.replaceAll('"', '""')}"`;
  const lines = events.map((event) => [event.dateGroup.replace('TODAY · ', ''), event.time, event.title, event.badge?.text ?? '', event.description, event.meta].map(cell).join(','));
  const url = URL.createObjectURL(new Blob([`\uFEFF${['Date,Time,Event,Status,Details,By', ...lines].join('\r\n')}`], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ClearUs_Clearance_History.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function EventRow({ event, last }: { event: TimelineEvent; last: boolean }) {
  const { openDocument } = useStudentPortal();
  const mark = MARK[event.category];
  return (
    <li data-last={last || undefined} className="group/event flex gap-4 max-sm:gap-3">
      <div aria-hidden="true" className="flex w-9 shrink-0 flex-col items-center">
        <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', mark.className)}>
          <Icon name={mark.icon} size={18} />
        </span>
        <span className="w-0.5 flex-1 bg-[#E2EBE5] group-data-last/event:hidden" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pb-[26px] group-data-last/event:pb-0">
        <div className="flex items-start justify-between gap-x-3 max-[359px]:flex-col">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">{event.title}</h3>
            {event.badge && <StatusBadge tone={BADGE[event.badge.variant]}>{event.badge.text}</StatusBadge>}
          </div>
          <time className="mt-0.5 text-[13px] leading-5 text-[#8A9A90]">{event.time}</time>
        </div>
        <p className="max-w-[640px] text-[14px] leading-[22px] text-[#33463A]">{event.description}</p>
        <p className="text-[13px] leading-5 text-[#5E7165]">{event.meta}</p>
        {event.attachedDocName && (
          <button
            type="button"
            onClick={() => openDocument(event.attachedDocId ?? event.attachedDocName!)}
            className={cx('flex h-[38px] w-fit max-w-full cursor-pointer items-center gap-2 rounded-[10px] border border-[#E2EBE5] bg-[#F7FBF8] px-3 text-[13px] leading-5 text-[#33463A] transition-colors hover:border-[#C9D8CE]', FOCUS)}
          >
            <Icon name="fileText" size={16} className="text-[#15803D]" />
            <span className="truncate">{event.attachedDocName}</span>
          </button>
        )}
      </div>
    </li>
  );
}

export default function TimelineContent() {
  const { live, events, clearances, openDialog, showToast } = useStudentPortal();
  const [filter, setFilter] = useState<Filter>('all');
  const count = (category: Filter) => events.filter((event) => event.category === category).length;

  const filters = (
    <FilterChips
      label="Filter activity"
      value={filter}
      onChange={setFilter}
      options={[
        { value: 'all', label: 'All activity', count: events.length },
        { value: 'approvals', label: 'Approvals', count: count('approvals') },
        ...(events.length > 0 ? [{ value: 'rejections' as const, label: 'Rejections', count: count('rejections') }] : []),
        { value: 'uploads', label: 'Uploads', count: count('uploads') },
        { value: 'receipts', label: 'Receipts', count: count('receipts') },
      ]}
    />
  );
  const heading = (
    <PageHeading
      title="Clearance timeline"
      subtitle="Every upload, approval and update on your clearance, newest first."
      action={
        <ActionButton onClick={() => (events.length ? downloadHistory(events) : showToast({ tone: 'info', title: 'Nothing to download yet', body: 'Your history starts with your first upload.' }))}>
          <Icon name="download" size={18} />
          Download history
        </ActionButton>
      }
    />
  );

  if (events.length === 0) {
    return (
      <StudentPage className="gap-5">
        {heading}
        {filters}
        <EmptyPanel title="Your timeline is empty" body="Every upload, approval and update on your clearances will appear here." />
      </StudentPage>
    );
  }

  const shown = events.filter((event) => filter === 'all' || event.category === filter);
  const days = [...new Set(shown.map((event) => event.dateGroup))];
  const bursary = clearances.find((item) => (live ? item.steps.some((step) => step.status === 'pending') : item.id === 'bursary'));
  const next = bursary?.steps.find((step) => step.status === 'pending');
  const timed = clearances.filter((item) => item.status !== 'closed' && item.reviewTime);

  return (
    <StudentPage className="gap-5">
      {heading}
      {filters}
      <TwoColumns
        railWidth={340}
        railGap={16}
        rail={
          <>
            {bursary && next && (
              <Panel tone="green" className="flex flex-col gap-2.5">
                <p className="text-[12px] font-semibold leading-4 tracking-[0.72px] text-[#15803D]">WAITING ON YOU</p>
                <h2 className="font-jakarta text-[20px] font-bold leading-7 text-[#13241A]">{live ? next.shortTitle : 'Bursary receipts'}</h2>
                <p className="text-[14px] leading-[22px] text-[#33463A]">{live ? `Upload it to continue your ${bursary.title}.${bursary.closesOn ? ` Closes on ${bursary.closesOn}.` : ''}` : 'Upload your faculty dues and convocation fee receipts to unlock the final sign-off. Waiting since 14 Oct 2026.'}</p>
                <ActionButton className="w-full" onClick={() => openDialog({ type: 'upload', clearanceId: bursary.id, stepId: next.id })}>
                  {live ? 'Upload document' : 'Upload receipts'}
                  <Icon name="arrow" size={18} />
                </ActionButton>
              </Panel>
            )}
            {timed.length > 0 && (
              <Panel className="flex flex-col gap-3.5">
                <PanelTitle>Typical approval time</PanelTitle>
                {timed.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 text-[14px] leading-[22px]">
                    <span className="text-[#33463A]">{item.title.replace(' Clearance', '')}</span>
                    <span className="font-medium text-[#13241A]">{item.reviewTime}</span>
                  </div>
                ))}
                <span className="h-px bg-[#E2EBE5]" />
                <p className="text-[13px] leading-5 text-[#5E7165]">Working days after you submit everything required.</p>
              </Panel>
            )}
          </>
        }
      >
        <section aria-label="Activity" className="rounded-2xl border border-[#E2EBE5] bg-white p-7 max-sm:p-4">
          {shown.length === 0 && <p className="py-10 text-center text-[14px] leading-[22px] text-[#5E7165]">Nothing of this kind has happened yet.</p>}
          {days.map((day) => (
            <div key={day}>
              <h2 className="pb-[18px] pt-1.5 text-[12px] font-semibold leading-4 tracking-[0.72px] text-[#8A9A90]">{day}</h2>
              <ul>
                {shown
                  .filter((event) => event.dateGroup === day)
                  .map((event) => (
                    <EventRow key={event.id} event={event} last={event === shown[shown.length - 1]} />
                  ))}
              </ul>
            </div>
          ))}
        </section>
      </TwoColumns>
    </StudentPage>
  );
}
