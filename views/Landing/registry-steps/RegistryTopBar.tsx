'use client';

import React from 'react';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

interface RegistryTopBarProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  placeholder?: string;
  onShowToast?: (msg: string) => void;
}

function ClearUsLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="url(#reg_topbar_clearus_linear)" />
      <path
        d="M29.15 18.1514V23.6514M14.4834 20.4431V23.6514C14.4834 25.2098 16.9584 26.4014 19.9834 26.4014C23.0084 26.4014 25.4834 25.2098 25.4834 23.6514V20.4431M11.3667 17.3264L19.25 13.7514C19.4813 13.6505 19.731 13.5984 19.9834 13.5984C20.2358 13.5984 20.4854 13.6505 20.7167 13.7514L28.6 17.3264C28.755 17.4015 28.8857 17.5187 28.9772 17.6646C29.0686 17.8105 29.1171 17.9792 29.1171 18.1514C29.1171 18.3236 29.0686 18.4924 28.9772 18.6383C28.8857 18.7842 28.755 18.9014 28.6 18.9764L20.7167 22.5514C20.4854 22.6524 20.2358 22.7045 19.9834 22.7045C19.731 22.7045 19.4813 22.6524 19.25 22.5514L11.3667 18.9764C11.2117 18.9014 11.081 18.7842 10.9896 18.6383C10.8496 18.4924 10.8496 18.3236 10.8496 18.1514C10.8496 17.9792 10.8981 17.8105 10.9896 17.6646C11.081 17.5187 11.2117 17.4015 11.3667 17.3264Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#DCFCE7"
      />
      <defs>
        <linearGradient id="reg_topbar_clearus_linear" x1="0" y1="0" x2="28.2885" y2="28.2885" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A34A" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function RegistryTopBar({
  searchQuery = '',
  onSearchChange,
  placeholder = 'Search clearances, units or officers',
  onShowToast,
}: RegistryTopBarProps) {
  return (
    <header className="h-10 sm:h-11 px-3 bg-white border-b border-[#E2EBE5] flex items-center justify-between gap-3 shrink-0 select-none">
      {/* Search Bar */}
      <div className="flex-1 max-w-72 relative">
        <div className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-[#8A9A90]">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-7 pl-8 pr-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[10.5px] text-[#13241A] placeholder-[#8A9A90] focus:outline-none focus:border-[#16A34A] focus:bg-white transition-colors"
        />
      </div>

      {/* Top Right: Notifications & School Domain */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onShowToast && onShowToast('3 pending notifications')}
          className="relative w-7 h-7 rounded-lg flex items-center justify-center text-[#5E7165] hover:bg-[#F7FAF8] border border-[#E2EBE5] transition-colors cursor-pointer"
          title="Notifications"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
        </button>

        {/* School Pill with ClearUs Logo matching Figma [630:38] */}
        <div className="flex items-center gap-2 pl-2.5 border-l border-[#E2EBE5]">
          <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 bg-white flex items-center justify-center shadow-2xs">
            <ClearUsLogo size={20} />
          </div>
          <div className="hidden sm:flex flex-col text-right leading-none">
            <span className="text-[10px] font-bold text-[#13241A] font-jakarta truncate max-w-44">
              {TEMPORARY_PRESENTATION_DEMO_MODE ? 'Demo University' : 'Federal University of Technology, Owerri'}
            </span>
            <span className="text-[8px] text-[#15803D] font-mono mt-0.5">
              {TEMPORARY_PRESENTATION_DEMO_MODE ? 'youruniversity.clearus.tech' : 'futo.clearus.tech'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
