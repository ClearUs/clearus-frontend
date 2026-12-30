'use client';

import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDownIcon, Close16Icon, CloseIcon } from '@/components/dashboard/staff/shared/StaffIcons';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

/* ─── Buttons ─── */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  /** The process screens use a slightly shorter button than the rest. */
  size?: 'md' | 'sm';
}

const BUTTON: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#16A34A] text-white hover:bg-[#15803D]',
  outline: 'border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#F0FDF4]',
  ghost: 'text-[#15803D] hover:bg-[#F0FDF4]',
  danger: 'bg-[#B42318] text-white hover:bg-[#912018]',
};

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-[14px] font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        FOCUS,
        size === 'md' ? 'leading-5' : 'leading-[17px]',
        variant === 'outline' ? (size === 'md' ? 'h-[46px]' : 'h-[41px]') : size === 'md' ? 'h-11' : 'h-[39px]',
        BUTTON[variant],
        className
      )}
      {...props}
    />
  );
}

export function TextButton({ className, tone = 'green', type = 'button', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'green' | 'red' }) {
  return (
    <button
      type={type}
      className={cx(
        'cursor-pointer rounded-sm font-semibold underline-offset-4 hover:underline',
        FOCUS,
        tone === 'green' ? 'text-[#15803D]' : 'text-[#B42318]',
        className
      )}
      {...props}
    />
  );
}

/* ─── Chips ─── */

export type ChipTone = 'outline' | 'solid' | 'danger' | 'neutral';

const CHIP: Record<ChipTone, string> = {
  outline: 'h-[25px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  solid: 'h-[23px] bg-[#16A34A] text-white',
  danger: 'h-[23px] bg-[#FEE4E2] text-[#B42318]',
  neutral: 'h-[25px] border border-[#E2EBE5] bg-[#F7FBF8] text-[#5E7165]',
};

export function Chip({ tone = 'outline', className, children }: { tone?: ChipTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cx('inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold leading-[15px]', CHIP[tone], className)}>
      {children}
    </span>
  );
}

/* ─── Avatar: photo when there is one, initials otherwise ─── */

export function Avatar({ name, src, size }: { name: string; src?: string; size: number }) {
  const initials = name
    .replace(/^(Mrs?|Ms|Dr|Prof)\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCFCE7]"
    >
      {src ? (
        <Image src={src} alt="" width={size} height={size} unoptimized className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" style={{ fontSize: Math.max(12, Math.round(size / 3)) }} className="font-jakarta font-bold leading-none text-[#15803D]">
          {initials}
        </span>
      )}
    </span>
  );
}

/* ─── Surfaces ─── */

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cx('rounded-2xl border border-[#E2EBE5] bg-white', className)}>{children}</section>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cx('font-jakarta text-[17px] font-bold leading-[21px] text-[#13241A]', className)}>{children}</h2>;
}

/** Page body. Home, queue and process screens sit at 20px; the rest at 32px. */
export function PageBody({ inset = 'tight', className, children }: { inset?: 'tight' | 'wide'; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={cx('flex min-h-full flex-col', inset === 'tight' ? 'p-5' : 'p-5 lg:p-8', className)}
    >
      {children}
    </motion.div>
  );
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  /** The students, activity and settings screens use a heavier, taller eyebrow. */
  strongEyebrow?: boolean;
  /** Tall like the strong one, at the usual weight. */
  tallEyebrow?: boolean;
}

export function PageHeader({ eyebrow, title, subtitle, actions, strongEyebrow, tallEyebrow }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex w-full max-w-[640px] flex-col gap-2">
        <p className={cx('text-[12px] uppercase text-[#15803D]', strongEyebrow ? 'font-semibold' : 'font-medium', strongEyebrow || tallEyebrow ? 'leading-[15px] tracking-[0.96px]' : 'leading-3 tracking-[0.72px] max-sm:leading-4')}>
          {eyebrow}
        </p>
        <h1 className="font-jakarta text-[32px] font-extrabold leading-10 tracking-[-0.32px] text-[#13241A]">{title}</h1>
        <p className="text-[15px] leading-[22px] text-[#5E7165]">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-start gap-3 lg:shrink-0">{actions}</div>}
    </header>
  );
}

