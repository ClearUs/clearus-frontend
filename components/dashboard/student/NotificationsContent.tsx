'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, EmptyPanel, FilterChips, FOCUS, PageHeading, Panel, PanelTitle, StudentPage, TwoColumns } from '@/components/dashboard/student/shared/StudentUI';
import type { NotificationItem } from '@/data/studentNotifications';
import type { NotificationPreferenceResponse } from '@/lib/api/schema';
import { reasonOf } from '@/lib/live/api';
import { readPreferences, savePreferences } from '@/lib/live/student';

type Filter = 'all' | 'unread' | NotificationItem['category'];

const RING = 'border-2 border-[#16A34A] bg-[#F0FDF4] text-[#15803D]';
const MARK: Record<NotificationItem['iconType'], { icon: IconName; className: string }> = {
  clock: { icon: 'clock', className: RING },
  upload: { icon: 'upload', className: RING },
  approved: { icon: 'check', className: 'bg-[#16A34A] text-white' },
  unlocked: { icon: 'unlock', className: 'bg-[#DCFCE7] text-[#15803D]' },
  returned: { icon: 'alert', className: 'bg-[#FEE4E2] text-[#B42318]' },
};

function NotificationRow({ item }: { item: NotificationItem }) {
  const { readNotification, openDialog } = useStudentPortal();
  const mark = MARK[item.iconType];
  return (
    <li className={cx('flex gap-3.5 border-b border-[#E2EBE5] px-6 py-[18px] transition-colors last:border-b-0 max-sm:px-4', item.isUnread && 'bg-[#F0FDF4]')}>
      <span aria-hidden="true" className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', mark.className)}>
        <Icon name={mark.icon} size={18} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <div className="flex w-full items-start justify-between gap-x-3 max-[359px]:flex-col">
          <h3 className="flex min-w-0 items-center gap-2 font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">
            {item.isUnread && (
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#EB2A2A]">
                <span className="sr-only">Unread</span>
              </span>
            )}
            {item.title}
          </h3>
          <time className="mt-0.5 shrink-0 text-[13px] leading-5 text-[#8A9A90]">{item.time}</time>
        </div>
        <p className="text-[14px] leading-[22px] text-[#33463A]">{item.body}</p>
        {item.action && (
          <button
            type="button"
            onClick={() => {
              readNotification(item.id);
              openDialog({ type: 'upload', clearanceId: item.action!.clearanceId, stepId: item.action!.stepId });
            }}
            className={cx('-ml-[9px] flex h-7 cursor-pointer items-center gap-2 rounded-lg px-5 text-[14px] font-semibold leading-5 text-[#15803D] underline-offset-4 hover:underline', FOCUS)}
          >
            {item.action.label}
            <Icon name="arrow" size={18} />
          </button>
        )}
      </div>
    </li>
  );
}

const PREFERENCES = [
  { id: 'email', title: 'Email updates', note: 'Approvals, returns and receipt reminders', on: true },
  { id: 'app', title: 'In app notifications', note: 'Always on for clearance actions', on: true },
  { id: 'weekly', title: 'Weekly summary', note: 'Progress digest every Monday', on: false },
];

/** The kinds of email behind each switch. */
const kindsOf = (id: string, saved: NotificationPreferenceResponse[]) => saved.filter((item) => !item.is_locked && (item.kind === 'weekly_summary') === (id === 'weekly'));

