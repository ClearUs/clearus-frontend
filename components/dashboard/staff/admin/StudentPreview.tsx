import React from 'react';
import { ArrowGreen16Icon, ArrowGrey16Icon, CheckWhite20Icon, LockGrey18Icon, SearchIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import type { Unit } from '@/data/staffAdmin';
import { lockedBehind, nameOf, officerIn, type BuilderClearance } from '@/data/staffBuilder';

export const PREVIEW_WIDTH = 1123;

type Status = 'approved' | 'action' | 'locked';

export interface PreviewRow {
  id: string;
  name: string;
  status: Status;
  steps: number;
  unlocksAfter?: string;
  detail: string;
}

function sampleRows(clearances: BuilderClearance[], units: Unit[]): PreviewRow[] {
  const visible = clearances.filter((clearance) => clearance.live && clearance.published);
  const approved = new Set(visible.slice(0, 2).filter(({ published }) => published && !lockedBehind(published, clearances)).map((clearance) => clearance.id));

  return visible.map(({ id, published }) => {
    const content = published!;
    const blocker = lockedBehind(content, clearances);
    const status: Status = approved.has(id) ? 'approved' : blocker && !approved.has(blocker.id) ? 'locked' : 'action';
    const unit = units.find((item) => item.id === content.unitId);
    const officer = officerIn(unit, content.officerId);
    return { id, name: nameOf(content), status, steps: content.steps.length, unlocksAfter: blocker && nameOf(blocker.published!), detail: [unit?.name, officer?.jobTitle ?? officer?.name].filter(Boolean).join(' · ') };
  });

}

/** A read-only My Clearances page, as a student partway through would see what is published now. */
export default function StudentPreview({ clearances, units, preview, thumbnail }: { clearances: BuilderClearance[]; units: Unit[]; /** The school's own preview, when there is one. */ preview?: PreviewRow[]; thumbnail?: boolean }) {
  const rows = preview ?? sampleRows(clearances, units);
  const filters: [string, number][] = [
    ['All', rows.length],
    ['In progress', rows.filter((row) => row.status === 'action').length],
    ['Approved', rows.filter((row) => row.status === 'approved').length],
    ['Locked', rows.filter((row) => row.status === 'locked').length],
  ];

  return (
    <span className="flex flex-col gap-5 text-left">
      <span className="flex flex-col gap-1">
        <span className="font-jakarta text-[24px] font-bold leading-[30px] text-[#13241A]">My Clearances</span>
        <span className="text-[14px] leading-[18px] text-[#5E7165]">Search all your clearances. Open one to see its steps and upload the required documents.</span>
      </span>

      <span className="flex flex-wrap items-center gap-3.5">
        <span className={`flex w-[380px] max-w-full items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 text-[14px] leading-[17px] text-[#8A9A90] ${thumbnail ? 'h-24' : 'h-11'}`}>
          <SearchIcon />
          Search clearances
        </span>
        {filters.map(([label, total], index) => (
          <span key={label} className={`flex h-[37px] items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-medium leading-4 ${index === 0 ? 'bg-[#16A34A] text-white' : 'border border-[#E2EBE5] bg-white text-[#13241A]'}`}>
            {label}
            <span className={`text-[12px] font-semibold leading-[15px] ${index === 0 ? 'text-[#BBF7D0]' : 'text-[#8A9A90]'}`}>{total}</span>
          </span>
        ))}
      </span>

      {rows.map((row, index) => (
        <span key={row.id} className={`flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-5 ${row.status === 'action' ? 'border-[#16A34A]' : 'border-[#E2EBE5]'}`}>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${row.status === 'approved' ? 'bg-[#16A34A]' : row.status === 'action' ? 'border-2 border-[#16A34A] bg-[#F0FDF4]' : 'border border-[#C9D8CE] bg-[#F7FBF8]'}`}>
            {row.status === 'approved' ? <CheckWhite20Icon /> : row.status === 'locked' ? <LockGrey18Icon /> : <span className="font-jakarta text-[16px] font-bold leading-6 text-[#15803D]">{index + 1}</span>}
          </span>
          <span className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
            <span className="flex flex-wrap items-center gap-2.5">
              <span className={`font-jakarta text-[16px] font-bold leading-[26px] ${row.status === 'locked' ? 'text-[#5E7165]' : 'text-[#13241A]'}`}>{row.name}</span>
              <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold leading-[19px] ${row.status === 'approved' ? 'bg-[#DCFCE7] text-[#15803D]' : row.status === 'action' ? 'bg-[#16A34A] text-white' : 'bg-[#F7FBF8] text-[#5E7165]'}`}>
                {row.status === 'approved' ? 'Approved' : row.status === 'action' ? 'Action required' : 'Locked'}
              </span>
            </span>
            <span className="text-[13px] leading-[22px] text-[#5E7165]">{row.detail}</span>
          </span>
          <span className={`text-[13px] leading-[22px] ${row.status === 'approved' ? 'text-[#15803D]' : 'text-[#8A9A90]'}`}>
            {row.status === 'locked' && row.unlocksAfter ? `Unlocks after ${row.unlocksAfter.replace(/ clearance$/i, '')}` : `${row.status === 'approved' ? row.steps : 0} of ${row.steps} steps`}
          </span>
          <span className={`flex h-[34px] items-center gap-1.5 rounded-[10px] border border-[#C9D8CE] px-3 text-[13px] font-medium leading-4 ${row.status === 'locked' ? 'text-[#8A9A90]' : 'text-[#15803D]'}`}>
            View steps {row.status === 'locked' ? <ArrowGrey16Icon /> : <ArrowGreen16Icon />}
          </span>
        </span>
      ))}

      {rows.length === 0 && <span className="rounded-2xl border border-[#E2EBE5] bg-white p-12 text-center text-[14px] leading-5 text-[#5E7165]">Nothing is published yet, so students don’t see any clearances.</span>}
    </span>
  );
}
