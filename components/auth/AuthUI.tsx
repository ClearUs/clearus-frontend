'use client';

import React, { useEffect, useId, useState } from 'react';
import { motion } from 'framer-motion';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { cx, FOCUS, SuccessMark } from '@/components/dashboard/student/shared/StudentUI';

export const supportEmail = (subject: string) => `mailto:support@clearus.tech?subject=${encodeURIComponent(subject)}`;

/* ─── Card ─── */

interface AuthCardProps {
  /** The designs size the content per screen; phones always use the full width. */
  width?: number;
  gap?: 22 | 24;
  onSubmit?: () => void;
  children: React.ReactNode;
}

export function AuthCard({ width = 465, gap = 24, onSubmit, children }: AuthCardProps) {
  const content = cx('mx-auto flex w-full flex-col', gap === 24 ? 'gap-6' : 'gap-[22px]');
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="w-full max-w-[625px] rounded-[25px] bg-white px-5 py-8 sm:p-12 xl:p-20"
    >
      {onSubmit ? (
        <form
          noValidate
          className={content}
          style={{ maxWidth: width }}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          {children}
        </form>
      ) : (
        <div className={content} style={{ maxWidth: width }}>
          {children}
        </div>
      )}
    </motion.div>
  );
}

export function AuthMark({ icon, tone = 'green' }: { icon: IconName | 'success'; tone?: 'green' | 'red' }) {
  if (icon === 'success') return <SuccessMark size={60} />;
  return (
    <span className={cx('flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full', tone === 'green' ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#FEE4E2] text-[#B42318]')}>
      <Icon name={icon} size={icon === 'padlock' ? 25 : 26} />
    </span>
  );
}

export function AuthHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h1 className="font-jakarta text-[26px] font-extrabold leading-[34px] text-[#13241A] sm:text-[30px] sm:leading-[38px]">{title}</h1>
      <p className="break-words text-[16px] leading-6 text-[#5E7165]">{children}</p>
    </div>
  );
}

/* ─── Buttons and links ─── */

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
  arrow?: boolean;
  /** Shown with a spinner in place of the label while the request runs. */
  busy?: string | false;
}

const buttonStyle = (variant: 'primary' | 'outline', className?: string) =>
  cx(
    'flex h-14 min-w-0 cursor-pointer items-center justify-center gap-2.5 rounded-xl px-5 text-[14px] font-semibold leading-5 transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-[#E2EBE5] disabled:text-[#8A9A90]',
    FOCUS,
    variant === 'primary' ? 'bg-[#16A34A] text-white hover:bg-[#15803D]' : 'border border-[#C9D8CE] bg-white text-[#13241A] hover:border-[#16A34A] hover:bg-[#F7FBF8]',
    className
  );

export function AuthButton({ variant = 'primary', arrow, busy, className, type = 'button', children, onClick, ...props }: AuthButtonProps) {
  return (
    <button type={type} aria-disabled={Boolean(busy)} onClick={busy ? (event) => event.preventDefault() : onClick} className={buttonStyle(variant, className)} {...props}>
      {busy ? (
        <>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" className="animate-spin">
            <circle cx="9" cy="9" r="8" stroke="#BBF7D0" strokeWidth="2" />
            <path d="M9 1A8 8 0 0 1 12.6 16.1" stroke="white" strokeWidth="2" />
          </svg>
          {busy}
        </>
      ) : (
        <>
          {children}
          {arrow && <Icon name="arrow" size={18} />}
        </>
      )}
    </button>
  );
}

export function AuthButtonLink({ variant = 'primary', className, children, ...props }: { variant?: 'primary' | 'outline' } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buttonStyle(variant, className)} {...props}>
      {children}
    </a>
  );
}

const LINK = cx('cursor-pointer rounded-sm text-[14px] font-medium leading-[22px] text-[#15803D] hover:underline', FOCUS);

export function AuthLink({ href, onClick, className, children }: { href?: string; onClick?: () => void; className?: string; children: React.ReactNode }) {
  return href ? (
    <a href={href} onClick={onClick} className={cx(LINK, className)}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cx(LINK, className)}>
      {children}
    </button>
  );
}

/** A centred line under the buttons: a short question and the link that answers it. */
export function HelpLine({ question, children }: { question?: string; children: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-center text-[14px] leading-[22px] text-[#5E7165]">
      {question && <span>{question}</span>}
      {children}
    </p>
  );
}

/* ─── Messages ─── */

export function AuthAlert({ small, children }: { small?: boolean; children: React.ReactNode }) {
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cx('flex items-start gap-2.5 rounded-xl border border-[#B42318] bg-[#FEE4E2] px-4 py-3.5 text-[#B42318]', small ? 'text-[13px] leading-5' : 'text-[14px] leading-[22px]')}
    >
      <Icon name="alert" size={18} />
      <span className="min-w-0">{children}</span>
    </motion.p>
  );
}

