'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogoIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { headerLink } from '@/components/shared/PlainHeader';

/** Top bar of the public pages. It stays in view and turns solid once the page scrolls. */
export default function PublicHeader({ helpSubject }: { helpSubject: string }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 15);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b px-4 transition-all duration-300 sm:px-6 ${
        isScrolled ? 'border-[#E2EBE5]/70 bg-white/90 py-2 backdrop-blur-md' : 'border-transparent pb-[19px] pt-5'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-280 items-center justify-between sm:px-6">
        <Link href="/" className="flex items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A]">
          <LogoIcon />
          <span className="flex flex-col gap-[5px]">
            <span className="font-jakarta text-[16px] font-bold leading-4 text-[#13241A]">
              Clear<span className="text-[#16A34A]">Us</span>
            </span>
            <span className="text-[8px] font-medium leading-2 tracking-[-0.16px] text-[#8A9A90]">Academic Network</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 text-[15px] font-medium leading-[18px] text-[#33463A] sm:gap-6">
          <Link href="/" className={headerLink}>
            Back to home
          </Link>
          <a href={`mailto:support@clearus.tech?subject=${encodeURIComponent(helpSubject)}`} className={headerLink}>
            Help
          </a>
        </nav>
      </div>
    </header>
  );
}
