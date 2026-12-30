'use client';

import React from 'react';
import { Lock32Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, PageBody } from '@/components/dashboard/staff/shared/StaffUI';
import type { StaffProfile } from '@/types';

export type RestrictedArea = 'builder' | 'units' | 'audit';

interface AccessRestrictedContentProps {
  area: RestrictedArea;
  profile: StaffProfile;
  onDashboard: () => void;
  onContactRegistry: () => void;
}

export default function AccessRestrictedContent({ area, profile, onDashboard, onContactRegistry }: AccessRestrictedContentProps) {
  const { title, body } = {
    builder: {
      title: 'Clearance Builder is for Registry admins',
      body: `You review submissions for the ${profile.unitShort} unit. Creating or editing clearances is managed by the Registry admin.`,
    },
    units: {
      title: 'Units & Officers is for Registry admins',
      body: 'Adding or removing units and officers is managed by the Registry admin.',
    },
    audit: {
      title: 'Audit Log is for Registry admins',
      body: 'The audit log covers every unit. You can see your own actions under My Activity.',
    },
  }[area];

  return (
    <PageBody inset="wide" className="items-center justify-center">
      <section className="flex w-full max-w-[600px] flex-col items-center gap-4 rounded-[20px] border border-[#E2EBE5] bg-white px-6 py-12 text-center shadow-[0_8px_24px_rgba(19,36,26,0.06)] sm:px-14">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#F0FDF4]">
          <Lock32Icon />
        </span>
        <p className="text-[12px] font-semibold leading-[15px] tracking-[0.96px] text-[#15803D]">ACCESS RESTRICTED</p>
        <h1 className="font-jakarta text-[28px] font-extrabold leading-9 text-[#13241A]">{title}</h1>
        <p className="text-[16px] leading-6 text-[#5E7165]">{body}</p>
        <p className="text-[13px] font-medium leading-5 text-[#8A9A90]">
          Signed in as {profile.name} · {profile.role}, {profile.unitShort}
        </p>
        <div className="flex flex-wrap items-start justify-center gap-3">
          <Button onClick={onDashboard}>Back to my dashboard</Button>
          <Button variant="outline" onClick={onContactRegistry}>
            Contact Registry admin
          </Button>
        </div>
      </section>
    </PageBody>
  );
}
