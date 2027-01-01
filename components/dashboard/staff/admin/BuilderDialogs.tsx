'use client';

import React, { useState } from 'react';
import { Alert24Icon, Check12Icon, Eye24Icon, Info18GreenIcon, Info18Icon, Pen16Icon, Plus16Icon, Trash16Icon, Trash24Icon, Users20Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, DialogActions, DialogWindow } from '@/components/dashboard/staff/shared/StaffUI';
import { DialogNote, Field, Toggle } from '@/components/dashboard/staff/shared/StaffForm';
import StudentPreview, { type PreviewRow } from '@/components/dashboard/staff/admin/StudentPreview';
import type { Unit } from '@/data/staffAdmin';
import { describeChanges, nameOf, titleOf, type BuilderClearance, type BuilderStep, type Change } from '@/data/staffBuilder';

const BODY = 'text-[14px] leading-[21px] text-[#5E7165]';
const LEAD = 'text-[15px] leading-[22px] text-[#5E7165]';

const number = (value: number) => value.toLocaleString('en-NG');
const students = (value: number) => `${number(value)} ${value === 1 ? 'student' : 'students'}`;

const Badge = ({ red, children }: { red?: boolean; children: React.ReactNode }) => <span className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full ${red ? 'bg-[#FEE4E2]' : 'bg-[#F0FDF4]'}`}>{children}</span>;

interface ClearanceDialogProps {
  clearance: BuilderClearance;
  /** On a school's own data there are no versions, and changes go to the API. */
  live?: boolean;
  busy?: boolean;
  onClose: () => void;
}

export function UnpublishDialog({ clearance, onClose, onUnpublish, busy }: ClearanceDialogProps & { onUnpublish: () => void }) {
  return (
    <DialogWindow title={`Unpublish ${nameOf(clearance.published ?? clearance.draft)}?`} width={500} top={190} onClose={onClose} icon={<Badge><Eye24Icon /></Badge>}>
      <p className={BODY}>New students won’t see this clearance. Students who already started keep their progress and can still finish it. You can publish it again any time.</p>
      {clearance.completed > 0 && (
        <DialogNote icon={<Info18GreenIcon />}>
          {students(clearance.completed)} {clearance.completed === 1 ? 'has' : 'have'} completed this clearance. Their certificates stay valid.
        </DialogNote>
      )}
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={onUnpublish}>
          Unpublish
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}

/** Drafts can be deleted; anything students may have started can only be unpublished. */
export function DeleteClearanceDialog({ clearance, inProgress, onClose, onDelete, onUnpublish, live, busy }: ClearanceDialogProps & { inProgress: number; onDelete: () => void; onUnpublish: () => void }) {
  const [typed, setTyped] = useState('');
  const name = nameOf(clearance.draft);

  if (live ? clearance.sessions : clearance.published) {
    return (
      <DialogWindow title="This clearance can’t be deleted" width={500} top={190} onClose={onClose} icon={<Badge red><Alert24Icon /></Badge>}>
        <p className={BODY}>
          {live ? `Students have begun ${name}, and` : `${nameOf(clearance.published!)} has been published and`} {inProgress ? `${students(inProgress)} ${inProgress === 1 ? 'has' : 'have'}` : 'students may have'} progress in it.{' '}
          {clearance.live ? 'Unpublish it instead so students keep their records.' : 'It stays unpublished so students keep their records.'}
        </p>
        <DialogActions>
          <Button variant={clearance.live ? 'outline' : 'primary'} onClick={onClose}>
            Close
          </Button>
          {clearance.live && <Button disabled={busy} onClick={onUnpublish}>
              Unpublish instead
            </Button>
          }
        </DialogActions>
      </DialogWindow>
    );
  }

  const total = clearance.draft.steps.length;
  const matches = typed.trim().toLowerCase() === name.toLowerCase();
  return (
    <DialogWindow title={`Delete ${name}?`} width={500} top={190} onClose={onClose} icon={<Badge red><Trash24Icon /></Badge>}>
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          if (matches) onDelete();
        }}
      >
        <p className={BODY}>
          {clearance.published ? 'No student has started this clearance.' : 'This draft has never been published and no student has started it.'} {total ? `Deleting it removes its ${total} ${total === 1 ? 'step' : 'steps'} for good.` : 'Deleting it can’t be undone.'}
        </p>
        <Field data-autofocus autoComplete="off" label="Type the clearance name to confirm" value={typed} onChange={(event) => setTyped(event.target.value)} />
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!matches || busy}>
            Delete clearance
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

export function DuplicateClearanceDialog({ clearance, isTaken, onClose, onCreate, busy }: ClearanceDialogProps & { isTaken: (name: string) => boolean; onCreate: (name: string, withDetails: boolean) => void }) {
  const [name, setName] = useState(`${nameOf(clearance.draft)} (copy)`);
  const [withDetails, setWithDetails] = useState(true);
  const [tried, setTried] = useState(false);
  const trimmed = name.trim();
  const error = !trimmed ? 'Give the copy a name' : isTaken(trimmed) ? 'Another clearance already has this name' : undefined;

  return (
    <DialogWindow title="Duplicate clearance" top={190} showClose onClose={onClose}>
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (!error) onCreate(trimmed, withDetails);
        }}
      >
        <p className={BODY}>Make a copy to edit without touching the original. The copy starts as a draft.</p>
        <Field data-autofocus label="Name for the copy" value={name} error={tried ? error : undefined} onChange={(event) => setName(event.target.value)} />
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
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Create copy
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

const CHANGE_ICON: Record<Change['kind'], React.ReactNode> = { edited: <Pen16Icon />, added: <Plus16Icon />, removed: <Trash16Icon /> };

export function PublishDialog({ clearance, inProgress, onClose, onPublish, live: ownData, busy }: ClearanceDialogProps & { inProgress: number; onPublish: (notify: boolean) => void }) {
  const [notify, setNotify] = useState(true);
  const { version, live, published } = clearance;
  const changes = describeChanges(clearance);

  return (
    <DialogWindow eyebrow="REVIEW & PUBLISH" title={`Publish ${nameOf(clearance.draft)}?`} width={620} gap={20} top={111} onClose={onClose}>
      <p className={LEAD}>
        {ownData
          ? published
            ? live
              ? 'This updates what students see as soon as you publish.'
              : 'Students will see this clearance again.'
            : 'Students see this clearance once you publish it.'
          : published
          ? `${live ? 'This updates what students see.' : 'Students will see this clearance again.'} It becomes version ${version + 1}. Version ${version} stays in history.`
          : 'Students see this clearance once you publish it. It becomes version 1.'}
      </p>

      {changes.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-[#E2EBE5] bg-[#F7FBF8]">
          <h3 className="px-[18px] py-3 text-[13px] font-semibold leading-4 text-[#33463A]">{published ? 'What changed' : 'What you’re publishing'}</h3>
          <ul className="max-h-[320px] overflow-y-auto">
            {changes.map((change) => (
              <li key={change.id} className="flex items-center gap-3 border-t border-[#E2EBE5] px-[18px] py-3.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${change.kind === 'removed' ? 'bg-[#FEE4E2]' : 'bg-[#F0FDF4]'}`}>{CHANGE_ICON[change.kind]}</span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="break-words text-[14px] font-semibold leading-[17px] text-[#13241A]">{change.title}</span>
                  <span className="text-[13px] leading-4 text-[#5E7165]">{change.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {inProgress > 0 && (
        <>
          <div className="flex gap-3 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <Users20Icon className="shrink-0" />
            <div className="flex flex-col gap-1">
              <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">
                {students(inProgress)} {inProgress === 1 ? 'is' : 'are'} in progress
              </p>
              <p className="text-[13px] leading-[19px] text-[#33463A]">Steps they have already completed stay completed. Only their next steps change.</p>
            </div>
          </div>
          {!ownData && <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">Notify students with open steps</p>
              <p className="text-[13px] leading-4 text-[#5E7165]">They get a notification and an email about the update.</p>
            </div>
            <Toggle tall label="Notify students with open steps" checked={notify} onChange={setNotify} />
          </div>}
        </>
      )}

      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={() => onPublish(notify && inProgress > 0)}>
          {published ? 'Publish changes' : 'Publish clearance'}
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}

