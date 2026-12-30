import React from 'react';
import Link from 'next/link';

const link = 'transition-colors hover:text-[#13241A]';

export default function PublicFooter() {
  return (
    <footer className="flex shrink-0 flex-col items-center justify-between gap-4 border-t border-[#E2EBE5] px-5 py-7 text-[13px] leading-4 text-[#5E7165] sm:flex-row sm:px-10 xl:px-20">
      <span>© 2026 ClearUs Digital Infrastructure Limited</span>
      <span>
        <Link href="/privacy" className={link}>Privacy</Link>
        {' · '}
        <Link href="/terms" className={link}>Terms</Link>
        {' · '}
        <a href="mailto:support@clearus.tech" className={link}>Contact</a>
      </span>
    </footer>
  );
}
