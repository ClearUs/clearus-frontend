'use client';

import React, { useId } from 'react';
import { Alert14Icon, Chevron18Icon, ChevronDownIcon, Lock16FieldIcon } from '@/components/dashboard/staff/shared/StaffIcons';

/** Officer and permission dialogs use slightly larger fields than the other forms. */
type FieldSize = 'md' | 'lg';

const LABEL = { md: 'font-semibold', lg: 'font-medium' };
const STACK = { md: 'gap-2', lg: 'gap-1.5' };
const BOX = { md: 'h-[45px] text-[14px] leading-[17px]', lg: 'h-11 text-[15px] leading-[18px]' };

interface WrapProps {
  label: string;
  hint?: string;
  error?: string;
  size?: FieldSize;
  /** Some notes are set with a taller line. */
  tallNote?: boolean;
  /** The builder marks errors with a small warning sign. */
  errorIcon?: boolean;
}

function FieldWrap({ id, label, hint, error, size = 'md', tallNote, errorIcon, children }: WrapProps & { id: string; children: React.ReactNode }) {
  const note = error ?? hint;
  return (
    <div className={`flex min-w-0 flex-1 flex-col ${STACK[size]}`}>
      <label htmlFor={id} className={`w-fit text-[13px] leading-4 text-[#33463A] ${LABEL[size]}`}>
        {label}
      </label>
      {children}
      {note && (
        <p id={`${id}-note`} className={`text-[12px] ${tallNote ? 'leading-[17px]' : 'leading-[15px]'} ${error ? 'text-[#B42318]' : 'text-[#5E7165]'} ${error && errorIcon ? 'flex items-center gap-1.5' : ''}`}>
          {error && errorIcon && <Alert14Icon className="shrink-0" />}
          {note}
        </p>
      )}
    </div>
  );
}

interface FieldProps extends WrapProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  locked?: boolean;
}

export function Field({ label, hint, error, size = 'md', tallNote, errorIcon, locked, ...props }: FieldProps) {
  const id = useId();
  return (
    <FieldWrap id={id} label={label} hint={hint} error={error} size={size} tallNote={tallNote} errorIcon={errorIcon}>
      <span className={`flex items-center gap-2 rounded-xl border px-3.5 transition-colors ${BOX[size]} ${error ? 'border-[#B42318]' : 'border-[#C9D8CE]'} ${locked ? 'bg-[#F7FBF8]' : `bg-white ${error ? '' : 'focus-within:border-[#16A34A]'}`}`}>
        <input
          id={id}
          readOnly={locked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`h-full w-full min-w-0 truncate bg-transparent outline-none placeholder:text-[#8A9A90] ${locked ? 'text-[#5E7165]' : 'text-[#13241A]'}`}
          {...props}
        />
        {locked && <Lock16FieldIcon className="shrink-0" />}
      </span>
    </FieldWrap>
  );
}

interface SelectFieldProps extends WrapProps {
  value: string;
  placeholder?: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function SelectField({ label, hint, error, size = 'md', tallNote, errorIcon, value, placeholder, options, onChange }: SelectFieldProps) {
  const id = useId();
  const chosen = options.find((option) => option.value === value);
  return (
    <FieldWrap id={id} label={label} hint={hint} error={error} size={size} tallNote={tallNote} errorIcon={errorIcon}>
      <span className={`relative flex items-center gap-2 rounded-xl border bg-white px-3.5 transition-colors ${BOX[size]} ${error ? 'border-[#B42318]' : 'border-[#C9D8CE] focus-within:border-[#16A34A]'}`}>
        <span className={`min-w-0 flex-1 truncate ${chosen ? 'text-[#13241A]' : 'text-[#8A9A90]'}`}>{chosen?.label ?? placeholder}</span>
        {size === 'lg' ? <Chevron18Icon className="shrink-0" /> : <ChevronDownIcon className="shrink-0" />}
        <select
          id={id}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
        >
          {!chosen && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
    </FieldWrap>
  );
}

interface TextAreaFieldProps extends Omit<WrapProps, 'size'>, React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** The slightly smaller text of new and sign-off steps. */
  compact?: boolean;
}

/** Grows with its text where the browser allows it. */
export function TextAreaField({ label, hint, error, tallNote, errorIcon, compact, ...props }: TextAreaFieldProps) {
  const id = useId();
  return (
    <FieldWrap id={id} label={label} hint={hint} error={error} size={compact ? 'md' : 'lg'} tallNote={tallNote} errorIcon={errorIcon}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`w-full resize-none rounded-xl border bg-white text-[#13241A] outline-none transition-colors [field-sizing:content] placeholder:text-[#8A9A90] ${
          compact ? 'min-h-[88px] p-3.5 text-[14px] leading-[21px]' : 'min-h-[104px] px-3.5 py-3 text-[15px] leading-[22px]'
        } ${error ? 'border-[#B42318]' : 'border-[#C9D8CE] focus:border-[#16A34A]'}`}
        {...props}
      />
    </FieldWrap>
  );
}

/** `tall` is the builder's 24px switch; dialogs use the 22px one. */
export function Toggle({ label, checked, tall, onChange }: { label: string; checked: boolean; tall?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-10 shrink-0 cursor-pointer rounded-full ${tall ? 'h-6 p-[3px]' : 'h-[22px] p-0.5'} transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${checked ? 'bg-[#16A34A]' : 'bg-[#C9D8CE]'}`}
    >
      <span className={`block h-[18px] w-[18px] rounded-full bg-white transition-transform duration-200 motion-reduce:transition-none ${checked ? (tall ? 'translate-x-4' : 'translate-x-[18px]') : ''}`} />
    </button>
  );
}

/** The 20px box on its own; `disabled` is the greyed one for permissions a unit does not have. */
export function CheckMark({ checked, disabled }: { checked: boolean; disabled?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[12px] font-semibold leading-[15px] text-white transition-colors ${
        disabled ? 'border-[1.5px] border-[#E2EBE5] bg-[#EEF3F0]' : checked ? 'bg-[#16A34A]' : 'border-[1.5px] border-[#C9D8CE] bg-white'
      } peer-focus-visible:ring-2 peer-focus-visible:ring-[#16A34A] peer-focus-visible:ring-offset-2`}
    >
      {checked && !disabled && '✓'}
    </span>
  );
}

/** Soft green box with an optional icon, used under most dialog forms. */
export function DialogNote({ icon, plain, children }: { icon?: React.ReactNode; plain?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex gap-2.5 rounded-xl border p-3.5 ${plain ? 'border-[#E2EBE5] bg-[#F7FBF8]' : 'border-[#BBF7D0] bg-[#F0FDF4]'}`}>
      {icon && <span className="shrink-0">{icon}</span>}
      <p className="text-[13px] leading-[19px] text-[#33463A]">{children}</p>
    </div>
  );
}
