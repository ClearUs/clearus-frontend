'use client';

import React, { useState } from 'react';
import OtpInput from '@/components/auth/OtpInput';
import { AuthAlert, AuthButton, AuthCard, AuthHeading, AuthLink, AuthMark, clock, HelpLine, maskEmail, supportEmail, useCountdown } from '@/components/auth/AuthUI';

export const EMPTY_CODE = Array<string>(6).fill('');
const RESEND_SECONDS = 60;
const CODE_SECONDS = 5 * 60;

interface TwoFactorViewProps {
  email: string;
  onVerify: (code: string) => void;
  onResend: () => Promise<void>;
  errorMsg: string;
  isLoading: boolean;
  startExpired?: boolean;
  title?: string;
  action?: string;
}

/** "Did not get a code?" with the wait before another one can be sent. */
export function ResendLine({ left, onResend }: { left: number; onResend: () => void }) {
  return (
    <HelpLine question="Did not get a code?">
      {left > 0 ? <span className="font-medium tabular-nums text-[#15803D]">Resend in {clock(left)}</span> : <AuthLink onClick={onResend}>Resend code</AuthLink>}
    </HelpLine>
  );
}

export default function TwoFactorView({ email, onVerify, onResend, errorMsg, isLoading, startExpired, title = 'Two-step verification', action = 'Verify and continue' }: TwoFactorViewProps) {
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [expiredEarly, setExpiredEarly] = useState(Boolean(startExpired));
  const [life, restartLife] = useCountdown(CODE_SECONDS);
  const [wait, restartWait] = useCountdown(RESEND_SECONDS);
  const [sending, setSending] = useState(false);
  const code = digits.join('');
  const expired = expiredEarly || life === 0;

  const change = (next: string[]) => {
    setDigits(next);
    if (next.every(Boolean) && !isLoading) onVerify(next.join(''));
  };

  const resend = async () => {
    if (sending) return;
    setSending(true);
    await onResend();
    setSending(false);
    setDigits(EMPTY_CODE);
    setExpiredEarly(false);
    restartLife();
    restartWait();
  };

  if (expired) {
    return (
      <AuthCard key="expired">
        <AuthMark icon="clock" tone="red" />
        <AuthHeading title="This code has expired">Codes work for 5 minutes. Send a new one to carry on.</AuthHeading>
        <OtpInput value={EMPTY_CODE} onChange={() => {}} expired />
        {errorMsg && <AuthAlert>{errorMsg}</AuthAlert>}
        <AuthButton busy={sending && 'Sending…'} onClick={resend}>
          Send a new code
        </AuthButton>
        <HelpLine>
          <AuthLink href={supportEmail('Two-step verification help')}>Contact support</AuthLink>
        </HelpLine>
      </AuthCard>
    );
  }

  return (
    <AuthCard key="enter" width={errorMsg ? 465 : 458} onSubmit={() => code.length === 6 && !isLoading && onVerify(code)}>
      <AuthMark icon="shield" />
      <AuthHeading title={title}>Enter the 6-digit code we sent to {maskEmail(email)}.</AuthHeading>
      <OtpInput value={digits} onChange={change} disabled={isLoading} error={Boolean(errorMsg)} />
      {errorMsg && <AuthAlert>{errorMsg}</AuthAlert>}
      <AuthButton type="submit" disabled={code.length < 6} busy={isLoading && 'Checking…'}>
        {action}
      </AuthButton>
      <ResendLine left={wait} onResend={resend} />
      {!errorMsg && (
        <HelpLine>
          <AuthLink href={supportEmail('Two-step verification help')}>Contact support</AuthLink>
        </HelpLine>
      )}
    </AuthCard>
  );
}
