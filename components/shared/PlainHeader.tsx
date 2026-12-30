import React from 'react';
import { LogoIcon } from '@/components/dashboard/staff/shared/StaffIcons';

/** The simple top bar on pages outside a workspace: the ClearUs logo, and one item on the right. */
export default function PlainHeader({ className = 'px-5 sm:px-10 xl:px-30', children }: { className?: string; children?: React.ReactNode }) {
  return (
    <header className={`flex h-[77px] shrink-0 items-center justify-between gap-4 border-b border-[#E2EBE5] bg-white text-[15px] font-medium leading-[18px] text-[#33463A] ${className}`}>
      <div className="flex items-center gap-2">
        <LogoIcon />
        <div className="flex flex-col gap-[5px]">
          <span className="font-jakarta text-[16px] font-bold leading-4 text-[#13241A]">
            Clear<span className="text-[#16A34A]">Us</span>
          </span>
          <span className="text-[8px] font-medium leading-2 tracking-[-0.16px] text-[#8A9A90]">Academic Network</span>
        </div>
      </div>
      {children}
    </header>
  );
}

export const headerLink = 'rounded-sm transition-colors hover:text-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A]';
