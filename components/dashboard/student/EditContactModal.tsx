'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useStudentPortal, type ContactDetails } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, FormDialog, LinkButton, PasswordField, TextField } from '@/components/dashboard/student/shared/StudentUI';
import { api, reasonOf } from '@/lib/live/api';

const EMPTY = ['', '', '', '', '', ''];

interface VerifyEmailProps {
  /** Rejects when the code is wrong. */
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
}

function VerifyEmail({ onVerify, onResend }: VerifyEmailProps) {
  const { closeDialog } = useStudentPortal();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [digits, setDigits] = useState(EMPTY);
  const [wait, setWait] = useState(60);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const verify = async () => {
    setBusy(true);
    try {
      await onVerify(digits.join(''));
    } catch (problem) {
      setBusy(false);
      setDigits(EMPTY);
      boxes.current[0]?.focus();
      setError(reasonOf(problem));
    }
  };

  const resend = async () => {
    setDigits(EMPTY);
    setError('');
    setWait(60);
    await onResend().catch((problem) => {
      setWait(0);
      setError(reasonOf(problem));
    });
  };

  const enter = (text: string, from: number) => {
    const typed = text.replace(/\D/g, '').slice(0, 6 - from);
    if (!typed) return;
    setError('');
    setDigits((current) => current.map((digit, index) => typed[index - from] ?? digit));
    boxes.current[Math.min(5, from + typed.length)]?.focus();
  };

  return (
    <FormDialog
      icon="mail"
      title="Verify your new email"
      subtitle="Enter the 6-digit code we sent to your new email address."
      width={480}
      onClose={closeDialog}
      footer={
        <>
          <ActionButton variant="ghost" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton disabled={busy || digits.some((digit) => !digit)} onClick={verify}>
            Verify
          </ActionButton>
        </>
      }
    >
      <div role="group" aria-label="6-digit code" className="flex justify-center gap-2.5 max-sm:gap-1.5">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              boxes.current[index] = element;
            }}
            data-autofocus={index === 0 || undefined}
            aria-label={`Digit ${index + 1}`}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={digit}
            onFocus={(event) => event.target.select()}
            onChange={(event) => enter(event.target.value, index)}
            onKeyDown={(event) => {
              if (event.key !== 'Backspace') return;
              event.preventDefault();
              const target = digit || index === 0 ? index : index - 1;
              setDigits((current) => current.map((value, place) => (place === target ? '' : value)));
              boxes.current[target]?.focus();
            }}
            className="h-[60px] w-[52px] min-w-0 rounded-xl border border-[#C9D8CE] bg-white text-center font-jakarta text-[24px] font-bold leading-8 text-[#13241A] caret-[#16A34A] outline-none focus:border-2 focus:border-[#16A34A]"
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="text-center text-[13px] leading-5 text-[#B42318]">
          {error}
        </p>
      )}
      <p className="flex items-center justify-center gap-1.5 text-[13px] leading-5 text-[#5E7165]">
        Did not get a code?
        {wait > 0 ? (
          <span className="text-[14px] font-medium leading-[22px] text-[#8A9A90]">Resend in 00:{String(wait).padStart(2, '0')}</span>
        ) : (
          <LinkButton onClick={resend}>Resend code</LinkButton>
        )}
      </p>
    </FormDialog>
  );
}

export default function EditContactModal() {
  const { live, contact, saveContact, closeDialog, showToast } = useStudentPortal();
  const [draft, setDraft] = useState<ContactDetails>(contact);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Partial<ContactDetails> & { password?: string }>({});
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const finish = () => {
    saveContact({ email: draft.email.trim(), phone: draft.phone.trim() });
    closeDialog();
    showToast({ tone: 'success', title: 'Changes saved', body: 'Your contact details were updated.' });
  };

  const email = draft.email.trim();
  const phone = draft.phone.trim();
  const newEmail = email !== contact.email;
  const requestCode = () => api.post('/core/users/me/email/request-code/', { new_email: email, current_password: password });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const found: Partial<ContactDetails> & { password?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) found.email = 'Enter a complete email, for example name@student.futo.edu.ng';
    // An account may have no phone number yet, and that is fine until one is typed.
    if (!/^\+?[\d\s-]{10,17}$/.test(phone) && !(live && !phone && !contact.phone)) found.phone = 'Enter a complete phone number, for example +234 803 555 0142';
    if (live && newEmail && !password) found.password = 'Enter your password to change your email.';
    setErrors(found);
    if (found.email || found.phone || found.password) return;
    if (!live) return newEmail ? setVerifying(true) : finish();
    setSaving(true);
    let part: 'phone' | 'password' = 'phone';
    try {
      if (phone !== contact.phone) await api.patch('/core/users/me/', { phone_number: phone });
      part = 'password';
      if (newEmail) {
        await requestCode();
        setVerifying(true);
      } else finish();
    } catch (problem) {
      setErrors({ [part]: reasonOf(problem) });
    }
    setSaving(false);
  };

  if (verifying) {
    return (
      <VerifyEmail
        onVerify={async (code) => {
          if (live) await api.post('/core/users/me/email/verify/', { code });
          finish();
        }}
        onResend={async () => {
          if (live) await requestCode();
        }}
      />
    );
  }

  return (
    <FormDialog
      icon="user"
      title="Edit contact details"
      subtitle="Registry fields can only be changed by the Academic Registry."
      onClose={closeDialog}
      footer={
        <>
          <ActionButton variant="ghost" onClick={closeDialog}>
            Cancel
          </ActionButton>
          <ActionButton type="submit" form="edit-contact" disabled={saving || !!errors.email || !!errors.phone || !!errors.password}>
            Save changes
          </ActionButton>
        </>
      }
    >
      <form id="edit-contact" onSubmit={save} noValidate className="flex flex-col gap-4">
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          value={draft.email}
          error={errors.email}
          autoFocusField
          onChange={(email) => {
            setDraft({ ...draft, email });
            setErrors({ ...errors, email: undefined });
          }}
        />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          value={draft.phone}
          error={errors.phone}
          hint="We will email a 6-digit code to confirm a new email address."
          onChange={(phone) => {
            setDraft({ ...draft, phone });
            setErrors({ ...errors, phone: undefined });
          }}
        />
        {/* Not in the design: the API asks for the password before it changes an email. */}
        {live && newEmail && (
          <PasswordField
            label="Current password"
            value={password}
            autoComplete="current-password"
            error={errors.password}
            onChange={(value) => {
              setPassword(value);
              setErrors({ ...errors, password: undefined });
            }}
          />
        )}
      </form>
    </FormDialog>
  );
}
