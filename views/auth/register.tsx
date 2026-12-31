'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';
import RegisterView from '@/components/auth/RegisterView';
import { authPath, type RegisterPreview } from '@/lib/authPaths';
import type { Institution } from '@/types';

export default function Register({ institution, preview }: { institution: Institution; preview?: RegisterPreview }) {
  const router = useRouter();
  return (
    <AuthShell institution={institution} panel="register">
      <RegisterView
        institutionCode={institution.code}
        institutionName={institution.shortName || institution.name}
        preview={preview}
        onComplete={(signedIn) => {
          if (!signedIn) return router.push(authPath(institution.code));
          const code = institution.code.toLowerCase();
          const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
          if (appDomain && !preview) window.location.href = `https://${code}.${appDomain}/student`;
          else router.push(`/student/${code}`);
        }}
      />
    </AuthShell>
  );
}
