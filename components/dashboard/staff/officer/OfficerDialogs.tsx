'use client';

import React, { useId, useState } from 'react';
import { Check12Icon, Logout24Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Dialog, DialogActions } from '@/components/dashboard/staff/shared/StaffUI';
import { RETURN_REASONS, type ClearanceProcess, type StudentRecord } from '@/data/staffOfficer';

const BODY = 'text-[14px] leading-[21px] text-[#5E7165]';
const LABEL = 'text-[13px] font-semibold leading-4 text-[#33463A]';
const FIELD = 'w-full rounded-xl border border-[#C9D8CE] bg-white text-[14px] text-[#13241A] outline-none transition-colors focus:border-[#16A34A]';

const givenName = (student: StudentRecord) => student.name.split(' ')[0];

/* ─── Return with reason ─── */

interface ReturnDialogProps {
  open: boolean;
  student: StudentRecord;
  onClose: () => void;
  onReturn: (message: string) => void;
  /** Being saved: the dialog waits. */
  busy?: boolean;
  reasons?: typeof RETURN_REASONS;
}

export function ReturnDialog({ open, onClose, ...props }: ReturnDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="Return to student" top={140} gap={20}>
      <ReturnForm onClose={onClose} {...props} />
    </Dialog>
  );
}

function ReturnForm({ student, onClose, onReturn, busy, reasons = RETURN_REASONS }: Omit<ReturnDialogProps, 'open'>) {
  const [message, setMessage] = useState(reasons[0].message);
  const id = useId();
  const chosen = reasons.find((reason) => reason.message === message);

  return (
    <>
      <p className={BODY}>{givenName(student)} will be notified by email and can upload a corrected document. They keep their other approved steps.</p>
      <div className="flex flex-col gap-2">
        <span className={LABEL}>Common reasons</span>
        <div className="flex flex-wrap items-center gap-2">
          {reasons.map((reason) => {
            const active = chosen === reason;
            return (
              <button
                key={reason.label}
                type="button"
                aria-pressed={active}
                onClick={() => setMessage(reason.message)}
                className={`cursor-pointer rounded-full px-2.5 text-[12px] font-semibold leading-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${
                  active ? 'h-[23px] bg-[#16A34A] text-white' : 'h-[25px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                }`}
              >
                {reason.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className={LABEL}>
          Message to student
        </label>
        <textarea data-autofocus id={id} value={message} onChange={(event) => setMessage(event.target.value)} className={`${FIELD} h-24 resize-none p-3.5 leading-[21px]`} />
        <p className="text-[12px] leading-[15px] text-[#5E7165]">The student will see this message exactly as written.</p>
      </div>
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy || !message.trim()} onClick={() => onReturn(message.trim())}>
          Return to student
        </Button>
      </DialogActions>
    </>
  );
}

/* ─── Send reminder ─── */

interface ReminderDialogProps {
  open: boolean;
  student: StudentRecord;
  openSteps: number;
  clearanceNames: string[];
  onClose: () => void;
  onSend: () => void;
  /** The email as the API will send it. */
  preview?: { title: string; body: string };
  busy?: boolean;
}

export function ReminderDialog({ open, student, openSteps, clearanceNames, onClose, onSend, preview, busy }: ReminderDialogProps) {
  const steps = `${openSteps} open clearance ${openSteps === 1 ? 'step' : 'steps'}`;
  const short = clearanceNames.map((name) => name.replace(/ Clearance$/, ''));
  const names = short.length > 1 ? `${short.slice(0, -1).join(', ')} and ${short[short.length - 1]} clearances are` : `${short[0]} clearance is`;
  return (
    <Dialog open={open} onClose={onClose} title="Send a reminder" top={180}>
      <p className={BODY}>
        {givenName(student)} will get an email listing the steps still open in their clearances. They can only be reminded once every 24 hours.
      </p>
      <div className="flex flex-col gap-2 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-4">
        <p className="text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#8A9A90]">EMAIL PREVIEW</p>
        <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">{preview?.title ?? `You still have ${steps}`}</p>
        <p className="text-[13px] leading-[19px] text-[#33463A]">
          {preview?.body ?? `Hello ${givenName(student)}, your ${names} waiting on you. Sign in to ClearUs to continue.`}
        </p>
      </div>
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={onSend}>Send reminder</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ─── Duplicate clearance ─── */

interface DuplicateDialogProps {
  process: ClearanceProcess | null;
  onClose: () => void;
  onCreate: (name: string, withDetails: boolean) => void;
}

export function DuplicateDialog({ process, onClose, onCreate }: DuplicateDialogProps) {
  return (
    <Dialog open={process !== null} onClose={onClose} title="Duplicate clearance" top={220} showClose>
      {process && <DuplicateForm process={process} onClose={onClose} onCreate={onCreate} />}
    </Dialog>
  );
}

function DuplicateForm({ process, onClose, onCreate }: DuplicateDialogProps & { process: ClearanceProcess }) {
  const [name, setName] = useState(`${process.name} (copy)`);
  const [withDetails, setWithDetails] = useState(true);
  const id = useId();
  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) onCreate(name.trim(), withDetails);
      }}
    >
      <p className={BODY}>Make your own copy of this clearance. The original stays locked and unchanged.</p>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className={LABEL}>
          Name for the copy
        </label>
        <input data-autofocus id={id} value={name} onChange={(event) => setName(event.target.value)} className={`${FIELD} h-[45px] px-3.5 leading-[17px]`} />
      </div>
      <label className="flex w-fit cursor-pointer items-center gap-2.5 text-[14px] leading-[17px] text-[#13241A]">
        <input type="checkbox" checked={withDetails} onChange={() => setWithDetails(!withDetails)} className="peer sr-only" />
        <span
          aria-hidden="true"
          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-lg text-white transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#16A34A] peer-focus-visible:ring-offset-2 ${withDetails ? 'bg-[#16A34A]' : 'border border-[#C9D8CE] bg-white'}`}
        >
          {withDetails && <Check12Icon />}
        </span>
        Copy steps, instructions and sample files
      </label>
      <p className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-3 text-[13px] leading-4 text-[#5E7165]">
        The copy is saved as a draft in your unit. The Registry Admin reviews and publishes it before students see it.
      </p>
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!name.trim()}>
          Create copy
        </Button>
      </DialogActions>
    </form>
  );
}

/* ─── Log out ─── */

export function LogOutDialog({ open, busy, onClose, onConfirm }: { open: boolean; busy: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Log out of ClearUs?"
      width={440}
      top={260}
      icon={
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F0FDF4]">
          <Logout24Icon />
        </span>
      }
    >
      <p className={BODY}>You’ll need your password and an email code to sign in again.</p>
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Stay signed in
        </Button>
        <Button disabled={busy} onClick={onConfirm}>
          Log out
        </Button>
      </DialogActions>
    </Dialog>
  );
}
