'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Avatar } from '@/components/dashboard/staff/shared/StaffUI';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import type { User } from '@/types';

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';
const GLOW = 'shadow-[inset_0_0_4px_rgba(255,255,255,0.25)]';

/* ─── Photo ─── */

/** The student's own picture, or their initials. Only the sample student has the sample photo. */
export function StudentPhoto({ user, size }: { user: User; size: number }) {
  if (user.photo === undefined) return <Image src="/images/profile.png" width={size} height={size} alt={user.name} style={{ width: size, height: size }} className="rounded-full border border-[#E2EBE5] object-cover" />;
  return (
    <span role="img" aria-label={user.name} className="flex shrink-0 rounded-full">
      <Avatar name={user.name} src={user.photo ?? undefined} size={size} />
    </span>
  );
}

/* ─── Buttons ─── */

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  /** lg is the page and pop-up size, md the inner card size, sm the size used inside step rows. */
  size?: 'lg' | 'md' | 'sm';
}

const VARIANT = {
  primary: `bg-[#16A34A] text-white ${GLOW} hover:bg-[#15803D] disabled:bg-[#E2EBE5] disabled:text-[#8A9A90]`,
  outline: 'border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#F0FDF4]',
  ghost: 'text-[#33463A] hover:bg-[#F7FBF8]',
  danger: 'bg-[#B42318] text-white hover:bg-[#912018]',
};

export function ActionButton({ variant = 'primary', size = 'lg', className, type = 'button', ...props }: ActionButtonProps) {
  // A height given by the page replaces the one that comes with the size.
  const height = /(^|\s)h-/.test(className ?? '') ? '' : size === 'sm' ? 'h-9' : size === 'md' ? 'h-[42px]' : variant === 'outline' ? 'h-[46px]' : 'h-11';
  const padding = /(^|\s)px-/.test(className ?? '') ? '' : size === 'sm' ? 'px-4' : size === 'md' ? 'px-[18px]' : 'px-5';
  return (
    <button
      type={type}
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[14px] font-semibold leading-5 transition-colors duration-150 disabled:cursor-not-allowed',
        FOCUS,
        height,
        padding,
        VARIANT[variant],
        className
      )}
      {...props}
    />
  );
}

export function LinkButton({ className, type = 'button', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cx('cursor-pointer whitespace-nowrap rounded-sm text-[14px] font-medium leading-[22px] text-[#15803D] underline-offset-4 hover:underline', FOCUS, className)}
      {...props}
    />
  );
}

/* ─── Status ─── */

export type MarkKind = 'done' | 'number' | 'review' | 'returned' | 'locked' | 'file' | 'fileDone';

export function StatusMark({ kind, number, size = 40 }: { kind: MarkKind; number?: number; size?: 36 | 40 }) {
  const base = 'flex shrink-0 items-center justify-center';
  const style = { width: size, height: size };
  switch (kind) {
    case 'done':
      return <span style={style} className={cx(base, 'rounded-full bg-[#16A34A] text-white')}><Icon name="check" /></span>;
    case 'review':
      return <span style={style} className={cx(base, 'rounded-full border-2 border-[#16A34A] bg-[#F0FDF4] text-[#15803D]')}><Icon name="clock" /></span>;
    case 'returned':
      return <span style={style} className={cx(base, 'rounded-full bg-[#FEE4E2] text-[#B42318]')}><Icon name="alert" /></span>;
    case 'locked':
      return <span style={style} className={cx(base, 'rounded-full border border-[#C9D8CE] bg-[#F7FBF8] text-[#8A9A90]')}><Icon name="lock" size={18} /></span>;
    case 'file':
      return <span style={style} className={cx(base, 'rounded-[10px] border border-[#C9D8CE] bg-white text-[#8A9A90]')}><Icon name="file" /></span>;
    case 'fileDone':
      return <span style={style} className={cx(base, 'rounded-[10px] bg-[#F0FDF4] text-[#15803D]')}><Icon name="file" /></span>;
    default:
      return (
        <span style={style} className={cx(base, 'rounded-full border-2 border-[#16A34A] bg-[#F0FDF4] font-jakarta text-[16px] font-bold leading-6 text-[#15803D]')}>
          {number}
        </span>
      );
  }
}

