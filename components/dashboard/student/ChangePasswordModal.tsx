'use client';

import React, { useState } from 'react';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FormDialog, PasswordField } from '@/components/dashboard/student/shared/StudentUI';
import { clientUpdatePassword } from '@/lib/api';

const STRENGTH = ['', 'Weak password', 'Fair password', 'Strong password', 'Very strong password'];

export default function ChangePasswordModal() {
  const { closeDialog, showToast } = useStudentPortal();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<{ field: 'current' | 'confirm'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const rules = [
    { label: 'At least 8 characters', met: next.length >= 8 },
    { label: 'Contains a number', met: /\d/.test(next) },
    { label: 'Contains a symbol', met: /[^\p{L}\p{N}\s]/u.test(next) },
    { label: 'Different from your current password', met: next !== '' && next !== current },
  ];
  const strength = next === '' ? 0 : Math.max(1, rules.slice(0, 3).filter((rule) => rule.met).length) + (rules.every((rule) => rule.met) && next.length >= 14 ? 1 : 0);
  const ready = current !== '' && rules.every((rule) => rule.met) && !saving;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    if (confirm !== next) return setError({ field: 'confirm', text: confirm ? 'The passwords do not match.' : 'Enter the new password again.' });
    setSaving(true);
    try {
      await clientUpdatePassword(current, next);
      closeDialog();
      showToast({ tone: 'success', title: 'Password updated', body: 'Use your new password the next time you sign in.' });
    } catch (problem) {
      setError({ field: 'current', text: problem instanceof Error && problem.message ? problem.message : 'Your password was not changed. Try again.' });
      setSaving(false);
    }
  };

  return (
    <FormDialog
      icon="key"
      title="Change password"
      subtitle="Choose a strong password you do not use elsewhere."
      width={480}
      onClose={closeDialog}
      footer={
        <>
          <ActionButton variant="ghost" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton type="submit" form="change-password" disabled={!ready}>
            {saving ? 'Updating…' : 'Update password'}
          </ActionButton>
        </>
      }
    >
      <form id="change-password" onSubmit={save} noValidate className="flex flex-col gap-4">
        <PasswordField
          label="Current password"
          value={current}
          autoComplete="current-password"
          data-autofocus
          error={error?.field === 'current' ? error.text : undefined}
          onChange={(value) => {
            setCurrent(value);
            setError(null);
          }}
        />
        <PasswordField label="New password" value={next} autoComplete="new-password" onChange={setNext} />
        <div className="flex flex-col gap-1.5" aria-live="polite">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <span key={step} className={cx('h-1.5 flex-1 rounded-full transition-colors', step <= strength ? 'bg-[#16A34A]' : 'bg-[#E2EBE5]')} />
            ))}
          </div>
          <span className={cx('h-5 text-[13px] leading-5', strength >= 3 ? 'text-[#15803D]' : 'text-[#5E7165]')}>{STRENGTH[strength]}</span>
        </div>
        <PasswordField
          label="Confirm new password"
          value={confirm}
          placeholder="Re-enter new password"
          autoComplete="new-password"
          error={error?.field === 'confirm' ? error.text : undefined}
          onChange={(value) => {
            setConfirm(value);
            setError(null);
          }}
        />
        <ul className="flex flex-col gap-2">
          {rules.map((rule) => (
            <li key={rule.label} className="flex items-center gap-2 text-[13px] leading-5 text-[#33463A]">
              <span className={cx('flex h-[18px] w-[18px] items-center justify-center rounded-full text-white transition-colors', rule.met ? 'bg-[#16A34A]' : 'border border-[#C9D8CE] bg-white')}>
                {rule.met && <Icon name="tick" size={12} />}
              </span>
              {rule.label}
              <span className="sr-only">{rule.met ? '(done)' : '(not yet)'}</span>
            </li>
          ))}
        </ul>
      </form>
    </FormDialog>
  );
}
