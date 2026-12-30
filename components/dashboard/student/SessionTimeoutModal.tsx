'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSignOut } from '@/components/dashboard/student/SignOutConfirmModal';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, ConfirmDialog, Presence, RoundMark } from '@/components/dashboard/student/shared/StudentUI';

const IDLE_MS = 14 * 60 * 1000;
const WARNING_SECONDS = 60;
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** Warns after 14 quiet minutes, then signs the student out one minute later. */
export default function SessionTimeout() {
  const { dialog, closeDialog, openDialog, showToast } = useStudentPortal();
  const { leaving, signOut } = useSignOut();
  const [left, setLeft] = useState<number | null>(dialog?.type === 'timeout' ? WARNING_SECONDS : null);
  const deadline = useRef(0);
  const leave = useRef(signOut);
  const counting = left !== null;

  useEffect(() => {
    leave.current = signOut;
  });

  const stay = useCallback(() => {
    setLeft(null);
    closeDialog();
  }, [closeDialog]);

  // Any sign of life restarts the quiet time.
  useEffect(() => {
    if (counting) return;
    let timer: ReturnType<typeof setTimeout>;
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setLeft(WARNING_SECONDS);
        openDialog({ type: 'timeout' });
      }, IDLE_MS);
    };
    restart();
    ACTIVITY.forEach((name) => window.addEventListener(name, restart, { passive: true }));
    return () => {
      clearTimeout(timer);
      ACTIVITY.forEach((name) => window.removeEventListener(name, restart));
    };
  }, [counting, openDialog]);

  // Counts against the clock, so a sleeping tab still ends on time.
  useEffect(() => {
    if (!counting) return;
    deadline.current = Date.now() + WARNING_SECONDS * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        leave.current();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [counting]);

  const dismiss = () => {
    closeDialog();
    showToast({ tone: 'warning', title: 'Session expires soon', body: 'You will be signed out in 1 minute.', action: { label: 'Stay signed in', onClick: stay } });
  };

  const seconds = left ?? WARNING_SECONDS;
  return (
    <Presence show={dialog?.type === 'timeout'}>
      <ConfirmDialog
        mark={<RoundMark icon="clock" />}
        title="Are you still there?"
        message="For your security you will be signed out soon because there has been no activity."
        width={460}
        onClose={dismiss}
        actions={
          <>
            <ActionButton variant="outline" disabled={leaving} onClick={signOut}>
              Sign out
            </ActionButton>
            <ActionButton disabled={leaving} onClick={stay}>
              Stay signed in
            </ActionButton>
          </>
        }
      >
        <div className="flex w-full flex-col gap-1.5">
          <div className="h-2 overflow-hidden rounded-full bg-[#DCFCE7]">
            <div style={{ width: `${(seconds / WARNING_SECONDS) * 100}%` }} className="h-full rounded-full bg-[#16A34A] transition-[width] duration-300 ease-linear" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] leading-5 text-[#5E7165]">Time left</span>
            <span role="timer" className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">
              {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
            </span>
          </div>
        </div>
      </ConfirmDialog>
    </Presence>
  );
}