export type BadgeTone = 'soft' | 'solid' | 'danger' | 'muted' | 'outline';

const BADGE: Record<BadgeTone, string> = {
  soft: 'h-6 bg-[#DCFCE7] text-[#15803D]',
  solid: 'h-6 bg-[#16A34A] text-white',
  danger: 'h-6 bg-[#FEE4E2] text-[#B42318]',
  muted: 'h-6 bg-[#F7FBF8] text-[#5E7165]',
  outline: 'h-[26px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
};

export function StatusBadge({ tone, className, children }: { tone: BadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cx('inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold leading-4', BADGE[tone], className)}>
      {children}
    </span>
  );
}

/* ─── Page ─── */

/** Scrolling page body: 20px inset on the pale green page colour. */
export function StudentPage({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <main className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-[#F7FBF8]">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className={cx('flex flex-col p-5 pb-10 max-sm:px-4', className)}
      >
        {children}
      </motion.div>
    </main>
  );
}

/** Main column with the side cards; they stack below 1280px. */
export function TwoColumns({ rail, railWidth = 355, railGap = 14, children }: { rail: React.ReactNode; railWidth?: number; railGap?: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-5 max-xl:flex-col">
      <div className={cx('min-w-0 flex-1 max-xl:w-full 2xl:max-w-none', railWidth !== 340 && railWidth !== 344 && 'xl:max-w-[748px]')}>{children}</div>
      <aside style={{ '--rail': `${railWidth}px`, gap: railGap } as React.CSSProperties} className="flex w-(--rail) shrink-0 flex-col max-xl:w-full">
        {rail}
      </aside>
    </div>
  );
}

export function PageHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
      <div className="flex flex-col gap-1">
        <h1 className="font-jakarta text-[24px] font-bold leading-8 text-[#13241A]">{title}</h1>
        <p className="text-[14px] leading-[22px] text-[#5E7165]">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}

export function Panel({ className, children, tone = 'white' }: { className?: string; children: React.ReactNode; tone?: 'white' | 'green' }) {
  return (
    <section className={cx('rounded-2xl border p-5', tone === 'white' ? 'border-[#E2EBE5] bg-white' : 'border-[#BBF7D0] bg-[#F0FDF4]', className)}>
      {children}
    </section>
  );
}

export function PanelTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cx('font-jakarta text-[16px] font-bold leading-6 text-[#13241A]', className)}>{children}</h2>;
}

