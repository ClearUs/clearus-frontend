'use client';

import React from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import PlainHeader, { headerLink } from '@/components/shared/PlainHeader';
import { Rise, SystemMessage, SystemPage, outlineAction, primaryAction } from '@/components/system/SystemParts';
import { schoolAddress } from '@/lib/schoolAddress';
import { useRootUrl } from '@/lib/rootUrl';

/** Someone opened the portal address of a school that has not joined. */
export default function UnregisteredSchoolView() {
  const { code } = useParams<{ code?: string }>();
  const forSchools = useRootUrl('/#for-schools');
  const directory = useRootUrl('/directory');
  const request = useRootUrl('/request-school');

  return (
    <SystemPage
      title="School not on ClearUs yet"
      header={
        <PlainHeader>
          <a href={forSchools} className={headerLink}>For schools</a>
        </PlainHeader>
      }
      className="pt-12 sm:pt-40"
    >
      <Rise className="mb-[27px] w-[330px] max-w-full">
        <Image src="/images/system/unregistered-school.webp" alt="" width={660} height={416} preload unoptimized className="h-auto w-full" />
      </Rise>
      <SystemMessage title="This school isn’t on ClearUs yet" text={<>There’s no ClearUs portal at {schoolAddress(code)}. Check the address, pick your school from the directory, or ask your Registry to join.</>} textClassName="sm:w-[566px]">
        <a href={directory} className={primaryAction}>Open university directory</a>
        <a href={request} className={outlineAction}>Request my school</a>
      </SystemMessage>
    </SystemPage>
  );
}
