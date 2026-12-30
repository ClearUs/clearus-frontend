'use client';

import React, { useEffect } from 'react';
import { MotionConfig, motion } from 'framer-motion';

const ACTION = 'inline-flex h-14 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

export const primaryAction = `${ACTION} bg-[#16A34A] px-6 text-[16px] leading-[19px] text-white hover:bg-[#15803D]`;
export const outlineAction = `${ACTION} border border-[#16A34A] px-5 text-[14px] leading-5 text-[#15803D] hover:bg-[#F0FDF4]`;

export function SystemPage({ title, header, className = '', children }: { title: string; header: React.ReactNode; className?: string; children: React.ReactNode }) {
  // Next.js ignores metadata from these files once a matching page has started.
  useEffect(() => {
    document.title = `${title} | ClearUs`;
  }, [title]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen shrink-0 select-text flex-col bg-[#F7FBF8] font-sans text-[#13241A]">
        {header}
        <main className={`relative flex flex-1 flex-col items-center overflow-hidden px-5 pb-16 ${className}`}>{children}</main>
      </div>
    </MotionConfig>
  );
}

/** Fades content in with a small rise. */
export function Rise({ delay = 0, className, children }: { delay?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, delay, ease: 'easeOut' }} className={className}>
      {children}
    </motion.div>
  );
}

interface SystemMessageProps {
  title: React.ReactNode;
  titleClassName?: string;
  text: React.ReactNode;
  textClassName?: string;
  children: React.ReactNode;
}

export function SystemMessage({ title, titleClassName = 'sm:leading-11', text, textClassName = '', children }: SystemMessageProps) {
  return (
    <Rise delay={0.06} className="relative flex max-w-full flex-col items-center gap-5 text-center">
      <h1 className={`font-jakarta text-[30px] font-extrabold leading-9 tracking-[-0.01em] sm:text-[44px] ${titleClassName}`}>{title}</h1>
      <p className={`max-w-full text-[16px] leading-6 text-[#5E7165] [overflow-wrap:anywhere] sm:text-[17px] sm:leading-[26px] ${textClassName}`}>{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </Rise>
  );
}

/** The large faint status number, cut off by the bottom edge of its section. */
export function GhostNumber({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute bottom-[-0.323em] left-1/2 -ml-[0.02em] -translate-x-1/2 select-none whitespace-nowrap font-jakarta text-[min(600px,41.67vw)] font-medium leading-none tracking-[-0.04em] text-[#8A9A90] opacity-10">
      {children}
    </span>
  );
}
