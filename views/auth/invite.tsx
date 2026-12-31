'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Clock30Icon, RuleCheck14Icon, RuleClose14Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Chip } from '@/components/dashboard/staff/shared/StaffUI';
import { Field } from '@/components/dashboard/staff/shared/StaffForm';
import PlainHeader, { headerLink } from '@/components/shared/PlainHeader';
import TwoFactorView from '@/components/auth/TwoFactorView';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { PASSWORD_RULES, isStrongPassword } from '@/lib/password';
import { authPath, type Audience } from '@/lib/authPaths';
import type { Invite, InviteLink } from '@/lib/invites';
import { postJson as post } from '@/lib/postJson';
import type { Institution } from '@/types';

interface InviteViewProps {
  /** Missing when the link does not say who it is for. */
  audience?: Audience;
  institution: Institution;
  link: InviteLink;
  invite: Invite;
}

export default function InviteView({ audience, institution, link, invite }: InviteViewProps) {
  // Set once the password is saved: next comes the emailed code.
  const router = useRouter();
  const [expired, setExpired] = useState(invite.status === 'expired');
  const [saved, setSaved] = useState<{ password: string; simulated: boolean } | null>(null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#F7FBF8] font-sans text-[#13241A]">
        <PlainHeader className="px-5 sm:px-20">
          <a href="mailto:support@clearus.tech?subject=Account%20help" className={headerLink}>
            Help
          </a>
        </PlainHeader>

        {/* The design sits the card 50px below the middle of the page. */}
        <main className={`flex flex-1 flex-col items-center justify-center px-4 py-8 ${saved ? '' : 'sm:pt-[132px]'}`}>
          {saved ? <VerifyStep audience={audience ?? 'staff'} institution={institution} email={invite.email ?? ''} {...saved} /> : expired ? <ExpiredCard audience={audience} institution={institution} link={link} email={invite.email} /> : <PasswordCard audience={audience} institution={institution} link={link} invite={invite} onExpired={() => setExpired(true)} onSaved={(done) => (done.simulated ? setSaved(done) : router.push(authPath(institution.code, audience)))} />}
        </main>
      </div>
    </MotionConfig>
  );
}

function InviteCard({ centered, children }: { centered?: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className={`flex w-full max-w-[480px] flex-col gap-5 rounded-3xl border border-[#E2EBE5] bg-white p-6 shadow-[0_16px_40px_-8px_rgba(20,83,45,0.1)] sm:p-10 ${centered ? 'items-center text-center' : ''}`}
    >
      {children}
    </motion.div>
  );
}

/* ─── Set your password ─── */