function Preferences() {
  const { live, showToast } = useStudentPortal();
  const isLive = !!live;
  const [on, setOn] = useState(() => new Set(PREFERENCES.filter((item) => (isLive ? item.id === 'app' : item.on)).map((item) => item.id)));
  const [saved, setSaved] = useState<NotificationPreferenceResponse[]>([]);

  const show = useCallback((preferences: NotificationPreferenceResponse[]) => {
    setSaved(preferences);
    setOn(new Set(['app', ...['email', 'weekly'].filter((id) => kindsOf(id, preferences).some((item) => item.email))]));
  }, []);
  useEffect(() => {
    if (isLive) readPreferences().then(show).catch(() => undefined);
  }, [isLive, show]);

  const toggle = (id: string) => {
    const email = !on.has(id);
    const kinds = kindsOf(id, saved);
    if (isLive && kinds.length === 0) return;
    setOn((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
    if (!isLive) return;
    savePreferences(kinds.map((item) => ({ kind: item.kind, email })))
      .then(show)
      .catch((error) => {
        show(saved);
        showToast({ tone: 'error', title: 'Your choice was not saved', body: reasonOf(error) });
      });
  };
  return (
    <Panel className="flex flex-col gap-[18px]">
      <div className="flex flex-col gap-[18px]">
        <PanelTitle>Notification preferences</PanelTitle>
        <p className="text-[13px] leading-5 text-[#5E7165]">Choose how ClearUs reaches you about your clearance.</p>
      </div>
      <span className="h-px bg-[#E2EBE5]" />
      {PREFERENCES.filter((item) => !isLive || item.id !== 'weekly' || kindsOf('weekly', saved).length > 0).map((item) => {
        const active = on.has(item.id);
        const always = item.id === 'app';
        return (
          <div key={item.id} className="flex items-center justify-between gap-3">
            <span className={cx('flex min-w-0 flex-col', item.id === 'email' ? 'gap-1.5' : 'gap-0.5')}>
              <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{item.title}</span>
              <span className={cx('text-[13px] leading-5 text-[#5E7165]', item.id === 'email' && 'h-[29px] w-[142px]')}>{item.note}</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              aria-label={item.title}
              aria-disabled={always}
              onClick={() => !always && toggle(item.id)}
              className={cx('flex h-[26px] w-11 shrink-0 items-center rounded-full p-[3px] transition-colors', active ? 'bg-[#16A34A]' : 'bg-[#C9D8CE]', always ? 'cursor-default' : 'cursor-pointer', FOCUS)}
            >
              <span className={cx('h-5 w-5 rounded-full bg-white transition-transform duration-200', active && 'translate-x-[18px]')} />
            </button>
          </div>
        );
      })}
    </Panel>
  );
}

export default function NotificationsContent() {
  const { notifications, unreadCount, readAllNotifications } = useStudentPortal();
  const [filter, setFilter] = useState<Filter>('all');
  const matches = (item: NotificationItem, by: Filter) => by === 'all' || (by === 'unread' ? item.isUnread : item.category === by);
  const option = (value: Filter, label: string) => ({ value, label, count: notifications.filter((item) => matches(item, value)).length });
  const shown = notifications.filter((item) => matches(item, filter));

  const top = (
    <>
      <PageHeading
        title="Notifications"
        subtitle="Updates from officers and reminders about your clearance."
        action={
          <ActionButton variant="outline" disabled={notifications.length > 0 && unreadCount === 0} className="disabled:border-[#C9D8CE] disabled:text-[#8A9A90]" onClick={readAllNotifications}>
            <Icon name="checkAll" size={18} />
            Mark all as read
          </ActionButton>
        }
      />
      <FilterChips
        label="Filter notifications"
        value={filter}
        onChange={setFilter}
        options={[option('all', 'All'), option('unread', 'Unread'), option('approvals', 'Approvals'), option('receipts', 'Receipts'), option('reminders', 'Reminders')]}
      />
    </>
  );

  if (notifications.length === 0) {
    return (
      <StudentPage className="gap-5">
        {top}
        <EmptyPanel title="You are all caught up" body="New approvals, returns and receipt reminders will show up here." />
      </StudentPage>
    );
  }

  return (
    <StudentPage className="gap-5">
      {top}
      <TwoColumns railWidth={344} rail={<Preferences />}>
        <section aria-label="Notifications" className="overflow-hidden rounded-2xl border border-[#E2EBE5] bg-white">
          {shown.length === 0 && <p className="px-6 py-14 text-center text-[14px] leading-[22px] text-[#5E7165]">Nothing here right now.</p>}
          {(['TODAY', 'EARLIER THIS MONTH', 'EARLIER'] as const).map((group) => {
            const items = shown.filter((item) => item.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="border-b border-[#E2EBE5] last:border-b-0">
                <h2 className="bg-[#F7FBF8] px-6 py-3 text-[12px] font-semibold leading-4 tracking-[0.72px] text-[#8A9A90] max-sm:px-4">{group}</h2>
                <ul>
                  {items.map((item) => (
                    <NotificationRow key={item.id} item={item} />
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      </TwoColumns>
    </StudentPage>
  );
}
