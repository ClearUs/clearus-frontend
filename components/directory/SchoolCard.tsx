'use client';

import React from 'react';
import Image from 'next/image';
import { LogoIcon, Pin14Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import type { DirectorySchool } from '@/data/schoolDirectory';
import { usePortalUrl } from '@/lib/rootUrl';

const CARD = 'flex h-full flex-col justify-between gap-[23px] rounded-[20px] border border-[#E2EBE5] bg-white p-6 shadow-[0_8px_24px_-6px_rgba(20,83,45,0.06)]';

export function Crest({ src, className }: { src?: string; className: string }) {
  if (!src) return <LogoIcon className={`aspect-square shrink-0 ${className}`} />;
  return <Image src={src} alt="" width={116} height={112} unoptimized className={`w-auto shrink-0 ${className}`} />;
}

export default function SchoolCard({ school }: { school: DirectorySchool }) {
  const portal = usePortalUrl(school.code);
  return (
    <article className={`${CARD} min-h-[218px] transition-[border-color,box-shadow] duration-200 hover:border-[#BBF7D0] hover:shadow-[0_12px_28px_-6px_rgba(20,83,45,0.14)]`}>
      <div className="flex items-center gap-3.5">
        <Crest src={school.crest} className="h-14" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="font-jakarta text-[16px] font-bold leading-[21px] text-[#13241A]">{school.name}</h3>
          {school.state && (
            <p className="flex items-center gap-1.5 text-[13px] leading-4 text-[#5E7165]">
              <Pin14Icon className="shrink-0" />
              {school.city ? `${school.city}, ${school.state}` : school.state}
            </p>
          )}
        </div>
      </div>
      <p className="flex justify-between gap-2 text-[13px] leading-4">
        <span className="min-w-0 truncate font-medium text-[#15803D]">{school.code}.clearus.tech</span>
        {school.students !== undefined && <span className="shrink-0 text-[#5E7165]">{school.students.toLocaleString('en-NG')} students</span>}
      </p>
      <a
        href={portal}
        className="flex h-[46px] items-center justify-center rounded-xl border border-[#16A34A] bg-white px-5 text-[14px] font-semibold leading-5 text-[#15803D] transition-colors hover:bg-[#F0FDF4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
      >
        Open {school.shortName ?? school.code.toUpperCase()} portal
      </a>
    </article>
  );
}

export function SchoolCardSkeleton() {
  return (
    <div className={`${CARD} min-h-[212px] *:animate-pulse`}>
      <div className="flex items-center gap-3.5">
        <span className="h-14 w-14 shrink-0 rounded-full bg-[#DCFCE7]" />
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="h-4 w-40 max-w-full rounded-lg bg-[#DCFCE7]" />
          <span className="h-3 w-[110px] max-w-full rounded-lg bg-[#DCFCE7]" />
        </span>
      </div>
      <span className="h-3 w-[300px] max-w-full rounded-lg bg-[#DCFCE7]" />
      <span className="h-11 w-[300px] max-w-full rounded-xl bg-[#DCFCE7]" />
    </div>
  );
}
