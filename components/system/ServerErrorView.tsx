'use client';

import React from 'react';
import Image from 'next/image';
import PlainHeader, { headerLink } from '@/components/shared/PlainHeader';
import { InfoGreen18Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Rise, SystemMessage, SystemPage, outlineAction, primaryAction } from '@/components/system/SystemParts';
import { useRootUrl } from '@/lib/rootUrl';

const SUPPORT = 'mailto:support@clearus.tech';

/** 500: something failed on our side. */
export default function ServerErrorView({ onRetry }: { onRetry: () => void }) {
  const home = useRootUrl('/');

  return (
    <SystemPage
      title="Something went wrong"
      header={
        <PlainHeader>
          <a href={`${SUPPORT}?subject=Help`} className={headerLink}>Help</a>
        </PlainHeader>
      }
      className="justify-center pt-8 sm:px-10 lg:pb-0 lg:pt-0 xl:px-30"
    >
      <div className="flex w-full max-w-300 flex-col items-center gap-8 lg:flex-row lg:justify-between">
        <div className="contents lg:-ml-[29px] lg:mb-[45px] lg:block lg:w-[602px] lg:min-w-0">
          <Rise className="w-full max-w-[420px] lg:max-w-none">
            <Image src="/images/system/server-error.webp" alt="" width={1204} height={932} preload unoptimized className="h-auto w-full" />
          </Rise>
          <Rise delay={0.12} className="order-last flex w-fit max-w-full gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#ECF8F1] px-4 py-3.5 lg:ml-[29px] lg:mt-3">
            <InfoGreen18Icon className="shrink-0" />
            <div className="flex flex-col gap-2.5">
              <p className="text-[16px] font-semibold leading-3.5 text-[#14532D]">Still having issues?</p>
              <p className="text-[14px] leading-3.5 text-[#5E7165] max-sm:leading-5">
                Contact our <a href={`${SUPPORT}?subject=Something%20went%20wrong`} className="font-medium text-[#15803D] underline underline-offset-2 hover:text-[#14532D]">support team</a> for assistance
              </p>
            </div>
          </Rise>
        </div>
        <SystemMessage
          title={<>Something went wrong <br className="hidden xl:block" />on our side</>}
          titleClassName="sm:leading-[52px]"
          text={<>We couldn’t finish that request. Nothing you submitted <br className="hidden xl:block" />was lost. Try again in a moment.</>}
        >
          <button type="button" onClick={onRetry} className={`${primaryAction} pr-[35px]!`}>Try again</button>
          <a href={home} className={`${outlineAction} w-[131px]`}>Go to home</a>
        </SystemMessage>
      </div>
    </SystemPage>
  );
}
