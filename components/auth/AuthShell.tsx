'use client';

import React from 'react';
import Link from 'next/link';
import { MotionConfig } from 'framer-motion';
import BrandPanel, { type BrandPanelKind } from '@/components/auth/BrandPanel';
import SchoolHeader from '@/components/auth/SchoolHeader';
import type { Institution } from '@/types';

interface AuthShellProps {
  panel: BrandPanelKind;
  /** Shows the school bar on top. Without it the page belongs to no school yet. */
  institution?: Institution;
  /** Most cards sit 74px under the bar; the password confirmation sits in the middle. */
  centered?: boolean;
  children: React.ReactNode;
}

const footerLink = 'transition-colors hover:text-[#33463A] hover:underline';

/** Every sign-in page: the form on the left, the green panel on the right from 1024px. */
export default function AuthShell({ panel, institution, centered, children }: AuthShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-[#F7FBF8] font-sans text-[#13241A]">
        <div className="flex min-w-0 flex-1 flex-col">
          {institution && <SchoolHeader institution={institution} />}
          <main className={`flex flex-1 flex-col items-center px-4 pb-10 ${institution ? 'sm:px-[45px]' : 'pt-4 sm:px-[45px] sm:pt-[45px]'} ${centered ? 'justify-center pt-10' : institution ? 'pt-8 xl:pt-[74px]' : ''}`}>{children}</main>
          <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 pb-[35px] text-center text-[14px] leading-[14px] text-[#8A9A90]">
            <Link href="/privacy" className={footerLink}>Privacy</Link>
            <Link href="/terms" className={footerLink}>Terms</Link>
            <span>© {new Date().getFullYear()} ClearUs Digital Infrastructure Limited</span>
          </footer>
        </div>
        <aside className="hidden w-[44.86%] shrink-0 bg-[#14532D] lg:block">
          <div className="sticky top-0 h-screen min-h-[600px]">
            <BrandPanel kind={panel} />
          </div>
        </aside>
      </div>
    </MotionConfig>
  );
}
