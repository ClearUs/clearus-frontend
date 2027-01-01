'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import {
  BellDotIcon,
  BellIcon,
  HelpButtonIcon,
  LogoIcon,
  MoonIcon,
  Search24Icon,
  SearchIcon,
  SunIcon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Chip, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { STUDENT_STATUS_CHIP, type OfficerNotification, type StudentRecord } from '@/data/staffOfficer';
import type { Institution } from '@/types';

interface StaffHeaderBarProps {
  institution: Institution;
  notifications: OfficerNotification[];
  /** The sample students are searched on the page, real ones by the API. */
  searchStudents: (query: string, signal: AbortSignal) => StudentRecord[] | Promise<StudentRecord[]>;
  /** Where the notifications panel links to. */
  activityName?: string;
  onMarkAllRead: () => void;
  onOpenActivity: () => void;
  /** Opens what a real notification is about. */
  onOpenNotification?: (id: string) => void;
  onOpenStudent: (id: string) => void;
  onSeeAllResults: (query: string) => void;
  onHelp: () => void;
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';
const PANEL = 'absolute z-10 overflow-hidden rounded-2xl border border-[#E2EBE5] bg-white shadow-[0_16px_40px_-8px_rgba(20,83,45,0.20)]';
const PANEL_MOTION = {
  initial: { opacity: 0, y: -6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.16, ease: 'easeOut' as const },
};

const NOBODY: StudentRecord[] = [];

/** Results for the typed words. The page answers at once; the API after a short pause. */
function useSearch(term: string, search: StaffHeaderBarProps['searchStudents']) {
  const [found, setFound] = useState<{ term: string; results: StudentRecord[] }>({ term: '', results: NOBODY });
  const latest = useRef(search);
  useEffect(() => {
    latest.current = search;
  });

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const answer = latest.current(term, controller.signal);
    if (Array.isArray(answer)) {
      // The sample list is ready already: show it with this keystroke.
       
      setFound({ term, results: answer });
      return;
    }
    answer.then((results) => !controller.signal.aborted && setFound({ term, results })).catch(() => undefined);
    return () => controller.abort();
  }, [term]);

  if (!term) return { results: NOBODY, searched: false };
  // While the next answer loads, the last one stays.
  return { results: found.results, searched: found.term === term };
}

