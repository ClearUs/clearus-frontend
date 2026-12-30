'use client';

import React from 'react';
import { ClearUsMark } from '@/components/auth/ClearUsMark';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { FOCUS } from '@/components/dashboard/student/shared/StudentUI';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { useRootUrl } from '@/lib/rootUrl';
import { schoolAddress } from '@/lib/schoolAddress';
import type { Institution } from '@/types';

/** The school this portal belongs to, and the way to pick another one. */
export default function SchoolHeader({ institution }: { institution: Institution }) {
  const chooseSchool = useRootUrl('/auth');
  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-[30px] sm:px-[45px]">
      <div className="flex min-h-[46px] min-w-0 items-center gap-2">
        {hasUniversityCrest(institution.code) ? <UniversityCrest code={institution.code} className="h-[46px] w-[47px] shrink-0 object-contain" /> : <ClearUsMark iconOnly />}
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-[14px] tracking-[-0.28px]">{institution.name}</p>
          <p className="truncate text-[13px] leading-5 text-[#15803D]">{schoolAddress(institution.code)}</p>
        </div>
      </div>
      <a href={chooseSchool} aria-label="Change university" className={`flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#C9D8CE] bg-white px-3 text-[14px] font-medium leading-[22px] text-[#33463A] transition-colors hover:border-[#16A34A] hover:text-[#15803D] sm:px-3.5 ${FOCUS}`}>
        <Icon name="building" size={16} />
        <span className="hidden sm:inline">Change university</span>
      </a>
    </header>
  );
}
