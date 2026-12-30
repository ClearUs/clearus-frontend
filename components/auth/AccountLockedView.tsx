'use client';

import React, { useEffect } from 'react';
import { AuthButton, AuthButtonLink, AuthCard, AuthHeading, AuthMark, clock, supportEmail, useCountdown } from '@/components/auth/AuthUI';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';

interface AccountLockedViewProps {
  seconds?: number;
  onResetPassword: () => void;
  onUnlocked: () => void;
}

export default function AccountLockedView({ seconds = 15 * 60, onResetPassword, onUnlocked }: AccountLockedViewProps) {
  const [left] = useCountdown(seconds);

  useEffect(() => {
    if (left === 0) onUnlocked();
  }, [left, onUnlocked]);

  return (
    <AuthCard width={456}>
      <AuthMark icon="padlock" tone="red" />
      <AuthHeading title="Account temporarily locked">Too many failed sign in attempts. For your security, you can try again after the timer ends, or reset your password now.</AuthHeading>
      <div className="flex items-center gap-3 rounded-xl bg-[#FEE4E2] px-[18px] py-3.5 text-[#B42318]">
        <Icon name="clock" size={20} />
        <div className="flex flex-col gap-px">
          <span className="text-[13px] leading-5">Try again in</span>
          <span role="timer" className="font-jakarta text-[20px] font-bold leading-7 tabular-nums">
            {clock(left)}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <AuthButton onClick={onResetPassword}>Reset my password</AuthButton>
        <AuthButtonLink variant="outline" href={supportEmail('My account is locked')}>
          Contact support
        </AuthButtonLink>
      </div>
    </AuthCard>
  );
}
