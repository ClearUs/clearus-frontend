'use client';

import React, { useState } from 'react';
import { AuthAlert, AuthButton, AuthCard, AuthField, AuthHeading, AuthLink, AuthMark, AuthTip, clock, HelpLine, maskEmail, Requirements, Strength, useCountdown } from '@/components/auth/AuthUI';
import type { Audience } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { postJson, type PostResult } from '@/lib/postJson';
import { isStrongPassword } from '@/lib/password';

/** The API resets a password with an emailed code. Demo mode keeps the emailed link from the design. */
const BY_CODE = !TEMPORARY_PRESENTATION_DEMO_MODE;

/* ─── Ask for a link or a code ─── */

interface ResetRequestProps {
  audience: Audience;
  institutionCode: string;
  staffDomain: string;
  initialIdentifier: string;
  startSent?: boolean;
  onBack: () => void;
  /** A code was emailed, so the next step is to type it in. */
  onCodeSent: (email: string) => void;
}

export const sendResetCode = (institution: string, email: string) => postJson('/api/auth/request-code', { institution, email, purpose: 'reset' });

export function ResetRequestView({ audience, institutionCode, staffDomain, initialIdentifier, startSent, onBack, onCodeSent }: ResetRequestProps) {
  const staff = audience === 'staff';
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [sent, setSent] = useState(Boolean(startSent));
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [wait, restartWait] = useCountdown(45);
  const byEmail = staff || BY_CODE;
  const invalid = !identifier.trim() || (BY_CODE && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim()));

  const send = async () => {
    if (busy) return;
    if (invalid) return setTried(true);
    setBusy(true);
    setFailure('');
    const { ok, data } = BY_CODE ? await sendResetCode(institutionCode, identifier.trim()) : await postJson('/api/auth/reset-link', { institution: institutionCode, audience, identifier: identifier.trim() });
    setBusy(false);
    if (!ok) return setFailure(data.detail || `We could not send the ${BY_CODE ? 'code' : 'link'}. Please try again.`);
    if (BY_CODE) return onCodeSent(identifier.trim());
    setSent(true);
    restartWait();
  };

  if (sent) {
    return (
      <AuthCard key="sent">
        <AuthMark icon="mail" />
        <AuthHeading title="Check your email">We sent a reset link to {maskEmail(identifier)}. It stays valid for 30 minutes.</AuthHeading>
        <AuthTip>Cannot find it? Check your spam or junk folder.</AuthTip>
        {failure && <AuthAlert>{failure}</AuthAlert>}
        <div className="flex flex-col gap-3">
          <AuthButton onClick={onBack}>Back to sign in</AuthButton>
          {/* The design keeps the wait readable, so the button is not greyed out. */}
          <AuthButton variant="outline" aria-disabled={wait > 0 || busy} className={wait > 0 ? 'cursor-default! tabular-nums hover:border-[#C9D8CE]! hover:bg-white!' : undefined} onClick={() => wait === 0 && send()}>
            {busy ? 'Sending…' : wait > 0 ? `Resend email in ${clock(wait)}` : 'Resend email'}
          </AuthButton>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard key="ask" onSubmit={send}>
      <AuthMark icon="padlock" />
      <AuthHeading title="Forgot your password?">{BY_CODE ? `Enter the email on your ${staff ? 'staff ' : ''}account and we will send you a reset code.` : staff ? 'Enter the email on your staff account and we will send you a reset link.' : 'Enter your matric number or the email on your account and we will send you a reset link.'}</AuthHeading>
      <AuthField
        label={staff ? 'Staff email' : byEmail ? 'Email' : 'Matric number or email'}
        icon="user"
        type={byEmail ? 'email' : 'text'}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={staff ? `e.g. n.eze@${staffDomain}` : byEmail ? `e.g. yourname@${staffDomain}` : 'e.g. 2021/104928'}
        value={identifier}
        error={tried && invalid ? (staff ? 'Enter your staff email address.' : byEmail ? 'Enter the full email address on your account.' : 'Enter your matric number or email address.') : undefined}
        onChange={setIdentifier}
      />
      {failure && <AuthAlert>{failure}</AuthAlert>}
      <AuthButton type="submit" busy={busy && 'Sending…'}>
        {BY_CODE ? 'Send reset code' : 'Send reset link'}
      </AuthButton>
      <HelpLine question="Remembered it?">
        <AuthLink onClick={onBack}>Sign in</AuthLink>
      </HelpLine>
    </AuthCard>
  );
}

/* ─── After the link or the code ─── */

export function LinkExpiredView({ onRequest, onBack }: { onRequest: () => void; onBack: () => void }) {
  return (
    <AuthCard>
      <AuthMark icon="clock" tone="red" />
      <AuthHeading title="This link has expired">Reset links only work for 30 minutes. Request a new one to carry on.</AuthHeading>
      <div className="flex flex-col gap-3">
        <AuthButton onClick={onRequest}>Request a new link</AuthButton>
        <AuthButton variant="outline" onClick={onBack}>
          Back to sign in
        </AuthButton>
      </div>
    </AuthCard>
  );
}

export function NewPasswordView({ onSave, onDone, onExpired }: { onSave: (password: string) => Promise<PostResult>; onDone: () => void; onExpired: (message?: string) => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [left, setLeft] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [reused, setReused] = useState('');

  // Only the server knows the old password; it answers when the new one is the same.
  const rules = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Contains a number', met: /\d/.test(password) },
    { label: 'Contains a symbol', met: /[^\p{L}\p{N}\s]/u.test(password) },
    { label: 'Different from your old password', met: password !== '' && password !== reused },
  ];
  const mismatch = (left || tried) && confirm !== password && (confirm || tried);
  const ready = rules.every((rule) => rule.met) && !(mismatch && confirm);

  const save = async () => {
    if (busy) return;
    setTried(true);
    if (!isStrongPassword(password) || confirm !== password) return;
    setBusy(true);
    setFailure('');
    const { ok, status, data } = await onSave(password);
    setBusy(false);
    if (ok) onDone();
    else if (status === 410 || data.code === 'wrong_code') onExpired(data.detail);
    else if (data.code === 'same_password') setReused(password);
    else setFailure(data.detail || 'Your password was not changed. Please try again.');
  };

  return (
    <AuthCard onSubmit={save}>
      <AuthMark icon="padlock" />
      <AuthHeading title="Create a new password">Choose a strong password you do not use anywhere else.</AuthHeading>
      <div className="flex flex-col gap-[18px]">
        <AuthField label="New password" icon="lock" type="password" autoComplete="new-password" value={password} onChange={setPassword} />
        <Strength password={password} />
        <AuthField
          label="Confirm new password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirm}
          error={mismatch ? (confirm ? 'Passwords do not match.' : 'Re-enter your new password.') : undefined}
          onBlur={() => setLeft(true)}
          onChange={setConfirm}
        />
      </div>
      <Requirements rules={rules} />
      {failure && <AuthAlert>{failure}</AuthAlert>}
      <AuthButton type="submit" disabled={!ready} busy={busy && 'Updating…'}>
        Update password
      </AuthButton>
    </AuthCard>
  );
}

export function PasswordUpdatedView({ onContinue }: { onContinue: () => void }) {
  return (
    <AuthCard width={400}>
      <AuthMark icon="success" />
      <AuthHeading title="Password updated">{BY_CODE ? 'Your password was changed. Use the new one to sign in.' : 'Your password was changed. For your security, we signed you out on all other devices.'}</AuthHeading>
      <AuthButton className="h-12!" arrow onClick={onContinue}>
        Continue to sign in
      </AuthButton>
    </AuthCard>
  );
}
