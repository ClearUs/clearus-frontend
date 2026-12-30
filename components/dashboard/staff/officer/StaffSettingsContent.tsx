'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock18Icon, MailIcon, MonitorIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Button, Chip, PageBody, PageHeader, Segmented, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { Field } from '@/components/dashboard/staff/shared/StaffForm';
import { isStrongPassword } from '@/lib/password';
import type { StaffProfile } from '@/types';

export type SettingsTab = 'profile' | 'security' | 'notifications';

interface StaffSettingsContentProps {
  profile: StaffProfile;
  admin?: boolean;
  tab: SettingsTab;
  onTab: (tab: SettingsTab) => void;
  onSaved: (title: string, body: string) => void;
  onSavePhone: (phone: string) => void;
}

const BODY = 'flex w-full max-w-[760px] flex-col gap-[22px] rounded-2xl border border-[#E2EBE5] bg-white p-5 sm:p-7';
const TITLE = 'font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]';

export default function StaffSettingsContent({ profile, admin = false, tab, onTab, onSaved, onSavePhone }: StaffSettingsContentProps) {
  return (
    <PageBody inset="wide" className="gap-6">
      <div className="lg:min-h-[100px]">
        <PageHeader strongEyebrow eyebrow="Account" title="Settings" subtitle="Manage how you sign in and how ClearUs contacts you." />
      </div>
      <div className="flex flex-col gap-5">
        <Segmented<SettingsTab>
          wide
          label="Settings"
          value={tab}
          onChange={onTab}
          tabs={[
            { value: 'profile', label: 'Profile' },
            { value: 'security', label: 'Security' },
            { value: 'notifications', label: 'Notifications' },
          ]}
        />
        <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: 'easeOut' }}>
          {tab === 'profile' && <ProfileTab profile={profile} admin={admin} onSavePhone={onSavePhone} onSaved={onSaved} />}
          {tab === 'security' && <SecurityTab profile={profile} onSaved={onSaved} />}
          {tab === 'notifications' && <NotificationsTab profile={profile} admin={admin} onSaved={onSaved} />}
        </motion.div>
      </div>
    </PageBody>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-4 sm:flex-row">{children}</div>;

type Saved = Pick<StaffSettingsContentProps, 'onSaved'>;

function ProfileTab({ profile, admin, onSavePhone, onSaved }: Pick<StaffSettingsContentProps, 'profile' | 'admin' | 'onSavePhone'> & Saved) {
  const [phone, setPhone] = useState(profile.phone);
  const [error, setError] = useState('');

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\+?[\d\s-]{10,17}$/.test(phone.trim())) {
      setError('Enter a valid phone number.');
      return;
    }
    onSavePhone(phone.trim());
    onSaved('Changes saved', 'Your phone number has been updated.');
  };

  return (
    <form noValidate onSubmit={save} className={BODY}>
      <div className="flex items-center gap-4">
        <Avatar name={profile.name} src={profile.avatar} size={64} />
        <div className="flex flex-col gap-1">
          <h2 className={TITLE}>{profile.name}</h2>
          <p className="text-[14px] leading-[17px] text-[#5E7165]">
            {profile.title} · {admin ? profile.unitShort : profile.unit}
          </p>
        </div>
      </div>
      <div className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
        <Lock18Icon className="shrink-0" />
        <p className="text-[13px] leading-[19px] text-[#33463A]">
          {admin
            ? 'Your name, staff ID, email and role are set when your school joins ClearUs. Contact ClearUs support if any of these are wrong.'
            : 'Your name, staff ID, unit, role and email are set by the Registry. Contact the Registry admin if any of these are wrong.'}{' '}
          You can only change your phone number.
        </p>
      </div>
      <Row>
        <Field locked label="Full name" value={profile.name} />
        <Field locked label="Staff ID" value={profile.staffId} />
      </Row>
      <Row>
        <Field locked label="Unit" value={profile.unit} />
        <Field locked label="Role" value={profile.role} />
      </Row>
      <Row>
        <Field locked label="Email" value={profile.email} />
        <Field
          label="Phone number"
          type="tel"
          autoComplete="tel"
          value={phone}
          error={error || undefined}
          onChange={(event) => {
            setPhone(event.target.value);
            setError('');
          }}
        />
      </Row>
      <div className="flex items-center justify-end gap-3">
        <Button
          variant="outline"
          onClick={() => {
            setPhone(profile.phone);
            setError('');
          }}
        >
          Cancel
        </Button>
        <Button type="submit">Save changes</Button>
      </div>
    </form>
  );
}

const SESSIONS = [
  { id: 'current', device: 'Chrome on Windows', detail: 'Owerri, Nigeria · Active now', current: true },
  { id: 'phone', device: 'Safari on iPhone', detail: 'Owerri, Nigeria · Yesterday, 6:40 PM', current: false },
];

