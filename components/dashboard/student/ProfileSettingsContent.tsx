'use client';

import React, { useState } from 'react';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { LogoIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FOCUS, PageHeading, Panel, PanelTitle, StatusBadge, StudentPage, StudentPhoto, TwoColumns } from '@/components/dashboard/student/shared/StudentUI';
import { thisDevice } from '@/lib/live/api';
import { longDay } from '@/lib/live/format';

/** A record field: locked ones belong to the Registry, the others open the contact pop-up. */
function RecordField({ label, value, onEdit }: { label: string; value: string; onEdit?: () => void }) {
  const box = 'flex h-12 w-full items-center gap-2 rounded-xl border px-3.5 text-left text-[14px] font-medium leading-[22px] text-[#13241A]';
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] leading-5 text-[#5E7165]">{label}</span>
      {onEdit ? (
        <button type="button" aria-label={`Edit ${label.toLowerCase()}`} onClick={onEdit} className={cx(box, 'cursor-pointer border-[#C9D8CE] bg-white transition-colors hover:border-[#16A34A]', FOCUS)}>
          <span className="min-w-0 flex-1 truncate">{value}</span>
          <Icon name="editLine" size={16} className="text-[#15803D]" />
        </button>
      ) : (
        <span className={cx(box, 'border-[#E2EBE5] bg-[#F7FBF8]')}>
          <span className="min-w-0 flex-1 truncate">{value}</span>
          <Icon name="lock" size={16} className="text-[#8A9A90]" />
        </span>
      )}
    </div>
  );
}

function SecurityRow({ icon, title, note, children }: { icon: IconName; title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 max-sm:flex-wrap">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#15803D]">
        <Icon name={icon} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{title}</span>
        <span className="break-words text-[13px] leading-5 text-[#5E7165]">{note}</span>
      </div>
      {children}
    </div>
  );
}

const maskEmail = (email: string) => {
  const [name, domain] = email.split('@');
  return `${name[0]}•••••${name[name.length - 1]}@${domain}`;
};

