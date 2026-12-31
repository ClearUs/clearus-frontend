'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';
import { LinkExpiredView, NewPasswordView, PasswordUpdatedView } from '@/components/auth/ResetPasswordView';
import { authPath, type Audience } from '@/lib/authPaths';
import { postJson } from '@/lib/postJson';
import type { Institution } from '@/types';

/** Where the link in the reset email leads. */
export default function ResetPassword({ institution, audience, token, open }: { institution: Institution; audience: Audience; token: string; open: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState<'password' | 'expired' | 'updated'>(open ? 'password' : 'expired');
  const signIn = authPath(institution.code, audience);

  return (
    <AuthShell institution={institution} panel={audience === 'staff' ? 'staff' : 'reset'} centered={step === 'updated'}>
      {step === 'expired' && <LinkExpiredView onRequest={() => router.push(`${signIn}?view=forgot`)} onBack={() => router.push(signIn)} />}
      {step === 'password' && <NewPasswordView onSave={(password) => postJson('/api/auth/reset-link', { action: 'confirm', institution: institution.code, audience, token, password })} onDone={() => setStep('updated')} onExpired={() => setStep('expired')} />}
      {step === 'updated' && <PasswordUpdatedView onContinue={() => router.push(signIn)} />}
    </AuthShell>
  );
}