function SecurityTab({ profile, onSaved }: { profile: StaffProfile } & Saved) {
  const empty = { current: '', next: '', confirm: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});
  const [sessions, setSessions] = useState(SESSIONS);

  const set = (key: keyof typeof empty) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [key]: event.target.value });
    setErrors({ ...errors, [key]: undefined });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found: Partial<typeof empty> = {};
    if (!values.current) found.current = 'Enter your current password.';
    if (!isStrongPassword(values.next)) found.next = 'Use at least 8 characters with a number and a symbol.';
    if (values.confirm !== values.next) found.confirm = 'The two passwords do not match.';
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setValues(empty);
    onSaved('Password updated', 'Use your new password the next time you sign in.');
  };

  return (
    <div className={BODY}>
      <form noValidate onSubmit={submit} className="contents">
        <h2 className={TITLE}>Change password</h2>
        <div className="flex">
          <Field label="Current password" type="password" autoComplete="current-password" value={values.current} error={errors.current} onChange={set('current')} />
        </div>
        <Row>
          <Field label="New password" type="password" autoComplete="new-password" value={values.next} error={errors.next} hint="At least 8 characters with a number and a symbol." onChange={set('next')} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" value={values.confirm} error={errors.confirm} onChange={set('confirm')} />
        </Row>
        <div className="flex justify-end">
          <Button type="submit">Update password</Button>
        </div>
      </form>
      <hr className="border-0 border-t border-[#E2EBE5]" />
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4]">
          <MailIcon />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-[15px] font-semibold leading-[18px] text-[#13241A]">Two-step verification by email</h3>
          <p className="text-[13px] leading-[19px] text-[#5E7165]">
            A 6-digit code is sent to {profile.email} each time you sign in. This is required for all staff and cannot be turned off.
          </p>
        </div>
        <Chip tone="solid">Always on</Chip>
      </div>
      <hr className="border-0 border-t border-[#E2EBE5]" />
      <h2 className={TITLE}>Where you are signed in</h2>
      {sessions.map((session) => (
        <div key={session.id} className="flex min-h-16 items-center gap-3.5 rounded-xl border border-[#E2EBE5] px-3.5 py-3">
          <MonitorIcon className="shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{session.device}</p>
            <p className="text-[12px] leading-[15px] text-[#5E7165]">{session.detail}</p>
          </div>
          {session.current ? (
            <Chip>This device</Chip>
          ) : (
            <TextButton tone="red" className="text-[13px] leading-4" onClick={() => setSessions(sessions.filter((other) => other.id !== session.id))}>
              Sign out
            </TextButton>
          )}
        </div>
      ))}
    </div>
  );
}

const ADMIN_PREFERENCES = [
  { id: 'no-officer', title: 'Unit without an officer', body: 'Email me when a unit has no officer to review its clearances.' },
  { id: 'daily', title: 'Daily summary', body: 'One email each morning with the clearances waiting in every unit.' },
  { id: 'invite', title: 'Officer invite not accepted', body: 'Email me when an invited officer has not set a password after 48 hours.' },
  { id: 'waiting', title: 'Clearances waiting more than 3 days', body: 'Email me when any unit has clearances waiting more than 3 days.' },
];

const OFFICER_PREFERENCES = [
  { id: 'new', title: 'New clearance submitted', body: 'Email me when a student submits a clearance for my unit.' },
  { id: 'daily', title: 'Daily summary', body: 'One email each morning listing the clearances waiting for review.' },
  { id: 'resubmitted', title: 'A student resubmits a clearance', body: 'Email me when a student sends back a clearance I returned.' },
  { id: 'waiting', title: 'Clearances waiting too long', body: 'Email me when a clearance has waited more than 3 days.' },
];

function NotificationsTab({ profile, admin, onSaved }: { profile: StaffProfile; admin: boolean } & Saved) {
  const [on, setOn] = useState<Record<string, boolean>>({ 'no-officer': true, new: true, daily: true, invite: false, resubmitted: false, waiting: true });

  return (
    <div className={BODY}>
      <h2 className={TITLE}>Email notifications</h2>
      <p className="text-[14px] leading-[21px] text-[#5E7165]">ClearUs only emails {profile.email}. There are no SMS alerts.</p>
      {(admin ? ADMIN_PREFERENCES : OFFICER_PREFERENCES).map((item) => (
        <div key={item.id} className="flex items-center gap-4 border-b border-[#E2EBE5] py-3.5">
          <PreferenceText {...item} />
          <button
            type="button"
            role="switch"
            aria-checked={on[item.id]}
            aria-label={item.title}
            onClick={() => setOn({ ...on, [item.id]: !on[item.id] })}
            className={`h-[26px] w-11 shrink-0 cursor-pointer rounded-full p-[3px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${on[item.id] ? 'bg-[#16A34A]' : 'bg-[#C9D8CE]'}`}
          >
            <span className={`block h-5 w-5 rounded-full bg-white transition-transform duration-200 ${on[item.id] ? 'translate-x-[18px]' : ''}`} />
          </button>
        </div>
      ))}
      <div className="flex items-center gap-4 border-b border-[#E2EBE5] py-3.5">
        <PreferenceText title="Account and security alerts" body="Sign-ins from new devices and password changes." />
        <Chip tone="neutral">Always on</Chip>
        <span aria-hidden="true" className="h-[26px] w-11 shrink-0 rounded-full bg-[#16A34A] p-[3px] opacity-50">
          <span className="block h-5 w-5 translate-x-[18px] rounded-full bg-white" />
        </span>
      </div>
      <div className="flex justify-end">
        <Button onClick={() => onSaved('Preferences saved', 'Your email notifications have been updated.')}>Save preferences</Button>
      </div>
    </div>
  );
}

function PreferenceText({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p className="text-[15px] font-semibold leading-[18px] text-[#13241A]">{title}</p>
      <p className="text-[13px] leading-[19px] text-[#5E7165]">{body}</p>
    </div>
  );
}