export default function ProfileSettingsContent() {
  const { live, institution, user, contact, clearances, openDialog, goTo, showToast } = useStudentPortal();
  const [signedOutOthers, setSignedOutOthers] = useState(false);

  const department = user.department;
  const cleared = clearances.filter((item) => item.status === 'approved').length;
  const receipts = clearances.filter((item) => live || item.id === 'bursary').flatMap((item) => item.steps).filter((step) => !['approved', 'in_review', 'closed'].includes(step.status)).length;
  const record = live?.record;
  // The next closing date among the clearances that are still open.
  const deadline = clearances.filter((item) => !['approved', 'closed'].includes(item.status) && item.closesOn).sort((a, b) => Date.parse(a.closesOn) - Date.parse(b.closesOn))[0]?.closesOn;
  const domain = institution.domain ?? `${institution.code.toLowerCase()}.clearus.tech`;
  const divider = <span className="h-px bg-[#E2EBE5]" />;

  return (
    <StudentPage className="gap-5">
      <PageHeading title="Profile & settings" subtitle="Your student record and account security." />
      <TwoColumns
        railGap={16}
        rail={
          <>
            <Panel>
              <div className="flex items-center gap-3.5">
                {hasUniversityCrest(institution.code) ? <UniversityCrest code={institution.code} width={67} height={65} className="h-[65px] w-[67px] object-contain" /> : <LogoIcon />}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{institution.name}</span>
                  <span className="break-all text-[13px] leading-5 text-[#5E7165]">{domain}</span>
                </div>
              </div>
            </Panel>
            <Panel tone="green" className="flex flex-col gap-3.5">
              <PanelTitle>Clearance summary</PanelTitle>
              {[
                ['Clearances cleared', `${cleared} of ${clearances.filter((item) => item.status !== 'closed').length}`],
                [live ? 'Documents needed' : 'Receipts needed', String(receipts)],
                ...(!live ? [['Deadline', '30 Nov 2026']] : deadline ? [['Deadline', deadline]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 text-[14px] leading-[22px]">
                  <span className="text-[#33463A]">{label}</span>
                  <span className="font-medium text-[#13241A]">{value}</span>
                </div>
              ))}
              <ActionButton className="w-full" onClick={() => goTo('clearances')}>
                View my clearances
                <Icon name="arrow" size={18} />
              </ActionButton>
            </Panel>
            <ActionButton variant="outline" className="w-full" onClick={() => openDialog({ type: 'signout' })}>
              Sign out
            </ActionButton>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <section aria-label="Student record" className="flex flex-col gap-6 rounded-2xl border border-[#E2EBE5] bg-white p-7 max-sm:p-4">
            <div className="flex items-center gap-[18px] max-sm:flex-wrap">
              <StudentPhoto user={user} size={72} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 className="font-jakarta text-[24px] font-bold leading-8 text-[#13241A] max-sm:text-[20px] max-sm:leading-7">{user.name}</h2>
                <p className="break-words text-[14px] leading-[22px] text-[#5E7165]">Matric no. {user.matricNo ?? user.id}</p>
              </div>
              <StatusBadge tone="outline">{live ? `${record?.level} Level` : 'Final year · 2025/2026'}</StatusBadge>
            </div>
            {divider}
            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
              <RecordField label="Faculty" value={record ? record.faculty || 'Not on your record' : 'Faculty of Physical Sciences'} />
              <RecordField label="Department" value={department || 'Not on your record'} />
              {!live && <RecordField label="Programme" value={`B.Sc ${department}`} />}
              <RecordField label="Level" value={`${record?.level ?? 400} Level`} />
              <RecordField label="Email address" value={contact.email} onEdit={() => openDialog({ type: 'contact' })} />
              <RecordField label="Phone number" value={contact.phone || 'Add your phone number'} onEdit={() => openDialog({ type: 'contact' })} />
            </div>
            <p className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-3 text-[13px] leading-5 text-[#33463A]">
              <Icon name="info" size={18} className="mt-px text-[#15803D]" />
              Locked fields come from the Academic Registry. Contact the registry if something is wrong.
            </p>
          </section>

          <section aria-label="Security" className="flex flex-col gap-5 rounded-2xl border border-[#E2EBE5] bg-white p-7 max-sm:p-4">
            <h2 className="font-jakarta text-[20px] font-bold leading-7 text-[#13241A]">Security</h2>
            <SecurityRow icon="key" title="Password" note={!record ? 'Last changed 3 months ago' : record.passwordChangedAt ? `Last changed ${longDay(record.passwordChangedAt)}` : 'Never changed'}>
              <ActionButton variant="outline" className="h-[42px]" onClick={() => openDialog({ type: 'password' })}>
                Change password
              </ActionButton>
            </SecurityRow>
            {divider}
            <SecurityRow icon="shield" title="Two-factor authentication" note={`Required · codes are sent to ${maskEmail(contact.email)}`}>
              <StatusBadge tone="soft">Required</StatusBadge>
            </SecurityRow>
            {divider}
            <SecurityRow icon="shield" title="Active sessions" note={`This device · ${live ? thisDevice() : 'Chrome on Android'} · Active now`}>
              {/* Changing the password is what signs other devices out; the API has no other way. */}
              {!signedOutOthers && !live && (
                <ActionButton
                  variant="ghost"
                  className="h-9 px-3 text-[#15803D]!"
                  onClick={() => {
                    setSignedOutOthers(true);
                    showToast({ tone: 'success', title: 'Other devices signed out', body: 'Only this device is still signed in.' });
                  }}
                >
                  Sign out other devices
                </ActionButton>
              )}
            </SecurityRow>
          </section>
        </div>
      </TwoColumns>
    </StudentPage>
  );
}
