'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useStudentPortal, type ContactDetails } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, FormDialog, LinkButton, TextField } from '@/components/dashboard/student/shared/StudentUI';

const EMPTY = ['', '', '', '', '', ''];

function VerifyEmail({ onVerified }: { onVerified: () => void }) {
  const { closeDialog } = useStudentPortal();
  const [digits, setDigits] = useState(EMPTY);
  const [wait, setWait] = useState(60);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const enter = (text: string, from: number) => {
    const typed = text.replace(/\D/g, '').slice(0, 6 - from);
    if (!typed) return;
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
          <ActionButton disabled={digits.some((digit) => !digit)} onClick={onVerified}>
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
      <p className="flex items-center justify-center gap-1.5 text-[13px] leading-5 text-[#5E7165]">
        Did not get a code?
        {wait > 0 ? (
          <span className="text-[14px] font-medium leading-[22px] text-[#8A9A90]">Resend in 00:{String(wait).padStart(2, '0')}</span>
        ) : (
          <LinkButton
            onClick={() => {
              setDigits(EMPTY);
              setWait(60);
            }}
          >
            Resend code
          </LinkButton>
        )}
      </p>
    </FormDialog>
  );
}

export default function EditContactModal() {
  const { contact, saveContact, closeDialog, showToast } = useStudentPortal();
  const [draft, setDraft] = useState<ContactDetails>(contact);
  const [errors, setErrors] = useState<Partial<ContactDetails>>({});
  const [verifying, setVerifying] = useState(false);

  const finish = () => {
    saveContact({ email: draft.email.trim(), phone: draft.phone.trim() });
    closeDialog();
    showToast({ tone: 'success', title: 'Changes saved', body: 'Your contact details were updated.' });
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const found: Partial<ContactDetails> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.email.trim())) found.email = 'Enter a complete email, for example name@student.futo.edu.ng';
    if (!/^\+?[\d\s-]{10,17}$/.test(draft.phone.trim())) found.phone = 'Enter a complete phone number, for example +234 803 555 0142';
    setErrors(found);
    if (found.email || found.phone) return;
    if (draft.email.trim() !== contact.email) setVerifying(true);
    else finish();
  };

  if (verifying) return <VerifyEmail onVerified={finish} />;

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
          <ActionButton type="submit" form="edit-contact" disabled={!!errors.email || !!errors.phone}>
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
      </form>
    </FormDialog>
  );
}
