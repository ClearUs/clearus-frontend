'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import ContactRegistryModal from '@/components/dashboard/student/ContactRegistryModal';
import PlainHeader from '@/components/shared/PlainHeader';
import { Rise, SystemMessage, SystemPage, outlineAction, primaryAction } from '@/components/system/SystemParts';
import { schoolAddress } from '@/lib/schoolAddress';

const DIGIT = 'absolute top-[10.5%] font-jakarta text-[32.07cqw] font-medium leading-none tracking-[-0.04em] text-[#14532D]';

/** 403: a signed-in student opened a staff page. */
export default function NoAccessView() {
  const { code } = useParams<{ code?: string }>();
  const [contacting, setContacting] = useState(false);

  return (
    <SystemPage title="No access" header={<PlainHeader>{code && <span className="truncate">{schoolAddress(code)}</span>}</PlainHeader>} className="pt-12 sm:pt-[105px]">
      <Rise className="relative mb-[43px] w-[686px] max-w-full [container-type:inline-size]">
        <Image src="/images/system/no-access.webp" alt="" width={1372} height={628} preload unoptimized className="h-auto w-full" />
        {/* The door in the picture stands in for the zero. */}
        <span aria-hidden="true" className={`${DIGIT} left-[17.49%]`}>4</span>
        <span aria-hidden="true" className={`${DIGIT} left-[63.41%]`}>3</span>
      </Rise>
      <SystemMessage title="You don’t have access to this page" text="This page is for school staff. If you think you should have access, ask your Registry admin to check your role." textClassName="sm:w-[600px]">
        <a href={code ? `/student/${code}` : '/auth'} className={primaryAction}>Back to my dashboard</a>
        <button type="button" onClick={() => setContacting(true)} className={outlineAction}>Contact Registry</button>
      </SystemMessage>
      <ContactRegistryModal isOpen={contacting} onClose={() => setContacting(false)} />
    </SystemPage>
  );
}
