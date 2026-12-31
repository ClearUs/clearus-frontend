'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion';
import {
  Check13Icon,
  CheckGrey16Icon,
  Copy16Icon,
  Edit16Icon,
  Eye16Icon,
  FileGrey16Icon,
  Info22Icon,
  LayersGrey16Icon,
  LockGrey16Icon,
  More20Icon,
  Plus18Icon,
  Trash16Icon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, CardTitle, Chip, PageBody, PageHeader } from '@/components/dashboard/staff/shared/StaffUI';
import { DragHandle } from '@/components/dashboard/staff/admin/BuilderParts';
import StudentPreview, { PREVIEW_WIDTH, type PreviewRow } from '@/components/dashboard/staff/admin/StudentPreview';
import type { Unit } from '@/data/staffAdmin';
import { SESSION_LABEL } from '@/data/staffOfficer';
import { hasDraftChanges, isUntouched, lockedBehind, nameOf, officerIn, statusOf, type BuilderClearance } from '@/data/staffBuilder';

export type ClearanceAction = 'edit' | 'duplicate' | 'unpublish' | 'delete';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

const count = (value: number, one: string) => `${value} ${one}${value === 1 ? '' : 's'}`;

export function StatusChip({ clearance }: { clearance: BuilderClearance }) {
  const status = statusOf(clearance);
  if (status === 'changes') return <Chip tone="solid">Draft changes</Chip>;
  if (status === 'published') return <Chip>Published</Chip>;
  return <Chip tone="neutral">{status === 'new' ? 'New · not published' : 'Unpublished'}</Chip>;
}

interface BuilderListContentProps {
  clearances: BuilderClearance[];
  units: Unit[];
  studentsInProgress: number;
  /** On a school's own data: when something was last published, and its own preview. */
  live?: { lastPublished: string; officers: number; preview?: PreviewRow[] };
  onAction: (action: ClearanceAction, clearance: BuilderClearance) => void;
  onNew: () => void;
  onPreview: () => void;
  onReview: (clearance: BuilderClearance) => void;
  onReorder: (order: BuilderClearance[]) => void;
  /** Called once a move is finished, with the clearance that moved. */
  onReordered: (clearance: BuilderClearance, order?: BuilderClearance[]) => void;
}

