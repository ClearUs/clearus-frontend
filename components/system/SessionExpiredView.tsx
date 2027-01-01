'use client';

import React from 'react';
import Image from 'next/image';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import PlainHeader from '@/components/shared/PlainHeader';
import { GhostNumber, Rise, SystemMessage, SystemPage, outlineAction, primaryAction } from '@/components/system/SystemParts';
import { signInPath } from '@/lib/returnTo';
import { schoolAddress } from '@/lib/schoolAddress';
import { useRootUrl } from '@/lib/rootUrl';

/** 401: the visitor was signed in, but the session has ended. */
export default function SessionExpiredView() {
  const { code } = useParams<{ code?: string }>();
  const audience = usePathname().startsWith('/staff') ? 'staff' : 'student';
  const asked = useSearchParams().toString();
  const chooseSchool = useRootUrl('/auth');

  return (
    <SystemPage title="Session expired" header={<PlainHeader>{code && <span className="truncate">{schoolAddress(code)}</span>}</PlainHeader>} className="pt-12 sm:pt-[145px] lg:min-h-[908px]">
      <GhostNumber>401</GhostNumber>
      <Rise className="mb-[45px] w-[250px] max-w-full">
        <Image src="/images/system/session-expired.webp" alt="" width={500} height={410} preload unoptimized className="h-auto w-full" />
      </Rise>
      <SystemMessage title="Your session has expired" text={<>For your security, ClearUs signs you out after a period of no activity. <br className="hidden sm:block" />Sign in again to carry on where you stopped.</>}>
        <a href={code ? signInPath(code, audience, asked) : '/auth'} className={primaryAction}>Sign in again</a>
        <a href={chooseSchool} className={outlineAction}>Change university</a>
      </SystemMessage>
    </SystemPage>
  );
}