export function Breadcrumb({ items }: { items: { label: string; onClick?: () => void; plain?: boolean }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-4">
      {items.map((item, index) => (
        <React.Fragment key={item.label}>
          {index > 0 && <span aria-hidden="true" className="text-[#8A9A90]">/</span>}
          {item.onClick ? (
            <button type="button" onClick={item.onClick} className={cx('cursor-pointer rounded-sm underline-offset-4 hover:underline', item.plain ? 'text-[#5E7165]' : 'text-[#15803D]', index === 0 && 'font-medium', FOCUS)}>
              {item.label}
            </button>
          ) : (
            <span aria-current="page" className="text-[#5E7165]">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function Notice({ tone, lead, children }: { tone: 'plain' | 'green' | 'red'; lead: string; children: React.ReactNode }) {
  const tones = {
    plain: 'border-[#E2EBE5] bg-[#F7FBF8] text-[#5E7165]',
    green: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]',
    red: 'border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]',
  };
  return (
    <p className={cx('rounded-xl border px-4 py-3.5 text-[13px] leading-4', tones[tone])}>
      <span className="mr-1.5 font-semibold">{lead}</span>
      {children}
    </p>
  );
}

interface FilterChipsProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string; count: number }[];
  onChange: (value: T) => void;
}

export function FilterChips<T extends string>({ label, value, options, onChange }: FilterChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto max-sm:-mx-4 max-sm:px-4 max-sm:[scrollbar-width:none]">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-[14px] font-medium leading-[22px] transition-colors',
              FOCUS,
              active ? cx('bg-[#16A34A] text-white', GLOW) : 'border border-[#E2EBE5] bg-white text-[#33463A] hover:border-[#C9D8CE]'
            )}
          >
            {option.label}
            <span className={cx('text-[12px] font-semibold leading-4', active ? 'text-white' : 'text-[#5E7165]')}>{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}

export function EmptyPanel({ title, body, action }: { title: string; body: string; action?: { label: string; onClick: () => void } }) {
  return (
    <section className="flex min-h-[196px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#E0EBE5] bg-white px-6 py-12 text-center">
      <h2 className="font-jakarta text-[20px] font-bold leading-[25px] text-[#0F1714]">{title}</h2>
      <p className="text-[14px] leading-[17px] text-[#5C6B63]">{body}</p>
      {action && (
        <button type="button" onClick={action.onClick} className={cx('h-9 cursor-pointer rounded-[10px] border border-[#B42318] bg-white px-4 text-[13px] font-semibold leading-4 text-[#B42318] transition-colors hover:bg-[#FEF3F2]', FOCUS)}>
          {action.label}
        </button>
      )}
    </section>
  );
}

export function SearchBox({ label, value, onChange, className }: { label: string; value: string; onChange: (value: string) => void; className?: string }) {
  return (
    <label className={cx('flex h-[46px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 text-[#5E7165] transition-colors focus-within:border-[#16A34A]', className)}>
      <Icon name="search" size={18} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 bg-transparent text-[14px] leading-[22px] text-[#13241A] caret-[#15803D] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
}

/** The long-dash outline of the drop areas; browsers draw their own dashes much shorter. */
export function DashedEdge({ color, width = 1, radius = 12, dash = '6 4' }: { color: string; width?: number; radius?: number; dash?: string }) {
  const inset = width / 2;
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <rect x={inset} y={inset} rx={radius - inset} style={{ width: `calc(100% - ${width}px)`, height: `calc(100% - ${width}px)` }} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />
    </svg>
  );
}

/* ─── Pop-ups ─── */

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]';

interface OverlayProps {
  label: string;
  width: number;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}

/** The dark backdrop and white window, with the keyboard kept inside. */
function Overlay({ label, width, onClose, className, children }: OverlayProps) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    (panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (!panel.current.contains(current)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (current === first || current === panel.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        className="fixed inset-0 bg-[#13241A]/50"
      />
      <div className="relative flex min-h-full items-center justify-center p-4" onClick={(event) => event.target === event.currentTarget && onClose()}>
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.98, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ maxWidth: width }}
          className={cx('relative w-full rounded-[20px] bg-white text-left shadow-[0_24px_56px_rgba(8,31,18,0.22)] outline-none', className)}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function Presence({ show, children }: { show: boolean; children: React.ReactNode }) {
  return <AnimatePresence>{show && children}</AnimatePresence>;
}

interface FormDialogProps {
  icon: IconName;
  title: string;
  subtitle: string;
  width?: number;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
  bodyClassName?: string;
}

/** Pop-up with an icon, title and subtitle on top and its buttons along the bottom. */
export function FormDialog({ icon, title, subtitle, width = 520, onClose, footer, children, bodyClassName }: FormDialogProps) {
  return (
    <Overlay label={title} width={width} onClose={onClose}>
      <header className="flex gap-3.5 px-6 py-[22px] max-sm:px-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#15803D]">
          <Icon name={icon} size={22} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="break-words font-jakarta text-[20px] font-bold leading-7 text-[#13241A]">{title}</h2>
          <p className="text-[14px] leading-[22px] text-[#5E7165]">{subtitle}</p>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className={cx('flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#F7FBF8] text-[#5E7165] transition-colors hover:bg-[#E2EBE5]', FOCUS)}>
          <Icon name="x" size={18} />
        </button>
      </header>
      <div className={cx('flex flex-col gap-4 px-6 pb-6 max-sm:px-5', bodyClassName)}>{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-3 border-t border-[#E2EBE5] px-6 py-4 max-sm:px-5">{footer}</footer>}
    </Overlay>
  );
}

interface ConfirmDialogProps {
  mark: React.ReactNode;
  title: string;
  message: string;
  width?: number;
  onClose: () => void;
  children?: React.ReactNode;
  actions: React.ReactNode;
}

/** Centred pop-up with a round picture, a short message and up to two buttons. */
export function ConfirmDialog({ mark, title, message, width = 440, onClose, children, actions }: ConfirmDialogProps) {
  return (
    <Overlay label={title} width={width} onClose={onClose} className="flex flex-col items-center gap-4 p-8 text-center! max-sm:p-6">
      {mark}
      <h2 className="font-jakarta text-[24px] font-bold leading-8 text-[#13241A]">{title}</h2>
      <p className="max-w-[364px] text-[14px] leading-[22px] text-[#5E7165]">{message}</p>
      {children}
      <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
    </Overlay>
  );
}

export function RoundMark({ icon, tone = 'green', size = 32.4 }: { icon: IconName; tone?: 'green' | 'red'; size?: number }) {
  return (
    <span className={cx('flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full', tone === 'green' ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#FEE4E2] text-[#B42318]')}>
      <Icon name={icon} size={size} className="[&_*]:[vector-effect:non-scaling-stroke]" />
    </span>
  );
}

/** The scalloped green success badge from the design. */
export function SuccessMark({ size = 72 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 72 72" fill="none" className="shrink-0">
      <path d="M6.69731 23.8168C6.17202 21.4497 6.25267 18.9883 6.9318 16.6606C7.61093 14.333 8.86653 12.2146 10.5822 10.5019C12.2979 8.78913 14.418 7.53746 16.7462 6.86295C19.0743 6.18843 21.5349 6.1129 23.9 6.64335C25.2018 4.60666 26.9951 2.93056 29.1146 1.76955C31.2342 0.60855 33.6118 0 36.0283 0C38.4448 0 40.8224 0.60855 42.9419 1.76955C45.0615 2.93056 46.8548 4.60666 48.1566 6.64335C50.5252 6.11059 52.9901 6.18578 55.3219 6.86194C57.6538 7.53809 59.7768 8.79324 61.4935 10.5106C63.2102 12.228 64.4649 14.3519 65.1408 16.6846C65.8167 19.0174 65.8918 21.4832 65.3593 23.8528C67.3952 25.1551 69.0706 26.9491 70.2311 29.0695C71.3917 31.1899 72 33.5685 72 35.9859C72 38.4033 71.3917 40.7819 70.2311 42.9023C69.0706 45.0227 67.3952 46.8167 65.3593 48.1189C65.8895 50.4849 65.814 52.9466 65.1398 55.2756C64.4655 57.6046 63.2143 59.7257 61.5023 61.442C59.7902 63.1584 57.6726 64.4145 55.3459 65.0938C53.0192 65.7732 50.5587 65.8539 48.1925 65.3284C46.8925 67.3729 45.0978 69.0562 42.9746 70.2224C40.8514 71.3886 38.4684 72 36.0463 72C33.6241 72 31.2411 71.3886 29.118 70.2224C26.9948 69.0562 25.2001 67.3729 23.9 65.3284C21.5349 65.8589 19.0743 65.7833 16.7462 65.1088C14.418 64.4343 12.2979 63.1827 10.5822 61.4699C8.86653 59.7571 7.61093 57.6388 6.9318 55.3111C6.25267 52.9835 6.17202 50.5221 6.69731 48.1549C4.64578 46.8561 2.95595 45.0593 1.78499 42.9317C0.614036 40.804 0 38.4147 0 35.9859C0 33.5571 0.614036 31.1677 1.78499 29.0401C2.95595 26.9125 4.64578 25.1157 6.69731 23.8168Z" fill="#16A34A" />
      <path d="M49.0983 26.5586L33.4337 42.0584L26.3135 35.013" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Form fields ─── */

const CONTROL = 'w-full rounded-xl border bg-white text-[14px] font-medium leading-[22px] text-[#13241A] outline-none transition-colors placeholder:text-[#8A9A90] focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]';

export function FieldLabel({ label, htmlFor, children, error, hint }: { label: string; htmlFor: string; children: React.ReactNode; error?: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px] leading-5 text-[#5E7165]">{label}</label>
      {children}
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-[13px] leading-5 text-[#B42318]">
          <Icon name="alert" size={14} className="mt-[3px]" />
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] leading-5 text-[#5E7165]">{hint}</p>
      )}
    </div>
  );
}

interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  icon?: IconName;
  autoFocusField?: boolean;
}

export function TextField({ label, value, onChange, error, hint, icon, autoFocusField, className, ...props }: TextFieldProps) {
  const id = useId();
  return (
    <FieldLabel label={label} htmlFor={id} error={error} hint={hint}>
      <span className="relative block">
        <input
          id={id}
          value={value}
          aria-invalid={!!error}
          data-autofocus={autoFocusField || undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cx(CONTROL, 'px-3.5', icon && 'pr-10', error ? 'h-[50px] border-2 border-[#B42318]! ring-0!' : 'h-12 border-[#C9D8CE]', className)}
          {...props}
        />
        {icon && <Icon name={icon} size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A9A90]" />}
      </span>
    </FieldLabel>
  );
}

export function PasswordField({ label, value, onChange, error, ...props }: Omit<TextFieldProps, 'icon' | 'type'>) {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <FieldLabel label={label} htmlFor={id} error={error}>
      <span className="relative block">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          value={value}
          aria-invalid={!!error}
          onChange={(event) => onChange(event.target.value)}
          className={cx(CONTROL, 'px-3.5 pr-11', error ? 'h-[50px] border-2 border-[#B42318]! ring-0!' : 'h-12 border-[#C9D8CE]')}
          {...props}
        />
        <button
          type="button"
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          onClick={() => setShown((current) => !current)}
          className={cx('absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg transition-colors hover:text-[#13241A]', FOCUS, shown ? 'text-[#15803D]' : 'text-[#8A9A90]')}
        >
          <Icon name="eye" size={16} />
        </button>
      </span>
    </FieldLabel>
  );
}

export function TextArea({ label, value, onChange, height = 100, placeholder, ...props }: { label: string; value: string; onChange: (value: string) => void; height?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'>) {
  const id = useId();
  return (
    <FieldLabel label={label} htmlFor={id}>
      <textarea
        id={id}
        value={value}
        placeholder={placeholder}
        style={{ height }}
        onChange={(event) => onChange(event.target.value)}
        className={cx(CONTROL, 'block resize-none border-[#C9D8CE] px-3.5 py-3')}
        {...props}
      />
    </FieldLabel>
  );
}

export function SelectField({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: string[]; placeholder?: string }) {
  const id = useId();
  return (
    <FieldLabel label={label} htmlFor={id}>
      <span className="relative block">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cx(CONTROL, 'h-12 cursor-pointer appearance-none border-[#C9D8CE] px-3.5 pr-10', !value && 'text-[#8A9A90]! font-normal!')}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((option) => (
            <option key={option} value={option} className="text-[#13241A]">{option}</option>
          ))}
        </select>
        <Icon name="chevron" size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A9A90]" />
      </span>
    </FieldLabel>
  );
}

/* ─── Toasts ─── */

export interface StudentToast {
  id: number;
  tone: 'success' | 'info' | 'error' | 'warning';
  title: string;
  body: string;
  action?: { label: string; onClick: () => void };
}

const TOAST_ICON: Record<Exclude<StudentToast['tone'], 'success'>, { icon: IconName; className: string }> = {
  info: { icon: 'info', className: 'bg-[#DCFCE7] text-[#15803D]' },
  error: { icon: 'alert', className: 'bg-[#FEE4E2] text-[#B42318]' },
  warning: { icon: 'clock', className: 'bg-[#FEE4E2] text-[#B42318]' },
};

export function StudentToastView({ toast, onDone }: { toast: StudentToast | null; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  // A message with something to press stays longer.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => done.current(), toast.action ? 10000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-end sm:left-auto sm:right-6">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto flex w-full items-center gap-3 rounded-[14px] border border-[#E2EBE5] bg-white p-4 shadow-[0_12px_32px_rgba(8,31,18,0.16)] sm:w-[440px]"
          >
            {toast.tone === 'success' ? (
              <SuccessMark size={36} />
            ) : (
              <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', TOAST_ICON[toast.tone].className)}>
                <Icon name={TOAST_ICON[toast.tone].icon} size={18} />
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{toast.title}</span>
              <span className="break-words text-[13px] leading-5 text-[#5E7165]">{toast.body}</span>
            </span>
            {toast.action && (
              <LinkButton
                onClick={() => {
                  toast.action?.onClick();
                  onDone();
                }}
              >
                {toast.action.label}
              </LinkButton>
            )}
            <button type="button" aria-label="Dismiss" onClick={onDone} className={cx('shrink-0 cursor-pointer rounded-md text-[#8A9A90] transition-colors hover:text-[#13241A]', FOCUS)}>
              <Icon name="x" size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
