'use client';

import React, { use, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import SchoolCard, { Crest, SchoolCardSkeleton } from '@/components/directory/SchoolCard';
import { findCrest } from '@/data/schoolCrests';
import type { DirectorySchool, SchoolType } from '@/data/schoolDirectory';

const PAGE_SIZE = 15;
const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';
const REQUEST = `flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] px-5 text-[14px] font-semibold leading-5 text-white transition-colors hover:bg-[#15803D] ${FOCUS}`;

export interface SchoolFilters {
  search: string;
  state: string;
  type: 'all' | SchoolType;
}

function ListHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 aria-live="polite" className="font-jakarta text-[20px] font-bold leading-[25px]">{children}</h2>
      <span className="shrink-0 text-[14px] leading-[17px] text-[#5E7165]">Sorted A–Z</span>
    </div>
  );
}

export function SchoolListLoading() {
  return (
    <div className="flex flex-col gap-6">
      <ListHead>Loading universities…</ListHead>
      <div aria-hidden="true" className={GRID}>
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <SchoolCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

interface SchoolListProps {
  schools: Promise<DirectorySchool[]>;
  filters: SchoolFilters;
  onClear: () => void;
}

export default function SchoolList({ schools, filters, onClear }: SchoolListProps) {
  const all = use(schools);
  const search = filters.search.trim();
  const text = search.toLowerCase();
  const matches = all.filter(
    (school) =>
      (filters.type === 'all' || school.type === filters.type) &&
      (!filters.state || school.state === filters.state) &&
      (!text || [school.name, school.code, school.shortName].some((name) => name?.toLowerCase().includes(text)))
  );

  // "Load more" belongs to the filters it was pressed under.
  const filterKey = `${text}|${filters.state}|${filters.type}`;
  const [loaded, setLoaded] = useState({ filterKey, count: PAGE_SIZE });
  const count = loaded.filterKey === filterKey ? loaded.count : PAGE_SIZE;

  if (matches.length === 0) return <NoSchools search={search} filtered={filterKey !== '||all'} onClear={onClear} />;

  return (
    <>
      <ListHead>
        {matches.length} {matches.length === 1 ? 'university' : 'universities'} on ClearUs
      </ListHead>
      <ul className={GRID}>
        {matches.slice(0, count).map((school, index) => (
          <motion.li
            key={school.code}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: (index % PAGE_SIZE) * 0.02, ease: 'easeOut' }}
          >
            <SchoolCard school={school} />
          </motion.li>
        ))}
      </ul>
      {count < matches.length && (
        <button
          type="button"
          onClick={() => setLoaded({ filterKey, count: count + PAGE_SIZE })}
          className={`h-12 cursor-pointer self-center rounded-xl bg-[#14532D] px-5 text-[14px] font-semibold leading-[17px] text-white transition-colors hover:bg-[#15803D] ${FOCUS}`}
        >
          Load more...
        </button>
      )}
      <section className="flex flex-col items-start justify-between gap-5 rounded-[20px] border border-[#BBF7D0] bg-[#F0FDF4] p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="flex flex-col gap-1">
          <h2 className="font-jakarta text-[20px] font-bold leading-[25px]">Can’t find your school?</h2>
          <p className="text-[15px] leading-[18px] text-[#33463A]">Ask your Registry to bring your school onto ClearUs, or send us the details and we’ll contact them.</p>
        </div>
        <Link href="/request-school" className={REQUEST}>
          Request my school
        </Link>
      </section>
    </>
  );
}

function NoSchools({ search, filtered, onClear }: { search: string; filtered: boolean; onClear: () => void }) {
  let title = 'Universities are currently being onboarded';
  if (search) title = `${search} isn’t on ClearUs yet`;
  else if (filtered) title = 'No universities match these filters';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }} className="flex flex-col items-center gap-4 py-10 text-center sm:py-14">
      <Crest src={findCrest(search)} className="h-18" />
      <h2 aria-live="polite" className="max-w-full font-jakarta text-[24px] font-bold leading-[30px] tracking-[-0.14px] [overflow-wrap:anywhere] sm:text-[28px] sm:leading-[34px]">
        {title}
      </h2>
      <p className="max-w-[520px] text-[16px] leading-6 text-[#5E7165]">
        Schools join ClearUs through their Registry. Tell us about your school and we’ll reach out to its Registry for you.
      </p>
      <div className="flex flex-wrap items-start justify-center gap-3">
        {filtered && (
          <button type="button" onClick={onClear} className={`h-[46px] cursor-pointer rounded-xl border border-[#16A34A] bg-white px-5 text-[14px] font-semibold leading-5 text-[#15803D] transition-colors hover:bg-[#F0FDF4] ${FOCUS}`}>
            Clear search
          </button>
        )}
        <Link href={search ? `/request-school?school=${encodeURIComponent(search)}` : '/request-school'} className={REQUEST}>
          Request my school
        </Link>
      </div>
    </motion.div>
  );
}