function PasswordCard({ audience, institution, link, invite, onExpired, onSaved }: InviteViewProps & { onExpired: () => void; onSaved: (saved: { password: string; simulated: boolean }) => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const missing = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.label.toLowerCase());
  const passwordError = !tried || !missing.length ? undefined : password ? `Your password still needs ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : 'Choose a password';
  const confirmError = !tried || confirm === password ? undefined : confirm ? 'The passwords don’t match' : 'Type your password again';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setTried(true);
    if (!isStrongPassword(password) || confirm !== password) return;
    setBusy(true);
    setFailure('');
    const { ok, status, data } = await post('/api/auth/invite', { audience: audience ?? 'staff', institution: institution.code, ...link, password });
    setBusy(false);
    if (status === 410) onExpired();
    else if (ok) onSaved({ password, simulated: Boolean(data.simulated) });
    else setFailure(data.detail || 'Your password wasn’t saved. Please try again.');
  };

  return (
    <InviteCard>
      <form onSubmit={submit} noValidate className="contents">
        <Chip>{institution.shortName || institution.code} · {!audience ? 'ClearUs' : audience === 'staff' ? 'Staff' : 'Student'} account</Chip>
        <h1 className="font-jakarta text-[30px] font-extrabold leading-9 tracking-[-0.3px]">Set your password</h1>
        <p className="text-[15px] leading-[22px] text-[#5E7165]">
          {invite.name ? `Welcome, ${invite.name}.` : 'Welcome.'} {audience !== 'student' ? `You’ve been added ${invite.unit ? `as a reviewing officer for ${invite.unit}` : `to ${institution.shortName || institution.name} on ClearUs`}. Choose a password to finish setting up your account.` : 'Your school admin has created your ClearUs account. Choose a password to start your graduation clearance.'}
        </p>
        {/* Lets password managers save the login under the right account. */}
        <input type="text" name="username" autoComplete="username" value={invite.email ?? ''} readOnly hidden />
        <Field label="New password" type="password" autoComplete="new-password" value={password} error={passwordError} onChange={(event) => setPassword(event.target.value)} />
        <Field label="Confirm password" type="password" autoComplete="new-password" value={confirm} error={confirmError} onChange={(event) => setConfirm(event.target.value)} />
        <ul className="flex flex-col gap-2">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(password);
            return (
              <li key={rule.label} className={`flex items-center gap-2 text-[13px] leading-4 transition-colors ${met ? 'text-[#33463A]' : 'text-[#5E7165]'}`}>
                <motion.span key={String(met)} initial={{ scale: 0.7, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.16 }} className="shrink-0">
                  {met ? <RuleCheck14Icon /> : <RuleClose14Icon />}
                </motion.span>
                {rule.label}
                <span className="sr-only">{met ? ' (met)' : ' (not met yet)'}</span>
              </li>
            );
          })}
        </ul>
        <Failure>{failure}</Failure>
        <Button type="submit" className="w-full" aria-disabled={busy}>
          {busy ? 'Saving…' : 'Set password and continue'}
        </Button>
        <p className="text-[13px] leading-4 text-[#5E7165]">{TEMPORARY_PRESENTATION_DEMO_MODE ? 'Next, you’ll verify with a code sent to your email.' : 'Next, you’ll sign in and verify with a code sent to your email.'}</p>
      </form>
    </InviteCard>
  );
}

function Failure({ children }: { children: string }) {
  return (
    <AnimatePresence>
      {children && (
        <motion.p role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full rounded-xl bg-[#FEE4E2] px-3.5 py-3 text-left text-[13px] leading-[19px] text-[#B42318]">
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ─── Link expired ─── */

function ExpiredCard({ audience, institution, link, email }: { audience?: Audience; institution: Institution; link: InviteLink; email?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'sent'>('idle');
  const [failure, setFailure] = useState('');
  const address = email ?? 'your school address';

  const resend = async () => {
    if (state !== 'idle') return;
    setState('busy');
    setFailure('');
    const { ok, data } = await post('/api/auth/invite', { audience, institution: institution.code, ...link, action: 'resend' });
    setState(ok ? 'sent' : 'idle');
    if (!ok) setFailure(data.detail || 'We couldn’t send a new link. Please try again.');
  };

  return (
    <InviteCard centered>
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE4E2]">
        <Clock30Icon />
      </span>
      <h1 className="font-jakarta text-[28px] font-extrabold leading-[34px] tracking-[-0.14px]">This link has expired</h1>
      <p role="status" className="break-words text-[15px] leading-[22px] text-[#5E7165] sm:-mx-px">
        {state === 'sent' ? `We emailed a new link to ${address}. It works for 48 hours and only once.` : `For your security, the link to set your password works for ${TEMPORARY_PRESENTATION_DEMO_MODE ? '48 hours' : '14 days'} and only once.${TEMPORARY_PRESENTATION_DEMO_MODE ? ` Request a new one and we’ll email it to ${address}.` : ''}`}
      </p>
      <Failure>{failure}</Failure>
      {TEMPORARY_PRESENTATION_DEMO_MODE && (
        <Button className="w-full" disabled={state === 'sent'} aria-disabled={state !== 'idle'} onClick={resend}>
          {state === 'sent' ? 'New link sent' : state === 'busy' ? 'Sending…' : 'Email me a new link'}
        </Button>
      )}
      <p className="text-[13px] leading-4 text-[#5E7165]">{TEMPORARY_PRESENTATION_DEMO_MODE ? 'Still stuck? Ask your' : 'To get a new link, ask your'} {audience === 'staff' ? 'Registry admin' : 'Registry'}.</p>
    </InviteCard>
  );
}

/* ─── Emailed code: the same step as in sign-in ─── */

function VerifyStep({ audience, institution, email, password, simulated }: { audience: Audience; institution: Institution; email: string; password: string; simulated: boolean }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
  const code = institution.code.toLowerCase();

  const verify = async (digits: string) => {
    setError('');
    setLoading(true);
    // Sample invites have no real account: any code but 000000 is accepted, as in student registration.
    const { ok, data } = simulated ? { ok: digits !== '000000', data: { detail: 'That code is incorrect.' } } : await post('/api/auth/verify-2fa', { email, code: digits, audience, institution: institution.code });
    if (!ok) {
      setLoading(false);
      setError(data.detail || 'That code is incorrect.');
    } else if (appDomain && !simulated) window.location.href = `https://${code}.${appDomain}/${audience}`;
    else router.push(`/${audience}/${institution.code}`);
  };

  const resend = async () => {
    if (simulated) return;
    const { ok, data } = await post('/api/auth/login', { email, password, institution: institution.code });
    if (!ok) setError(data.detail || 'We couldn’t send a new code. Please try again.');
  };

  return <TwoFactorView email={email} onVerify={verify} onResend={resend} errorMsg={error} isLoading={loading} />;
}