export function DeleteStepDialog({ clearance, step, onClose, onDelete, live }: ClearanceDialogProps & { step: BuilderStep; onDelete: () => void }) {
  const wasPublished = clearance.published?.steps.some((item) => item.id === step.id);
  return (
    <DialogWindow smallTitle title={`Delete “${titleOf(step)}”?`} gap={20} top={225} onClose={onClose} icon={<Badge red><Trash24Icon /></Badge>}>
      <p className={`${LEAD} -mt-3`}>
        This removes the step from {nameOf(clearance.draft)}.{wasPublished && ' Students who already completed it keep their progress, and their files stay in their vaults.'}
      </p>
      <DialogNote plain icon={<Info18Icon />}>
        {live && clearance.saved && !clearance.live ? 'It is removed when you save the draft.' : wasPublished ? 'Nothing changes for students until you publish.' : 'Students have not seen this step yet.'}
      </DialogNote>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Keep step
        </Button>
        <Button variant="danger" onClick={onDelete}>
          Delete step
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}

export function DiscardChangesDialog({ clearance, onClose, onDiscard, live }: ClearanceDialogProps & { onDiscard: () => void }) {
  return (
    <DialogWindow smallTitle title="Discard your changes?" gap={20} top={225} onClose={onClose}>
      <p className={LEAD}>
        {nameOf(clearance.published ?? clearance.draft)} goes back to {live ? 'how it was last saved' : `version ${clearance.version}`}. Your {live ? 'unsaved' : 'unpublished'} changes can’t be recovered.
      </p>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Keep editing
        </Button>
        <Button variant="danger" onClick={onDiscard}>
          Discard changes
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}

export function StudentPreviewDialog({ clearances, units, preview, onClose }: { preview?: PreviewRow[]; clearances: BuilderClearance[]; units: Unit[]; onClose: () => void }) {
  return (
    <DialogWindow title="What students see" width={1187} top={80} showClose onClose={onClose}>
      <div className="rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-4 sm:p-5">
        <StudentPreview clearances={clearances} units={units} preview={preview} />
      </div>
    </DialogWindow>
  );
}
