'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { GhostNumber, SystemMessage, primaryAction } from '@/components/system/SystemParts';
import { useRootUrl } from '@/lib/rootUrl';
import FooterSection from '@/views/Landing/FooterSection';
import LandingNavbar from '@/views/Landing/Navbar';

/** 404: no page at this address. */
export default function NotFoundView() {
  const home = useRootUrl('/');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full select-text bg-white font-sans text-[#13241A]">
        <LandingNavbar />
        <main className="relative flex h-[640px] flex-col items-center overflow-hidden bg-[linear-gradient(#DCFCE7_43%,#FFFFFF_100%)] px-5 pt-[180px] sm:h-[975px] sm:pt-[297px]">
          <GhostNumber>404</GhostNumber>
          <SystemMessage title="We can’t find that page" text={<>The link may be old, or the page may have moved. <br className="hidden sm:block" />Check the address or go back to somewhere familiar.</>}>
            <a href={home} className={primaryAction}>Go to ClearUs home</a>
          </SystemMessage>
        </main>
        <FooterSection />
      </div>
    </MotionConfig>
  );
}
