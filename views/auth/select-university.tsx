'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import AuthShell from '@/components/auth/AuthShell';
import { AuthHeading, AuthLink, HelpLine, supportEmail } from '@/components/auth/AuthUI';
import SchoolSplash from '@/components/auth/SchoolSplash';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { cx, FOCUS, SuccessMark } from '@/components/dashboard/student/shared/StudentUI';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { portalUrl } from '@/lib/rootUrl';

export interface SchoolChoice {
  code: string;
  name: string;
  place: string;
  crest?: string;
}

/** As many as the design lists; searching looks through all of them. */
const SHOWN = 6;

export default function SelectUniversity({ schools }: { schools: SchoolChoice[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<SchoolChoice | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const term = query.trim().toLowerCase();
  const found = term ? schools.filter((school) => `${school.name} ${school.code} ${school.place}`.toLowerCase().includes(term)) : schools.slice(0, SHOWN);

  const choose = (school: SchoolChoice) => {
    if (chosen) return;
    setChosen(school);
    const url = portalUrl(school.code.toLowerCase());
    timers.current = [window.setTimeout(() => setLeaving(true), 280), window.setTimeout(() => (url.startsWith('http') ? (window.location.href = url) : router.push(url)), 2080)];
  };

  if (chosen && leaving) return <SchoolSplash code={chosen.code} name={chosen.name} />;

  return (
    <AuthShell panel="select">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="relative flex w-full max-w-[704px] flex-col gap-[22px] rounded-[25px] bg-white p-5 shadow-[0_4px_25px_rgba(0,0,0,0.15)] sm:p-[25px]"
      >
        <Link href="/" aria-label="Back to the ClearUs website" className={cx('absolute right-4 top-4 rounded-lg p-2.5 text-[#13241A]/50 transition-colors hover:bg-[#F7FBF8] hover:text-[#13241A] sm:right-[15px] sm:top-[15px]', FOCUS)}>
          <Icon name="close" size={14} />
        </Link>
        <div className="pr-10">
          <AuthHeading title="Select your university">Search for your university or choose from the list below</AuthHeading>
        </div>
        <label className="flex h-[46px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 transition-colors focus-within:border-[#16A34A]">
          <Icon name="search" size={18} className="text-[#8A9A90]" />
          <span className="sr-only">Search university</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search university.." className="h-full w-full min-w-0 bg-transparent text-[16px] leading-[22px] outline-none placeholder:text-[#8A9A90] sm:text-[14px]" />
        </label>

        {found.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {found.map((school) => {
              const selected = chosen?.code === school.code;
              return (
                <motion.li key={school.code} layout="position" transition={{ duration: 0.18 }}>
                  <button
                    type="button"
                    onClick={() => choose(school)}
                    aria-pressed={selected}
                    className={cx('flex min-h-20 w-full cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-left transition-colors', FOCUS, selected ? 'border-[#15803D] bg-[#F0FDF4]' : 'border-[#C9D8CE] bg-white hover:border-[#16A34A] hover:bg-[#F7FBF8]')}
                  >
                    {hasUniversityCrest(school.code) ? (
                      <UniversityCrest code={school.code} className="h-[46px] w-[47px] shrink-0 object-contain" />
                    ) : school.crest ? (
                      <Image src={school.crest} alt="" width={47} height={46} className="h-[46px] w-[47px] shrink-0 object-contain" />
                    ) : (
                      <span className="flex h-[46px] w-[47px] shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
                        <Icon name="building" size={20} />
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[14px] font-semibold leading-[18px] tracking-[-0.28px] text-[#13241A] sm:leading-[14px]">{school.name}</span>
                      <span className="text-[13px] leading-5 text-[#5E7165]">{school.place}</span>
                    </span>
                    {selected ? (
                      <SuccessMark size={35} />
                    ) : (
                      <Icon name="arrow" size={18} className="mr-[3px] text-[#13241A]/50" />
                    )}
                  </button>
                </motion.li>
              );
            })}
          </ul>
        ) : (
          <div role="status" className="rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-6 py-10 text-center">
            <p className="text-[14px] font-semibold leading-5">{schools.length ? 'No university found' : 'No universities active yet'}</p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-5 text-[#5E7165]">
              {schools.length ? 'Check the spelling, or try the short name of your university.' : 'Universities are still being set up. Check back soon or contact your school registry.'}
            </p>
          </div>
        )}

        <HelpLine question="Didn’t see your university?">
          <AuthLink href={supportEmail('My university is not listed')}>Contact support</AuthLink>
        </HelpLine>
      </motion.div>
    </AuthShell>
  );
}