export default function StaffHeaderBar({
  institution,
  notifications,
  searchStudents,
  activityName = 'My Activity',
  onMarkAllRead,
  onOpenActivity,
  onOpenNotification,
  onOpenStudent,
  onSeeAllResults,
  onHelp,
}: StaffHeaderBarProps) {
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<'search' | 'notifications' | null>(null);
  // Same as the student header: only light screens are designed, so this records the choice.
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const term = query.trim();
  const { results, searched } = useSearch(open === 'search' ? term : '', searchStudents);
  const unread = notifications.some((item) => item.unread);
  const domain = institution.domain ?? `${institution.code.toLowerCase()}.clearus.tech`;

  const openStudent = (id: string) => {
    setOpen(null);
    setQuery('');
    onOpenStudent(id);
  };

  return (
    <div ref={root} className="relative z-30 shrink-0">
      <header className="relative z-20 flex h-[75px] items-center justify-between gap-4 border-b-[1.2px] border-[#E2EBE5] bg-[#F7FBF8] pl-5 pr-4 lg:pr-[31px]">
        <label className="flex h-[46px] w-full min-w-0 max-w-[282px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 transition-colors focus-within:border-[#C9D8CE]">
          <SearchIcon className="shrink-0" />
          <span className="sr-only">Search clearances or documents</span>
          <input
            type="search"
            value={query}
            placeholder="Search clearances or documents"
            onFocus={() => setOpen('search')}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen('search');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && results[0]) openStudent(results[0].id);
            }}
            className="w-full min-w-0 bg-transparent text-[14px] leading-[22px] text-[#13241A] caret-[#15803D] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
          />
        </label>

        <div className="flex shrink-0 items-center gap-[15px]">
          <div role="group" aria-label="Theme" className="hidden h-[46px] items-center gap-[5px] rounded-xl border border-[#E2EBE5] bg-white px-1 md:flex">
            {([['dark', MoonIcon], ['light', SunIcon]] as const).map(([value, Icon]) => (
              <button
                key={value}
                type="button"
                aria-label={value === 'dark' ? 'Dark theme' : 'Light theme'}
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className={`cursor-pointer rounded-lg transition-colors ${FOCUS} ${value === 'dark' && theme === 'dark' ? 'bg-[#15803D]/10 text-[#15803D]' : 'text-black'}`}
              >
                <Icon />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Contact the Registry" onClick={onHelp} className={`hidden cursor-pointer rounded-xl transition-opacity hover:opacity-80 md:block ${FOCUS}`}>
            <HelpButtonIcon />
          </button>
          <button
            type="button"
            aria-label={unread ? 'Notifications, some unread' : 'Notifications'}
            aria-expanded={open === 'notifications'}
            onClick={() => setOpen(open === 'notifications' ? null : 'notifications')}
            className={`flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#E2EBE5] bg-white transition-colors hover:bg-[#F7FBF8] ${FOCUS}`}
          >
            {unread ? <BellDotIcon /> : <BellIcon />}
          </button>
          <div className="flex items-center gap-2 lg:ml-[10px]">
            {hasUniversityCrest(institution.code) ? (
              <UniversityCrest code={institution.code} className="h-[46px] w-[47px] object-contain" />
            ) : (
              <LogoIcon />
            )}
            <div className="hidden flex-col lg:flex">
              <span className="whitespace-nowrap text-[14px] font-semibold leading-[14px] tracking-[-0.28px] text-[#13241A]">{institution.name}</span>
              <span className="whitespace-nowrap text-[13px] leading-5 text-[#15803D]">{domain}</span>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open === 'search' && term && searched && results.length === 0 && (
          <motion.div key="none" {...PANEL_MOTION} role="status" className={`${PANEL} left-3 top-16 flex h-[119px] w-[min(420px,calc(100vw-96px))] flex-col items-center gap-1.5 px-6 pt-6 lg:left-6`}>
            <Search24Icon />
            <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">No student found for “{term}”</p>
            <p className="text-[13px] leading-4 text-[#5E7165]">Try a name or the full matric number.</p>
          </motion.div>
        )}

        {results.length > 0 && (
          <motion.div key="results" {...PANEL_MOTION} className={`${PANEL} left-3 top-16 w-[min(420px,calc(100vw-96px))] p-2 lg:left-6`}>
            <p className="px-3 py-2 text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#8A9A90]">STUDENTS MATCHING “{term}”</p>
            {results.slice(0, 3).map((student) => {
              const chip = STUDENT_STATUS_CHIP[student.status];
              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() => openStudent(student.id)}
                  className="flex h-[53px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left outline-none transition-colors first-of-type:bg-[#F0FDF4] hover:bg-[#F0FDF4] focus-visible:bg-[#F0FDF4] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16A34A]"
                >
                  <Avatar name={student.name} size={32} />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{student.name}</span>
                    <span className="text-[12px] leading-[15px] text-[#5E7165]">{student.matric}</span>
                  </span>
                  <Chip tone={chip.tone}>{chip.label}</Chip>
                </button>
              );
            })}
            <div className="flex h-9 items-center px-3">
              <TextButton
                className="text-[13px] leading-4"
                onClick={() => {
                  setOpen(null);
                  setQuery('');
                  onSeeAllResults(term);
                }}
              >
                See all results in Students
              </TextButton>
            </div>
          </motion.div>
        )}

        {open === 'notifications' && (
          <motion.section key="notifications" {...PANEL_MOTION} aria-label="Notifications" className={`${PANEL} right-[18px] top-[70px] w-[min(400px,calc(100vw-96px))]`}>
            <div className="flex h-[53px] items-center justify-between border-b border-[#E2EBE5] px-4">
              <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">Notifications</h2>
              <TextButton className="text-[13px] leading-4" onClick={onMarkAllRead}>
                Mark all as read
              </TextButton>
            </div>
            <ul className="max-h-[calc(100vh-190px)] overflow-y-auto">
              {notifications.map((item) => (
                <li key={item.id} className={`relative flex min-h-20 gap-3 border-b border-[#E2EBE5] px-4 py-3.5 transition-colors ${item.unread ? 'bg-[#F0FDF4]' : 'bg-white'}`}>
                  {onOpenNotification && (
                    <button
                      type="button"
                      aria-label={`Open ${item.title}`}
                      onClick={() => {
                        setOpen(null);
                        onOpenNotification(item.id);
                      }}
                      className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16A34A]"
                    />
                  )}
                  <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.unread ? 'bg-[#16A34A]' : 'bg-[#C9D8CE]'}`} />
                  <div className="flex flex-col gap-0.5">
                    <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{item.title}</p>
                    <p className="text-[12px] leading-[15px] text-[#5E7165]">{item.body}</p>
                    <p className="text-[12px] leading-[15px] text-[#8A9A90]">{item.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex h-11 items-center justify-center">
              <TextButton
                className="text-[13px] leading-4"
                onClick={() => {
                  setOpen(null);
                  onOpenActivity();
                }}
              >
                View all in {activityName}
              </TextButton>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
