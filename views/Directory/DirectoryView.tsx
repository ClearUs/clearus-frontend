'use client';

import React, { Suspense, use, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Chevron18Icon, SearchGrey20Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import SchoolList, { SchoolListLoading, type SchoolFilters } from '@/components/directory/SchoolList';
import PublicFooter from '@/components/shared/PublicFooter';
import PublicHeader from '@/components/shared/PublicHeader';
import type { DirectorySchool } from '@/data/schoolDirectory';

const TYPES: { value: SchoolFilters['type']; label: string }[] = [
  { value: 'all', label: 'All schools' },
  { value: 'federal', label: 'Federal' },
  { value: 'state', label: 'State' },
  { value: 'private', label: 'Private' }
];

const NO_FILTERS: SchoolFilters = { search: '', state: '', type: 'all' };

export default function DirectoryView({ schools }: { schools: Promise<DirectorySchool[]> }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const searchRef = useRef<HTMLInputElement>(null);
  const change = (next: Partial<SchoolFilters>) => setFilters((current) => ({ ...current, ...next }));

  return (
    <MotionConfig reducedMotion="user">
      <PublicHeader helpSubject="Help finding my university" />
      <div className="flex min-h-screen flex-col bg-white px-2.5 pt-2.5 text-[#13241A]">
        <main className="flex flex-1 flex-col">
          <section className="relative overflow-hidden rounded-b-2xl bg-linear-to-b from-[#DCFCE7] to-white to-85% px-3 pb-14 pt-[118px] sm:px-10 sm:pt-[150px]">
            <span aria-hidden="true" className="absolute -left-40 top-35 h-[1172px] w-[560px] rounded-[50%] bg-[#BBF7D0] blur-[60px] max-lg:-left-100" />
            <span aria-hidden="true" className="absolute -right-30 top-84 h-[809px] w-[520px] rounded-[50%] bg-[#BBF7D0] blur-[60px] max-lg:-right-90" />
            <div className="relative flex flex-col items-center gap-4">
              <h1 className="text-center font-jakarta text-[34px] font-bold leading-10 tracking-[-0.66px] sm:text-[44px] sm:leading-[52px]">Find your university</h1>
              <p className="max-w-[640px] text-center text-[16px] leading-6 text-[#5E7165] sm:text-[17px] sm:leading-[26px]">
                ClearUs gives every school its own portal. Pick yours to sign in or create your account. You can’t switch schools after you register.
              </p>
              <div className="flex w-full max-w-[709px] flex-col gap-3 sm:flex-row sm:items-center">
                <label className="flex h-[54px] min-w-0 items-center gap-3 rounded-xl border border-[#C9D8CE] px-5 shadow-[0_8px_20px_-4px_rgba(20,83,45,0.08)] transition-colors focus-within:border-[#16A34A] sm:w-[560px]">
                  <SearchGrey20Icon className="shrink-0" />
                  <input
                    ref={searchRef}
                    type="search"
                    aria-label="Search by school name or abbreviation"
                    placeholder="Search by school name or abbreviation"
                    value={filters.search}
                    onChange={(event) => change({ search: event.target.value })}
                    className="h-full w-full min-w-0 truncate bg-transparent text-[16px] leading-[19px] outline-none placeholder:text-[#8A9A90]"
                  />
                </label>
                <span className="relative flex h-[53px] shrink-0 items-center justify-between gap-2.5 rounded-xl border border-[#C9D8CE] px-[18px] text-[16px] font-medium leading-[19px] text-[#33463A] transition-colors focus-within:border-[#16A34A] hover:border-[#8A9A90]">
                  {filters.state || 'All states'}
                  <Chevron18Icon className="shrink-0" />
                  <select
                    aria-label="State"
                    value={filters.state}
                    onChange={(event) => change({ state: event.target.value })}
                    className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
                  >
                    <option value="">All states</option>
                    <Suspense>
                      <StateOptions schools={schools} />
                    </Suspense>
                  </select>
                </span>
              </div>
              <div role="group" aria-label="Type of school" className="flex flex-wrap justify-center gap-2">
                {TYPES.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filters.type === value}
                    onClick={() => change({ type: value })}
                    className={`h-[35px] cursor-pointer rounded-xl border text-[13px] font-semibold leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${
                      filters.type === value ? 'border-[#16A34A] bg-[#16A34A] px-[11px] text-white' : 'border-[#E2EBE5] px-3 text-[#5E7165] hover:border-[#C9D8CE] hover:text-[#33463A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <div className="mx-auto flex w-full max-w-[1260px] flex-col gap-6 py-10 max-xl:px-3 sm:py-12 sm:max-xl:px-10">
            <Suspense fallback={<SchoolListLoading />}>
              <SchoolList
                schools={schools}
                filters={filters}
                onClear={() => {
                  setFilters(NO_FILTERS);
                  searchRef.current?.focus();
                }}
              />
            </Suspense>
          </div>
        </main>
        <PublicFooter />
      </div>
    </MotionConfig>
  );
}

function StateOptions({ schools }: { schools: Promise<DirectorySchool[]> }) {
  const states = [...new Set(use(schools).flatMap((school) => school.state ?? []))].sort();
  return states.map((state) => (
    <option key={state} value={state}>
      {state}
    </option>
  ));
}
