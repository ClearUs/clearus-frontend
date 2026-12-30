'use client';

import React, { useState } from 'react';
import { AuthAlert, AuthButton, AuthCard, AuthCheckbox, AuthField, AuthHeading, AuthLink, HelpLine, supportEmail } from '@/components/auth/AuthUI';
import type { Audience } from '@/lib/authPaths';

interface SignInFormProps {
  audience: Audience;
  school: string;
  staffDomain: string;
  /** The same school's other sign-in page. */
  otherSignIn: string;
  initialIdentifier?: string;
  /** `credentials` marks the fields; anything else, such as an outage, only shows the message. */
  failure: { message: string; credentials: boolean } | null;
  busy: boolean;
  onSubmit: (identifier: string, password: string, remember: boolean) => void;
  onForgot: (identifier: string) => void;
}

export default function SignInForm({ audience, school, staffDomain, otherSignIn, initialIdentifier = '', failure, busy, onSubmit, onForgot }: SignInFormProps) {
  const staff = audience === 'staff';
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [tried, setTried] = useState(false);

  const missing = {
    identifier: tried && !identifier.trim() && (staff ? 'Enter your staff email address.' : 'Enter your matric number or email address.'),
    password: tried && !password && 'Enter your password.',
  };
  const plain = !failure && !busy && !missing.identifier && !missing.password;

  const submit = () => {
    if (busy) return;
    if (!identifier.trim() || !password) return setTried(true);
    setTried(false);
    onSubmit(identifier.trim(), password, remember);
    setPassword('');
  };

  return (
    <AuthCard onSubmit={submit}>
      <AuthHeading title={staff ? 'Staff sign in' : 'Welcome back'}>{staff ? `Sign in to review clearances at ${school}.` : `Sign in to continue your clearance at ${school}.`}</AuthHeading>
      {failure && <AuthAlert>{failure.message}</AuthAlert>}
      <div className="flex flex-col gap-[18px]">
        <AuthField
          label={staff ? 'Staff email' : 'Matric number or email'}
          icon="user"
          type={staff ? 'email' : 'text'}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={staff ? `e.g. n.eze@${staffDomain}` : 'e.g. 2021/104928'}
          value={identifier}
          error={missing.identifier || (failure?.credentials ? 'Check this and try again.' : undefined)}
          onChange={setIdentifier}
        />
        {/* The password is cleared as soon as it is sent, so the dots stand in while waiting. */}
        <AuthField label="Password" icon="lock" type="password" autoComplete="current-password" placeholder="Enter your password" value={busy ? '••••••••••' : password} error={missing.password || undefined} onChange={setPassword} />
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <AuthCheckbox checked={remember} onChange={setRemember}>
            Keep me signed in on this device
          </AuthCheckbox>
          <AuthLink onClick={() => onForgot(identifier.trim())}>Forgot password?</AuthLink>
        </div>
      </div>
      <AuthButton type="submit" arrow busy={busy && 'Signing in…'}>
        Sign in
      </AuthButton>
      {plain && (
        <>
          <HelpLine question="Having trouble signing in?">
            <AuthLink href={supportEmail('Help signing in')}>Contact support</AuthLink>
          </HelpLine>
          <HelpLine question={staff ? 'Are you a student?' : 'Staff or Registry officer?'}>
            <AuthLink href={otherSignIn}>{staff ? 'Student sign in' : 'Staff sign in'}</AuthLink>
          </HelpLine>
        </>
      )}
    </AuthCard>
  );
}
