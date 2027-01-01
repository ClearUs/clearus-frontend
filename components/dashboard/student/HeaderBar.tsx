'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { BellDotIcon, BellIcon, HelpButtonIcon, LogoIcon, MoonIcon, SearchIcon, SunIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { cx, FOCUS, LinkButton } from '@/components/dashboard/student/shared/StudentUI';
import { documentName } from '@/data/studentVault';
import type { NotificationItem } from '@/data/studentNotifications';
import type { ClearanceStatus } from '@/data/studentClearances';
import type { SearchResponse } from '@/lib/api/schema';
import { clock, isToday, shortDay } from '@/lib/live/format';

const PANEL = 'absolute z-10 overflow-hidden rounded-2xl border border-[#E2EBE5] bg-white shadow-[0_12px_32px_rgba(8,31,18,0.16)]';
const PANEL_MOTION = {
  initial: { opacity: 0, y: -6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.16, ease: 'easeOut' as const },
};

const STATUS_TEXT: Record<ClearanceStatus, string> = {
  approved: 'Approved',
  action_required: 'Action required',
  ready: 'Ready to start',
  in_review: 'In review',
  returned: 'Returned',
  hold: 'On hold',
  paused: 'Paused',
  locked: 'Locked',
  closed: 'Closed',
};

const BELL_ICON: Record<NotificationItem['iconType'], { icon: IconName; className: string }> = {
  clock: { icon: 'alert', className: 'bg-[#DCFCE7] text-[#15803D]' },
  upload: { icon: 'upload', className: 'bg-[#DCFCE7] text-[#15803D]' },
  approved: { icon: 'check', className: 'bg-[#16A34A] text-white' },
  unlocked: { icon: 'unlock', className: 'bg-[#DCFCE7] text-[#15803D]' },
  returned: { icon: 'alert', className: 'bg-[#FEE4E2] text-[#B42318]' },
};

interface SearchResult {
  id: string;
  icon: IconName;
  title: string;
  note: string;
  open: () => void;
}

type SearchGroup = { label: string; results: SearchResult[] };