/* ─── Controls ─── */

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** Styled label with the browser's own select on top, so keyboard and touch work natively. */
export function Select<T extends string>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <span className="relative inline-flex h-[39px] shrink-0 items-center gap-2 rounded-xl border border-[#C9D8CE] bg-white px-3.5 transition-colors hover:border-[#8A9A90] focus-within:border-[#16A34A] focus-within:ring-2 focus-within:ring-[#16A34A]/20">
      <span className="whitespace-nowrap text-[14px] font-medium leading-[17px] text-[#33463A]">
        {options.find((option) => option.value === value)?.label}
      </span>
      <ChevronDownIcon />
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  tabs: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
  wide?: boolean;
}

export function Segmented<T extends string>({ label, value, tabs, onChange, wide }: SegmentedProps<T>) {
  const id = useId();
  return (
    <div className="relative max-w-full overflow-x-auto">
      <div role="group" aria-label={label} className="flex h-[45px] w-fit items-center gap-1 rounded-xl border border-[#E2EBE5] bg-white p-1">
        {tabs.map((tab) => {
          const active = tab.value === value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(tab.value)}
              className={cx('relative flex h-[35px] shrink-0 cursor-pointer items-center gap-2 rounded-lg', wide ? 'px-[18px]' : 'px-4', FOCUS, !active && 'hover:bg-[#F7FBF8]')}
            >
              {active && (
                <motion.span layoutId={`segment-${id}`} transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="absolute inset-0 rounded-lg bg-[#16A34A]" />
              )}
              <span className={cx('relative whitespace-nowrap text-[14px] font-semibold leading-[17px] transition-colors', active ? 'text-white' : 'text-[#33463A]')}>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={cx('relative text-[12px] font-medium leading-[15px] transition-colors', active ? 'text-[#DCFCE7]' : 'text-[#8A9A90]')}>{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Table ─── */

export interface Column {
  label: string;
  width: number;
}

const columnsStyle = (columns: Column[]) => ({ gridTemplateColumns: columns.map((column) => `${column.width}px`).join(' ') });

export function Table({ label, columns, children }: { label: string; columns: Column[]; children: React.ReactNode }) {
  return (
    <div className="relative overflow-x-auto">
      <div role="table" aria-label={label} className="min-w-fit">
        <div role="row" style={columnsStyle(columns)} className="grid h-[37px] items-center bg-[#F7FBF8] px-5">
          {columns.map((column, index) => (
            <span key={column.label || index} role="columnheader" className="text-[11px] font-semibold uppercase leading-[13px] tracking-[0.88px] text-[#8A9A90]">
              {column.label || <span className="sr-only">Actions</span>}
            </span>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}

export function TableRow({ columns, className, children }: { columns: Column[]; className?: string; children: React.ReactNode }) {
  return (
    <div role="row" style={columnsStyle(columns)} className={cx('grid items-center border-b border-[#E2EBE5] px-5 transition-colors hover:bg-[#FBFDFC]', className)}>
      {children}
    </div>
  );
}

export function Cell({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div role="cell" className={cx('flex min-w-0 items-center', className)}>
      {children}
    </div>
  );
}

export function StudentCell({ name, matric, src }: { name: string; matric: string; src?: string }) {
  return (
    <Cell className="gap-3">
      <Avatar name={name} src={src} size={36} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{name}</span>
        <span className="text-[12px] leading-[15px] text-[#5E7165]">{matric}</span>
      </span>
    </Cell>
  );
}

interface PagerProps {
  page: number;
  pageSize: number;
  total: number;
  noun: string;
  onPage: (page: number) => void;
}

export function Pager({ page, pageSize, total, noun, onPage }: PagerProps) {
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <div className="flex min-h-[74px] flex-wrap items-center justify-between gap-3 px-5 py-3.5">
      <p aria-live="polite" className="text-[13px] leading-4 text-[#5E7165]">
        Showing {from}–{to} of {total.toLocaleString('en-NG')} {noun}
      </p>
      {/* Both stay focusable at the ends so the controls match the design on page one. */}
      <div className="flex gap-2">
        <Button variant="outline" aria-disabled={page === 0} onClick={() => page > 0 && onPage(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" aria-disabled={to >= total} onClick={() => to < total && onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

/* ─── Dialog ─── */

interface DialogProps {
  /** Distance from the top of a 1080px-high screen, as designed; shorter screens scale it down. */
  top: number;
  open: boolean;
  onClose: () => void;
  title: string;
  /** Small label above the title; these dialogs also have a boxed close button. */
  eyebrow?: string;
  /** Long titles are set slightly smaller. */
  smallTitle?: boolean;
  width?: number;
  gap?: number;
  icon?: React.ReactNode;
  showClose?: boolean;
  children: React.ReactNode;
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]';

export function Dialog({ open, ...props }: DialogProps) {
  return <AnimatePresence>{open && <DialogWindow {...props} />}</AnimatePresence>;
}

/** The dialog itself, for callers that hold form state and mount it inside their own AnimatePresence. */
export function DialogWindow({ onClose, title, eyebrow, smallTitle, width = 520, gap = 18, top, icon, showClose, children }: Omit<DialogProps, 'open'>) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // Before paint, so a key pressed the moment the dialog appears is not lost.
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
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 pb-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#13241A]/45"
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        style={{ maxWidth: width, gap, marginTop: `min(${top}px, ${(top / 10.8).toFixed(1)}vh)` }}
        className={cx(
          'relative flex w-full flex-col rounded-[20px] bg-white p-6 outline-none transition-[margin-top,max-width] duration-200 motion-reduce:transition-none sm:p-8',
          eyebrow || smallTitle ? 'shadow-[0_24px_64px_-12px_rgba(19,36,26,0.25)]' : 'shadow-[0_24px_60px_-8px_rgba(20,83,45,0.25)]'
        )}
      >
        {icon}
        <div className={cx('flex justify-between gap-4', eyebrow ? 'items-start' : 'items-center')}>
          <div className="flex min-w-0 flex-col gap-1.5">
            {eyebrow && <p className="text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#15803D]">{eyebrow}</p>}
            <h2 id={titleId} className={cx('break-words font-jakarta font-extrabold text-[#13241A]', smallTitle ? 'text-[22px] leading-7 tracking-[-0.11px]' : 'text-[24px] leading-[30px] tracking-[-0.12px]')}>
              {title}
            </h2>
          </div>
          {(showClose || eyebrow) && (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={cx('shrink-0 cursor-pointer', FOCUS, eyebrow ? 'flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2EBE5] transition-colors hover:bg-[#F7FBF8]' : 'rounded-md')}
            >
              {eyebrow ? <Close16Icon /> : <CloseIcon />}
            </button>
          )}
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function DialogActions({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-start justify-end gap-3">{children}</div>;
}

/* ─── Toast ─── */

export interface ToastMessage {
  id: number;
  tone: 'success' | 'error';
  title: string;
  body: string;
}

export function Toast({ toast, onDone }: { toast: ToastMessage | null; onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => done.current(), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-end sm:inset-x-auto sm:right-6">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto flex items-center gap-3.5 rounded-[14px] border border-[#E2EBE5] bg-white py-4 pl-4 pr-5 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
          >
            <span
              aria-hidden="true"
              className={cx('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[15px] font-bold leading-[18px] text-white', toast.tone === 'success' ? 'bg-[#16A34A]' : 'bg-[#DC2626]')}
            >
              {toast.tone === 'success' ? '✓' : '!'}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{toast.title}</span>
              <span className="text-[13px] leading-4 text-[#5E7165]">{toast.body}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Stat card ─── */

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  highlight?: boolean;
  noteTone?: 'muted' | 'danger';
  info: React.ReactNode;
}

export function StatCard({ icon, label, value, note, highlight, noteTone = 'muted', info }: StatCardProps) {
  return (
    <div className="h-[145px] min-w-0 rounded-xl border border-[#E2EBE5] bg-white px-[7px]">
      <div className="flex h-[53px] items-center gap-[9px] pl-[11px]">
        {icon}
        <span className={cx('truncate text-[12px] font-medium leading-[14px]', highlight ? 'text-[#15803D]' : 'text-[#5E7165]')}>{label}</span>
      </div>
      <div className="flex h-[83px] items-start justify-between rounded-[7px] border-[0.5px] border-[#E2EBE5] bg-[#F7FBF8] p-3">
        <div className="flex min-w-0 flex-col gap-4">
          <span className="font-jakarta text-[20px] font-bold leading-5 text-[#13241A]">{value}</span>
          <span className={cx('whitespace-nowrap text-[14px] leading-[14px]', noteTone === 'danger' ? 'text-[#B42318]' : 'text-[#5E7165]')}>{note}</span>
        </div>
        {info}
      </div>
    </div>
  );
}
