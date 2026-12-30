'use client';

import React from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ClearUsMark } from '@/components/auth/ClearUsMark';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { schoolAddress } from '@/lib/schoolAddress';

/** Shown for a moment while the browser moves to the school's own address. */
export default function SchoolSplash({ code, name }: { code: string; name: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F7FBF8] px-4 py-28 font-sans text-[#13241A]">
        <div className="absolute left-5 top-10 sm:left-14">
          <ClearUsMark />
        </div>
        {/* The design sits this 107px above the middle of a 1119px page. */}
        <motion.div role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }} className="flex w-full max-w-[440px] flex-col items-center gap-5 text-center sm:-mt-[214px]">
          {hasUniversityCrest(code) ? <UniversityCrest code={code} width={104} height={100} className="h-[100px] w-[104px] object-contain" /> : <span className="flex h-[100px] scale-[2] items-center"><ClearUsMark iconOnly /></span>}
          <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44" fill="none" className="animate-spin">
            <circle cx="22" cy="22" r="20" stroke="#BBF7D0" strokeWidth="4" />
            <path d="M22 2A20 20 0 0 1 42 22" stroke="#16A34A" strokeWidth="4" />
          </svg>
          <h1 className="font-jakarta text-[26px] font-extrabold leading-[34px] sm:text-[30px] sm:leading-[38px]">Taking you to your school</h1>
          <p className="text-[16px] leading-6 text-[#5E7165]">{name}</p>
          <p className="flex items-center gap-2 rounded-full border border-[#E2EBE5] bg-white px-3.5 py-2 text-[14px] font-medium leading-[22px] text-[#33463A]">
            <Icon name="padlockSmall" size={13} className="text-[#15803D]" />
            {schoolAddress(code)}
          </p>
          <div className="h-1.5 w-[280px] max-w-full overflow-hidden rounded-full bg-[#BBF7D0]">
            <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.8, ease: 'easeInOut' }} className="h-full rounded-full bg-[#16A34A]" />
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