export default function BuilderListContent({ clearances, units, studentsInProgress, live, onAction, onNew, onPreview, onReview, onReorder, onReordered }: BuilderListContentProps) {
  const listed = clearances.filter((clearance) => !isUntouched(clearance));
  const changed = listed.filter(hasDraftChanges);
  const steps = listed.flatMap((clearance) => clearance.draft.steps);
  const officers = new Set(listed.map(({ draft }) => officerIn(units.find((unit) => unit.id === draft.unitId), draft.officerId)?.id).filter(Boolean));
  const latest = listed.reduce<BuilderClearance | undefined>((newest, clearance) => (clearance.publishedAt > (newest?.publishedAt ?? 0) ? clearance : newest), undefined);

  const summary = [
    ['Clearances', String(listed.length)],
    ['Steps in total', String(steps.length)],
    ['Reviewing officers', String(live?.officers ?? officers.size)],
    ['Students in progress', studentsInProgress.toLocaleString('en-NG')],
    ['Last published', live ? live.lastPublished || 'Not yet' : latest ? `${latest.publishedOn} · v${latest.version}` : 'Not yet'],
  ];

  const checks = [
    { label: 'Every clearance has a reviewing officer', done: listed.every(({ draft }) => officerIn(units.find((unit) => unit.id === draft.unitId), draft.officerId)) },
    { label: 'Every step has instructions for students', done: steps.every((step) => step.instructions.trim()) },
    {
      label: 'Sample files attached where needed',
      done: listed.every(({ draft }) => {
        const documents = draft.steps.filter((step) => step.type !== 'signoff');
        return documents.length === 0 || documents.some((step) => step.sample);
      }),
    },
    ...changed.map(({ draft }) => ({ label: `Review ${nameOf(draft)} changes`, done: false })),
  ];

  const move = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= listed.length) return;
    const next = [...listed];
    [next[index], next[target]] = [next[target], next[index]];
    onReorder(next);
    onReordered(listed[index], next);
  };

  return (
    <PageBody className="gap-6">
      <PageHeader
        eyebrow={live ? 'Clearance process' : `Clearance process · ${SESSION_LABEL}`}
        title="Clearance Process Builder"
        subtitle="Set up the clearances your students complete before graduation. Order them, assign units and officers, then publish."
        actions={
          <>
            <Button variant="outline" onClick={onPreview}>
              Preview as student
            </Button>
            <Button onClick={onNew}>+ New clearance</Button>
          </>
        }
      />

      {changed.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <Info22Icon className="shrink-0" />
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[15px] font-semibold leading-[18px] text-[#13241A]">
                {changed.length === 1 ? `${nameOf(changed[0].draft)} has unpublished changes.` : `${changed.length} clearances have unpublished changes.`}
              </span>
              <span className="text-[14px] leading-[17px] text-[#5E7165]">
                {changed.length > 1 ? 'Students still see the published versions.' : changed[0].live ? `Students still see the published version${live ? '' : ` (v${changed[0].version})`}.` : 'New students can’t see this clearance right now.'}
              </span>
            </p>
          </div>
          <Button variant="outline" className="border-[#BBF7D0]! bg-[#F0FDF4]! hover:bg-[#DCFCE7]!" onClick={() => onReview(changed[0])}>
            Review changes
          </Button>
        </div>
      )}

      <div className="flex flex-col items-stretch gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]">
              Clearances <Chip tone="neutral" className="font-sans">{listed.length}</Chip>
            </h2>
            <p className="text-[14px] leading-[17px] text-[#5E7165]">Students complete them in this order</p>
          </div>
          <Reorder.Group axis="y" values={listed} onReorder={onReorder} className="flex flex-col gap-4">
            {listed.map((clearance, index) => (
              <ClearanceRow
                key={clearance.id}
                clearance={clearance}
                position={index + 1}
                unit={units.find((unit) => unit.id === clearance.draft.unitId)}
                opensAfter={lockedBehind(clearance.draft, clearances)}
                onAction={(action) => onAction(action, clearance)}
                onMove={(by) => move(index, by)}
                onDropped={() => onReordered(clearance)}
              />
            ))}
          </Reorder.Group>
          <AddButton onClick={onNew}>Add clearance</AddButton>
        </div>

        <div className="flex flex-col gap-4 xl:w-[348px] xl:shrink-0">
          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>Process summary</CardTitle>
            <dl className="flex flex-col gap-3.5 text-[14px] leading-[17px]">
              {summary.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-[#5E7165]">{label}</dt>
                  <dd className="text-right font-semibold text-[#13241A]">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>Before you publish</CardTitle>
            <ul className="flex flex-col gap-3.5">
              {checks.map(({ label, done }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full transition-colors ${done ? 'bg-[#16A34A]' : 'border border-[#C9D8CE] bg-white'}`}>{done && <Check13Icon />}</span>
                  <span className={`py-px text-[14px] leading-5 ${done ? 'text-[#33463A]' : 'text-[#13241A]'}`}>
                    {label}
                    <span className="sr-only">{done ? ' (done)' : ' (to do)'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>What students see</CardTitle>
            <PreviewThumbnail clearances={clearances} units={units} preview={live && (live.preview ?? [])} onOpen={onPreview} />
          </Card>
        </div>
      </div>
    </PageBody>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#BBF7D0] bg-white text-[15px] font-semibold leading-[18px] text-[#15803D] transition-colors hover:border-[#16A34A] hover:bg-[#F0FDF4] ${FOCUS}`}>
      <Plus18Icon />
      {children}
    </button>
  );
}

/** The real student page, scaled to fit the card. */
function PreviewThumbnail({ clearances, units, preview, onOpen }: { clearances: BuilderClearance[]; units: Unit[]; preview?: PreviewRow[]; onOpen: () => void }) {
  const frame = useRef<HTMLButtonElement>(null);
  const [width, setWidth] = useState(306);
  useEffect(() => {
    if (!frame.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      ref={frame}
      type="button"
      aria-label="Preview as student"
      onClick={onOpen}
      className={`relative block aspect-[308/190] w-full cursor-pointer overflow-hidden rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] text-left transition-colors hover:border-[#16A34A] ${FOCUS}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 block origin-top-left p-5" style={{ width: PREVIEW_WIDTH + 40, transform: `scale(${width / (PREVIEW_WIDTH + 20)})` }}>
        <StudentPreview thumbnail clearances={clearances} units={units} preview={preview} />
      </span>
    </button>
  );
}

interface ClearanceRowProps {
  clearance: BuilderClearance;
  position: number;
  unit?: Unit;
  opensAfter?: BuilderClearance;
  onAction: (action: ClearanceAction) => void;
  onMove: (by: number) => void;
  onDropped: () => void;
}

function ClearanceRow({ clearance, position, unit, opensAfter, onAction, onMove, onDropped }: ClearanceRowProps) {
  const controls = useDragControls();
  const start = useRef(position);
  const { draft } = clearance;
  const name = nameOf(draft);
  const officer = officerIn(unit, draft.officerId);
  const documents = draft.steps.filter((step) => step.type !== 'signoff').length;

  return (
    <Reorder.Item
      value={clearance}
      dragListener={false}
      dragControls={controls}
      onDragEnd={() => {
        if (start.current !== position) onDropped();
      }}
      whileDrag={{ boxShadow: '0 16px 40px -8px rgba(19,36,26,0.18)', zIndex: 10 }}
      style={{ borderRadius: 16 }}
      className="relative"
    >
      <div className={`flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-5 transition-colors sm:flex-nowrap ${hasDraftChanges(clearance) ? 'border-[#16A34A]' : 'border-[#E2EBE5]'}`}>
        <DragHandle
          label={`Move ${name}. Position ${position}`}
          onStart={(event) => {
            start.current = position;
            controls.start(event);
          }}
          onMove={onMove}
        />
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] font-jakarta text-[16px] font-bold leading-5 text-[#15803D]">{position}</span>
        <div className="flex min-w-0 flex-1 basis-40 flex-col gap-2 sm:basis-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h3 className="break-words font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">{name}</h3>
            <StatusChip clearance={clearance} />
          </div>
          <p className="text-[14px] leading-[17px] text-[#5E7165]">
            {unit?.name ?? 'No unit assigned yet'} · {officer ? (officer.jobTitle ?? officer.name) : 'No officer assigned yet'}
          </p>
          <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] font-medium leading-4 text-[#5E7165] sm:flex-nowrap">
            <Meta icon={<LayersGrey16Icon />}>{count(draft.steps.length, 'step')}</Meta>
            <Meta icon={<FileGrey16Icon />}>{count(documents, 'document')}</Meta>
            {opensAfter ? <Meta truncate icon={<LockGrey16Icon />}>Unlocks after {nameOf(opensAfter.draft)}</Meta> : <Meta icon={<CheckGrey16Icon />}>Opens immediately</Meta>}
          </div>
        </div>
        <div className="flex items-center gap-4 max-sm:w-full">
          <Button variant="outline" className="max-sm:flex-1" aria-label={`Edit ${name}`} onClick={() => onAction('edit')}>
            Edit clearance
          </Button>
          <ClearanceMenu name={name} canUnpublish={clearance.live} onAction={onAction} />
        </div>
      </div>
    </Reorder.Item>
  );
}

export function Meta({ icon, truncate, children }: { icon: React.ReactNode; truncate?: boolean; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 sm:whitespace-nowrap ${truncate ? 'min-w-0' : 'sm:shrink-0'}`}>
      <span className="shrink-0">{icon}</span>
      <span className={truncate ? 'truncate' : undefined}>{children}</span>
    </span>
  );
}

const MENU = [
  { action: 'edit', label: 'Edit clearance', Icon: Edit16Icon },
  { action: 'duplicate', label: 'Duplicate', Icon: Copy16Icon },
  { action: 'unpublish', label: 'Unpublish', Icon: Eye16Icon },
  { action: 'delete', label: 'Delete', Icon: Trash16Icon },
] as const;

function ClearanceMenu({ name, canUnpublish, onAction }: { name: string; canUnpublish: boolean; onAction: (action: ClearanceAction) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    menu.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    if (event.key === 'Tab') setOpen(false);
    if (event.key === 'Escape') {
      setOpen(false);
      trigger.current?.focus();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const items = [...(menu.current?.querySelectorAll<HTMLElement>('button') ?? [])];
      const next = items.indexOf(document.activeElement as HTMLElement) + (event.key === 'ArrowDown' ? 1 : -1);
      items[(next + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={root} onKeyDown={onKeyDown} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        aria-label={`More options for ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#C9D8CE] bg-white transition-colors hover:bg-[#F7FBF8] ${FOCUS}`}
      >
        <More20Icon />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            role="menu"
            aria-label={`Options for ${name}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute right-0 top-[52px] z-20 flex w-[220px] flex-col gap-0.5 rounded-xl border border-[#E2EBE5] bg-white p-1.5 shadow-[0_12px_32px_-6px_rgba(20,83,45,0.2)]"
          >
            {MENU.filter((item) => item.action !== 'unpublish' || canUnpublish).map(({ action, label, Icon }) => (
              <button
                key={action}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  trigger.current?.focus();
                  onAction(action);
                }}
                className={`flex h-[37px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-[14px] font-medium leading-[17px] outline-none transition-colors hover:bg-[#F0FDF4] focus:bg-[#F0FDF4] ${action === 'delete' ? 'text-[#B42318]' : 'text-[#13241A]'}`}
              >
                <Icon className="shrink-0" />
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
