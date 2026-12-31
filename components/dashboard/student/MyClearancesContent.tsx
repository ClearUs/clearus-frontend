'use client';

import React, { useState } from 'react';
import { ClearanceHeader } from '@/components/dashboard/student/shared/ClearanceParts';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FOCUS, SearchBox, StudentPage } from '@/components/dashboard/student/shared/StudentUI';
import type { ClearanceItem } from '@/data/studentClearances';

type Filter = 'all' | 'progress' | 'approved' | 'locked';

const FILTERS: { value: Filter; label: string; matches: (item: ClearanceItem) => boolean }[] = [
  { value: 'all', label: 'All', matches: () => true },
  { value: 'progress', label: 'In progress', matches: (item) => !['approved', 'locked', 'closed'].includes(item.status) },
  { value: 'approved', label: 'Approved', matches: (item) => item.status === 'approved' },
  { value: 'locked', label: 'Locked', matches: (item) => item.status === 'locked' },
];

const NOTE = { green: 'text-[#15803D]', grey: 'text-[#8A9A90]', red: 'text-[#B42318]', amber: 'text-[#B54708]' };

export default function MyClearancesContent() {
  const { clearances, openClearance } = useStudentPortal();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const term = query.trim().toLowerCase();
  const found = clearances.filter((item) => [item.title, item.department, item.officer].some((text) => text.toLowerCase().includes(term)));
  const shown = found.filter(FILTERS.find((item) => item.value === filter)!.matches);

  return (
    <StudentPage className="gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="font-jakarta text-[24px] font-bold leading-[30px] text-[#13241A]">My Clearances</h1>
        <p className="text-[14px] leading-[17px] text-[#5E7165] max-sm:leading-5">Search all your clearances. Open one to see its steps and upload the required documents.</p>
      </header>

      <div className="flex items-center gap-3.5 max-md:flex-col max-md:items-stretch">
        <SearchBox label="Search clearances" value={query} onChange={setQuery} className="w-[380px] shrink-0 max-lg:w-auto max-lg:shrink max-lg:grow" />
        <div role="group" aria-label="Filter clearances" className="flex gap-3.5 max-md:-mx-4 max-md:gap-2 max-md:overflow-x-auto max-md:px-4 max-md:[scrollbar-width:none]">
          {FILTERS.map((item) => {
            const active = item.value === filter;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.value)}
                className={cx(
                  'flex shrink-0 cursor-pointer items-center gap-1.5 self-center rounded-xl px-3.5 text-[13px] font-medium leading-4 transition-colors',
                  FOCUS,
                  active ? 'h-9 bg-[#16A34A] text-white' : 'h-[38px] border border-[#E2EBE5] bg-white text-[#13241A] hover:border-[#C9D8CE]'
                )}
              >
                {item.label}
                <span className={cx('text-[12px] font-semibold', active ? 'text-[#BBF7D0]' : 'text-[#8A9A90]')}>{item.value === 'all' ? found.length : clearances.filter(item.matches).length}</span>
              </button>
            );
          })}
        </div>
      </div>

      {shown.length === 0 && (
        <section className="flex flex-col items-center gap-2.5 rounded-2xl border border-[#E2EBE5] bg-white px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
            <Icon name="search" size={22} />
          </span>
          <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">
            {term ? `No clearances match “${query.trim()}”` : 'No clearances here yet'}
          </h2>
          <p className="text-[14px] leading-[17px] text-[#5E7165]">{term ? 'Check the spelling or try a clearance name like Library, Department or Bursary.' : 'Choose another filter to see your clearances.'}</p>
          <ActionButton
            variant="outline"
            className="h-[39px]"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
          >
            {term ? 'Clear search' : 'Show all'}
          </ActionButton>
        </section>
      )}

      {shown.map((clearance) => (
        <article
          key={clearance.id}
          className={cx(
            'rounded-2xl border bg-white p-5 max-sm:p-4',
            clearance.status === 'hold' ? 'border-[#FECDCA]' : ['action_required', 'ready', 'in_review', 'returned'].includes(clearance.status) ? 'border-[#16A34A]' : 'border-[#E2EBE5]'
          )}
        >
          <ClearanceHeader clearance={clearance}>
            <span className="flex shrink-0 items-center gap-4">
              <span className={cx('text-[13px] leading-5 max-sm:hidden', NOTE[clearance.progressTone])}>{clearance.progressNote}</span>
              <button
                type="button"
                aria-label={`View steps, ${clearance.title}`}
                onClick={() => openClearance(clearance.id)}
                className={cx(
                  'flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#C9D8CE] px-3 text-[13px] font-medium leading-4 transition-colors hover:bg-[#F0FDF4]',
                  clearance.status === 'locked' ? 'text-[#8A9A90]' : 'text-[#15803D]',
                  FOCUS
                )}
              >
                <span className="max-sm:hidden">View steps</span>
                <Icon name="arrow" size={16} />
              </button>
            </span>
          </ClearanceHeader>
        </article>
      ))}
    </StudentPage>
  );
}
