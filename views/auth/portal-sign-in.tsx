'use client';

import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import AccountLockedView from '@/components/auth/AccountLockedView';
import AuthShell from '@/components/auth/AuthShell';
import { NewPasswordView, PasswordUpdatedView, ResetRequestView, sendResetCode } from '@/components/auth/ResetPasswordView';
import SignInForm from '@/components/auth/SignInForm';
import TwoFactorView from '@/components/auth/TwoFactorView';
import { authPath, staffDomain, studentDomain, type Audience, type PreviewState } from '@/lib/authPaths';
import { postJson, type PostResult } from '@/lib/postJson';
import type { Institution } from '@/types';

interface PortalSignInProps {
  institution: Institution;
  audience: Audience;
  startWithReset?: boolean;
  /** Demo mode only: opens one of the later screens with sample details. */
  preview?: PreviewState;
  /** The part of the portal a link asked for, already checked. */
  next?: string;
}

const attemptsText = (left: unknown, end: string) => (typeof left === 'number' && left > 0 ? ` You have ${left} ${left === 1 ? 'attempt' : 'attempts'} left${end}` : '');

/** Sign-in for one school: password, emailed code, and the way back in when either fails. */
export default function PortalSignIn({ institution, audience, startWithReset, preview, next }: PortalSignInProps) {
  const router = useRouter();
  const staff = audience === 'staff';
  const sample = staff ? `n.eze@${staffDomain(institution)}` : `chinedu.okonkwo@${studentDomain(institution.allowedDomains)}`;

  const wrong = useCallback((left?: unknown) => `Incorrect ${staff ? 'email' : 'matric number'} or password.${attemptsText(left, ' before your account is locked for 15 minutes.')}`, [staff]);

  const [view, setView] = useState<'sign-in' | 'code' | 'reset' | 'reset-code' | 'new-password' | 'updated' | 'locked'>(preview?.startsWith('code') ? 'code' : preview === 'locked' ? 'locked' : preview === 'sent' || startWithReset ? 'reset' : 'sign-in');
  const [login, setLogin] = useState({ identifier: preview ? sample : '', password: '', remember: false });
  const [failure, setFailure] = useState<{ message: string; credentials: boolean } | null>(preview === 'wrong' ? { message: wrong(2), credentials: true } : null);
  const [codeError, setCodeError] = useState(preview === 'code-wrong' ? `That code is incorrect.${attemptsText(2, '.')}` : '');
  const [resetCode, setResetCode] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (identifier: string, password: string, remember: boolean) => {
    setBusy(true);
    setFailure(null);
    setLogin({ identifier, password, remember });
    const { ok, status, data } = await postJson('/api/auth/login', { email: identifier, password, institution: institution.code });
    setBusy(false);
    if (ok) {
      setCodeError('');
      setView('code');
    } else if (status === 423 || data.locked) setView('locked');
    else if (status === 400 || status === 401) setFailure({ message: wrong(data.attempts_left), credentials: true });
    else setFailure({ message: data.detail || 'We could not sign you in. Please try again in a moment.', credentials: false });
  };

  const openPortal = (role: unknown) => {
    const home = role === 'student' ? 'student' : 'staff';
    const code = institution.code.toLowerCase();
    // Someone with another role than the link was for starts on their own dashboard.
    const query = next && home === audience ? `?${next}` : '';
    const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
    if (appDomain && !preview) window.location.href = `https://${code}.${appDomain}/${home}${query}`;
    else router.push(`/${home}/${code}${query}`);
  };

  const verify = async (code: string) => {
    setCodeError('');
    setBusy(true);
    // The sample account has no real code: any but 000000 works, as in registration.
    const { ok, data }: Pick<PostResult, 'ok' | 'data'> = preview ? { ok: code !== '000000', data: { role: audience, code: 'invalid' } } : await postJson('/api/auth/verify-2fa', { email: login.identifier, code, remember: login.remember, audience, institution: institution.code });
    if (ok) return openPortal(data.role);
    setBusy(false);
    setCodeError(data.detail || `That code is incorrect.${attemptsText(data.attempts_left, '.')}`);
  };

  const resend = async () => {
    setCodeError('');
    if (preview) return;
    const { ok, data } = await postJson('/api/auth/login', { email: login.identifier, password: login.password, institution: institution.code });
    if (!ok) setCodeError(data.detail || 'We could not send a new code. Please try again.');
  };

  const resendReset = async () => {
    setCodeError('');
    const { ok, data } = await sendResetCode(institution.code, login.identifier);
    if (!ok) setCodeError(data.detail || 'We could not send a new code. Please try again.');
  };

  const backToSignIn = useCallback(() => {
    setFailure(null);
    setView('sign-in');
  }, []);

  return (
    <AuthShell institution={institution} panel={staff ? 'staff' : ['reset', 'reset-code', 'new-password', 'updated'].includes(view) ? 'reset' : view === 'code' ? 'twoStep' : 'signIn'}>
      {view === 'sign-in' && (
        <SignInForm
          audience={audience}
          school={institution.shortName || institution.name}
          staffDomain={staffDomain(institution)}
          otherSignIn={authPath(institution.code, staff ? 'student' : 'staff')}
          initialIdentifier={login.identifier}
          failure={failure}
          busy={busy}
          onSubmit={signIn}
          onForgot={(identifier) => {
            setLogin((current) => ({ ...current, identifier }));
            setView('reset');
          }}
        />
      )}
      {view === 'code' && <TwoFactorView email={login.identifier} errorMsg={codeError} isLoading={busy} startExpired={preview === 'code-expired'} onVerify={verify} onResend={resend} />}
      {view === 'locked' && <AccountLockedView onResetPassword={() => setView('reset')} onUnlocked={backToSignIn} />}
      {view === 'reset' && (
        <ResetRequestView
          audience={audience}
          institutionCode={institution.code}
          staffDomain={staffDomain(institution)}
          initialIdentifier={login.identifier}
          startSent={preview === 'sent'}
          onBack={backToSignIn}
          onCodeSent={(identifier) => {
            setLogin({ identifier, password: '', remember: false });
            setCodeError('');
            setView('reset-code');
          }}
        />
      )}
      {view === 'reset-code' && (
        <TwoFactorView
          title="Check your email"
          action="Continue"
          email={login.identifier}
          errorMsg={codeError}
          isLoading={false}
          onVerify={(code) => {
            // The API checks the code together with the new password.
            setResetCode(code);
            setView('new-password');
          }}
          onResend={resendReset}
        />
      )}
      {view === 'new-password' && (
        <NewPasswordView
          onSave={(password) => postJson('/api/auth/reset-password', { institution: institution.code, email: login.identifier, code: resetCode, password })}
          onDone={() => setView('updated')}
          onExpired={(message) => {
            setCodeError(message ?? '');
            setView('reset-code');
          }}
        />
      )}
      {view === 'updated' && <PasswordUpdatedView onContinue={backToSignIn} />}
    </AuthShell>
  );
}