export function AuthTip({ icon = 'info', small, children }: { icon?: IconName; small?: boolean; children: React.ReactNode }) {
  return (
    <p className={cx('flex items-start gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 text-[#33463A]', icon === 'lock' ? 'py-3' : 'py-3.5', small ? 'text-[13px] leading-5' : 'text-[14px] leading-[22px]')}>
      <Icon name={icon} size={icon === 'lock' ? 16 : 18} className="text-[#15803D]" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/* ─── Fields ─── */

export function Labelled({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium leading-[22px] text-[#13241A]">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-start gap-1.5 text-[13px] leading-5 text-[#B42318]">
          <Icon name="alert" size={14} className="mt-[3px]" />
          <span className="min-w-0">{error}</span>
        </p>
      )}
    </div>
  );
}

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  icon?: IconName;
  error?: string;
  /** Comes from the school records and cannot be changed here. */
  locked?: boolean;
}

export function AuthField({ label, value, onChange, icon, error, locked, type = 'text', className, ...props }: AuthFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const password = type === 'password';
  return (
    <Labelled id={id} label={label} error={error}>
      <span
        className={cx(
          'flex h-14 items-center gap-2.5 rounded-xl transition-colors',
          error ? 'border-2 border-[#B42318] bg-white px-4' : locked ? 'border border-[#C9D8CE] bg-[#F7FBF8] px-4' : 'border border-[#C9D8CE] bg-white px-4 focus-within:border-2 focus-within:border-[#16A34A] focus-within:px-[15px]'
        )}
      >
        {icon && <Icon name={icon} size={18} className={error ? 'text-[#B42318]' : 'text-[#8A9A90]'} />}
        <input
          id={id}
          value={value}
          type={password && shown ? 'text' : type}
          readOnly={locked}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange?.(event.target.value)}
          className={cx('h-full w-full min-w-0 flex-1 bg-transparent text-[16px] leading-6 outline-none placeholder:text-[#8A9A90]', locked ? 'text-[#33463A]' : 'text-[#13241A]', className)}
          {...props}
        />
        {password && (
          <button
            type="button"
            aria-label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            aria-pressed={shown}
            onClick={() => setShown((current) => !current)}
            className={cx('-m-2 flex shrink-0 cursor-pointer rounded-lg p-2 transition-colors hover:text-[#13241A]', FOCUS, shown ? 'text-[#15803D]' : 'text-[#8A9A90]')}
          >
            <Icon name="eye" size={18} />
          </button>
        )}
        {locked && <Icon name="lock" size={16} className="text-[#8A9A90]" />}
      </span>
    </Labelled>
  );
}

export function AuthCheckbox({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[22px] text-[#33463A]">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        className={cx(
          'mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#16A34A]',
          checked ? 'bg-[#16A34A]' : 'border border-[#C9D8CE] bg-white'
        )}
      >
        {checked && <Icon name="check" size={13} />}
      </span>
      <span>{children}</span>
    </label>
  );
}

/* ─── Password helpers ─── */

export function Strength({ password }: { password: string }) {
  const met = [/\d/, /[^\p{L}\p{N}\s]/u, /\p{L}/u].filter((rule) => rule.test(password)).length;
  const level = !password ? 0 : password.length < 8 ? 1 : met < 3 ? 2 : password.length >= 14 ? 4 : 3;
  const text = ['', 'Too weak. Add more characters.', 'Fair password. Add a number and a symbol.', 'Strong password', 'Very strong password'][level];
  return (
    <div className="flex flex-col gap-1.5" aria-live="polite">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={cx('h-1.5 flex-1 rounded-full transition-colors duration-200', step > level ? 'bg-[#E2EBE5]' : level === 1 ? 'bg-[#B42318]' : 'bg-[#16A34A]')} />
        ))}
      </div>
      <span className={cx('min-h-5 text-[13px] leading-5', level === 1 ? 'text-[#B42318]' : 'text-[#15803D]')}>{text}</span>
    </div>
  );
}

export function Requirements({ rules, inline }: { rules: { label: string; met: boolean }[]; inline?: boolean }) {
  return (
    <ul className={inline ? 'flex flex-wrap gap-x-[13px] gap-y-2' : 'flex flex-col gap-2'}>
      {rules.map(({ label, met }) => (
        <li key={label} className={cx('flex items-center gap-2 text-[13px] leading-5 transition-colors', met ? 'text-[#33463A]' : 'text-[#5E7165]')}>
          <span className={cx('flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-white transition-colors', met ? 'bg-[#16A34A]' : 'border border-[#C9D8CE] bg-white')}>
            {met && <Icon name="check" size={11} />}
          </span>
          {label}
          <span className="sr-only">{met ? ' (met)' : ' (not met yet)'}</span>
        </li>
      ))}
    </ul>
  );
}

/* ─── Timers ─── */

/** Seconds left, counted from the clock so a sleeping tab stays right. `restart` begins again. */
export function useCountdown(seconds: number) {
  const [end, setEnd] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const target = end ?? Date.now() + seconds * 1000;
    const tick = () => setLeft(Math.max(0, Math.round((target - Date.now()) / 1000)));
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [end, seconds]);
  const restart = () => {
    setLeft(seconds);
    setEnd(Date.now() + seconds * 1000);
  };
  return [left, restart] as const;
}

export const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** n•••••e@futo.edu.ng */
export function maskEmail(email: string) {
  const [name, domain] = email.trim().split('@');
  return domain ? `${name[0] ?? ''}•••••${name.at(-1) ?? ''}@${domain}` : 'the email on your account';
}