/** The school's own search, a moment after the typing stops. Null while there is no answer yet. */
function useLiveSearch(query: string): SearchGroup[] | null {
  const { live, clearances, documents, openClearance, openDialog, openDocument, goTo } = useStudentPortal();
  const [answer, setAnswer] = useState<{ term: string; found: SearchResponse } | null>(null);
  const term = query.trim();
  const search = live?.search;

  useEffect(() => {
    if (!search || !term) return;
    const request = new AbortController();
    const timer = setTimeout(() => {
      search(term, request.signal)
        .then((found) => setAnswer({ term, found }))
        .catch(() => undefined);
    }, 250);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [search, term]);

  if (!answer || !term) return null;
  const { found } = answer;
  const holding = (stepId?: string | null) => clearances.find((item) => item.steps.some((step) => step.id === stepId));
  return [
    {
      label: 'CLEARANCES',
      results: found.clearances.items.flatMap((item) => {
        const clearance = clearances.find((entry) => entry.sessionId === item.session_id);
        return clearance ? [{ id: item.session_id, icon: 'clock' as const, title: item.name, note: `${STATUS_TEXT[clearance.status]} · ${clearance.progressNote}`, open: () => openClearance(clearance.id) }] : [];
      }),
    },
    {
      label: 'DOCUMENTS',
      results: found.documents.items.flatMap((item) => {
        const clearance = holding(item.step_id);
        if (item.status === 'needed') {
          const step = clearance?.steps.find((entry) => entry.id === item.step_id);
          if (!clearance || !step || (step.status !== 'pending' && step.status !== 'returned')) return [];
          return [{ id: step.id, icon: 'fileText' as const, title: item.name, note: `Needed · ${clearance.title}`, open: () => openDialog({ type: 'upload', clearanceId: clearance.id, stepId: step.id }) }];
        }
        const document = documents.find((entry) => entry.id === item.asset_id);
        return document ? [{ id: document.id, icon: 'fileText' as const, title: item.name, note: `${document.type} · ${document.size}`, open: () => openDocument(document.id) }] : [];
      }),
    },
    {
      label: 'NOTIFICATIONS',
      results: found.notifications.items.map((item) => ({ id: item.id, icon: 'alert' as const, title: item.title, note: isToday(item.created_at) ? `Today · ${clock(item.created_at)}` : shortDay(item.created_at), open: () => goTo('notifications') })),
    },
  ].filter((group) => group.results.length > 0);
}

/** Everything in the sample portal that matches what was typed, in the three groups of the design. */
function useSampleSearch(query: string): SearchGroup[] {
  const { clearances, documents, notifications, openClearance, openDialog, goTo } = useStudentPortal();
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const has = (...texts: string[]) => texts.some((text) => text.toLowerCase().includes(term));

  const needed = clearances.flatMap((clearance) => {
    const step = clearance.steps.find((item) => item.status === 'pending' || item.status === 'returned');
    if (!step) return [];
    const bursary = clearance.id === 'bursary';
    const title = bursary ? 'Bursary payment receipt' : step.shortTitle;
    if (!has(title, step.name)) return [];
    return [{ id: step.id, icon: 'fileText' as const, title, note: `Needed · upload your ${bursary ? 'receipt' : 'document'}`, open: () => openDialog({ type: 'upload', clearanceId: clearance.id, stepId: step.id }) }];
  });

  return [
    {
      label: 'CLEARANCES',
      results: clearances
        .filter((item) => has(item.title, item.department, item.officer))
        .map((item) => ({ id: item.id, icon: 'clock' as const, title: item.title, note: item.status === 'closed' ? STATUS_TEXT.closed : `${STATUS_TEXT[item.status]} · ${item.progressNote}`, open: () => openClearance(item.id) })),
    },
    {
      label: 'DOCUMENTS',
      results: [
        ...needed,
        ...documents
          .filter((item) => has(documentName(item), item.fileName))
          .map((item) => ({ id: item.id, icon: 'fileText' as const, title: documentName(item), note: `${item.type} · ${item.size}`, open: () => openDialog({ type: 'preview', document: item }) })),
      ],
    },
    {
      label: 'NOTIFICATIONS',
      results: notifications
        .filter((item) => has(item.title))
        .map((item) => ({ id: item.id, icon: 'alert' as const, title: item.title, note: item.group === 'TODAY' ? `Today · ${item.time}` : item.time, open: () => goTo('notifications') })),
    },
  ].filter((group) => group.results.length > 0);
}

export default function HeaderBar({ className }: { className?: string }) {
  const { live, institution, notifications, unreadCount, goTo, openDialog, readNotification, readAllNotifications } = useStudentPortal();
  const root = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<'search' | 'notifications' | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Only light screens are designed, so this records the choice.
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const liveGroups = useLiveSearch(query);
  const sampleGroups = useSampleSearch(query);
  const groups = live ? liveGroups ?? [] : sampleGroups;
  const total = groups.reduce((sum, group) => sum + group.results.length, 0);
  const domain = institution.domain ?? `${institution.code.toLowerCase()}.clearus.tech`;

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

  const follow = (result: SearchResult) => {
    setOpen(null);
    setQuery('');
    result.open();
  };

  return (
    <div ref={root} className={cx('relative z-20 shrink-0', className)}>
      <header className="relative z-20 flex h-[75px] items-center justify-between gap-4 border-b-[1.2px] border-[#E2EBE5] bg-[#F7FBF8] pl-5 pr-4 max-sm:gap-2.5 max-sm:px-3 lg:pr-[31px]">
        <label className="flex h-[46px] w-full min-w-0 max-w-[282px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 transition-colors focus-within:border-[#C9D8CE] max-sm:px-3">
          <SearchIcon className="shrink-0" />
          <span className="sr-only">Search clearances or documents</span>
          <input
            type="search"
            value={query}
            placeholder="Search clearances or documents"
            onFocus={() => setOpen('search')}
            onChange={(event) => {
              setQuery(event.target.value);
              setShowAll(false);
              setOpen('search');
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || total === 0) return;
              if (total === 1 || showAll) follow(groups[0].results[0]);
              else setShowAll(true);
            }}
            className="w-full min-w-0 bg-transparent text-[14px] leading-[22px] text-[#13241A] caret-[#15803D] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
          />
        </label>

        <div className="flex shrink-0 items-center gap-[15px] max-sm:gap-2.5">
          <div role="group" aria-label="Theme" className="hidden h-[46px] items-center gap-[5px] rounded-xl border border-[#E2EBE5] bg-white px-1 md:flex">
            {([['dark', MoonIcon], ['light', SunIcon]] as const).map(([value, ThemeIcon]) => (
              <button
                key={value}
                type="button"
                aria-label={value === 'dark' ? 'Dark theme' : 'Light theme'}
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className={cx('cursor-pointer rounded-lg transition-colors', FOCUS, value === 'dark' && theme === 'dark' ? 'bg-[#15803D]/10 text-[#15803D]' : 'text-black')}
              >
                <ThemeIcon className={value === 'light' ? '[&_path]:fill-[#15803D]' : undefined} />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Contact the Registry" onClick={() => openDialog({ type: 'registry' })} className={cx('hidden cursor-pointer rounded-xl transition-opacity hover:opacity-80 md:block', FOCUS)}>
            <HelpButtonIcon />
          </button>
          <button
            type="button"
            aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            aria-expanded={open === 'notifications'}
            onClick={() => setOpen(open === 'notifications' ? null : 'notifications')}
            className={cx('flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#E2EBE5] bg-white transition-colors hover:bg-[#F7FBF8]', FOCUS)}
          >
            {unreadCount ? <BellDotIcon /> : <BellIcon />}
          </button>
          <div className="flex items-center gap-2 lg:ml-[10px]">
            {hasUniversityCrest(institution.code) ? (
              <UniversityCrest code={institution.code} className="h-[46px] w-[47px] object-contain max-sm:h-9 max-sm:w-9" />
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
        {open === 'search' && total > 0 && (
          <motion.div key="results" {...PANEL_MOTION} className={cx(PANEL, 'left-5 top-[72px] w-[min(440px,calc(100vw-112px))] max-sm:left-3 max-sm:w-[calc(100vw-96px)]')}>
            <div className="max-h-[min(560px,calc(100vh-180px))] overflow-y-auto">
              {groups.map((group) => (
                <div key={group.label}>
                  <p className="bg-[#F7FBF8] px-5 py-2.5 text-[12px] font-semibold leading-4 tracking-[0.72px] text-[#8A9A90]">{group.label}</p>
                  {(showAll ? group.results : group.results.slice(0, 1)).map((result) => (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => follow(result)}
                      className="flex min-h-[67px] w-full cursor-pointer items-center gap-3 px-5 py-3 text-left outline-none transition-colors hover:bg-[#F7FBF8] focus-visible:bg-[#F0FDF4]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F0FDF4] text-[#15803D]">
                        <Icon name={result.icon} size={18} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-px">
                        <span className="truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{result.title}</span>
                        <span className="truncate text-[13px] leading-5 text-[#5E7165]">{result.note}</span>
                      </span>
                      <Icon name="arrow" size={16} className="text-[#8A9A90]" />
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <p className="border-t border-[#E2EBE5] px-5 py-3 text-[13px] leading-5 text-[#5E7165]">
              {total === 1 || showAll ? 'Press Enter to open the first result' : `Press Enter to see all ${total} results`}
            </p>
          </motion.div>
        )}

        {open === 'search' && query.trim() !== '' && total === 0 && (!live || liveGroups) && (
          <motion.p key="none" {...PANEL_MOTION} role="status" className={cx(PANEL, 'left-5 top-[72px] w-[min(440px,calc(100vw-112px))] px-5 py-3 text-[13px] leading-5 text-[#5E7165] max-sm:left-3')}>
            Nothing matches “{query.trim()}”
          </motion.p>
        )}

        {open === 'notifications' && (
          <motion.section key="notifications" {...PANEL_MOTION} aria-label="Notifications" className={cx(PANEL, 'right-5 top-[76px] w-[min(420px,calc(100vw-96px))] max-sm:right-3')}>
            <div className="flex items-center justify-between gap-3 border-b border-[#E2EBE5] px-5 py-4">
              <h2 className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">Notifications</h2>
              {unreadCount > 0 && <LinkButton onClick={readAllNotifications}>Mark all as read</LinkButton>}
            </div>
            {notifications.length === 0 && <p className="border-b border-[#E2EBE5] px-5 py-6 text-center text-[13px] leading-5 text-[#5E7165]">You are all caught up</p>}
            <ul className="max-h-[calc(100vh-200px)] overflow-y-auto">
              {notifications.slice(0, 4).map((item) => {
                const { icon, className: tone } = BELL_ICON[item.iconType];
                return (
                  <li key={item.id} className="border-b border-[#E2EBE5]">
                    <button
                      type="button"
                      onClick={() => {
                        readNotification(item.id);
                        setOpen(null);
                        goTo('notifications');
                      }}
                      className={cx('flex w-full cursor-pointer gap-3 px-5 py-3.5 text-left outline-none transition-colors focus-visible:bg-[#DCFCE7]', item.isUnread ? 'bg-[#F0FDF4] hover:bg-[#E6FAEC]' : 'bg-white hover:bg-[#F7FBF8]')}
                    >
                      <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', tone)}>
                        <Icon name={icon} size={16} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-center gap-2">
                          {item.isUnread && <span className="h-2 w-2 shrink-0 rounded-full bg-[#16A34A]"><span className="sr-only">Unread</span></span>}
                          <span className="min-w-0 flex-1 truncate text-[14px] font-medium leading-[22px] text-[#13241A]">{item.short.title}</span>
                          <span className="shrink-0 text-[13px] leading-5 text-[#8A9A90]">{item.time.split(' · ')[0]}</span>
                        </span>
                        <span className="truncate text-[13px] leading-5 text-[#5E7165]">{item.short.body}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex h-[50px] items-center justify-center">
              <LinkButton
                onClick={() => {
                  setOpen(null);
                  goTo('notifications');
                }}
              >
                View all notifications
              </LinkButton>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
