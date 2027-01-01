'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion';
import {
  Alert14Icon,
  Alert22Icon,
  ArrowDown14Icon,
  ArrowLeft18Icon,
  ArrowUp14Icon,
  Check18Icon,
  CheckGreen16Icon,
  CheckGrey16Icon,
  Chevron14Icon,
  Chevron18Icon,
  ChevronRight20Icon,
  Clip16Icon,
  Clip20Icon,
  Close12Icon,
  Close14Icon,
  FileGreen20Icon,
  FileGrey16Icon,
  Info18GreenIcon,
  InfoGrey16Icon,
  Layers26Icon,
  Plus16Icon,
  Plus18Icon,
  Trash18Icon,
  Upload18Icon,
  Upload20Icon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Button, Card, Chip, PageBody } from '@/components/dashboard/staff/shared/StaffUI';
import { DialogNote, Field, SelectField, TextAreaField, Toggle } from '@/components/dashboard/staff/shared/StaffForm';
import { AddButton, Meta, StatusChip } from '@/components/dashboard/staff/admin/BuilderListContent';
import { DragHandle } from '@/components/dashboard/staff/admin/BuilderParts';
import type { Unit } from '@/data/staffAdmin';
import {
  FILE_EXTENSIONS,
  FILE_TYPES,
  MAX_SIZES,
  STEP_TYPES,
  dependsOn,
  hasDraftChanges,
  isUntouched,
  nameOf,
  newId,
  officerIn,
  titleOf,
  type BuilderClearance,
  type BuilderStep,
  type ClearanceContent,
  type Problems,
  type StepProblem,
} from '@/data/staffBuilder';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

/** "PDF, JPG or PNG · up to 5 MB" */
const filesLabel = ({ fileTypes, maxMb }: BuilderStep) =>
  `${fileTypes.length > 1 ? `${fileTypes.slice(0, -1).join(', ')} or ${fileTypes.at(-1)}` : fileTypes[0]} · up to ${maxMb} MB`;

/** How the editor behaves on a school's own data. */
export interface LiveEditor {
  busy: boolean;
  /** What was tried when problems were found. */
  tried?: 'save' | 'publish';
  /** Students have begun it, so only new steps can be added. */
  locked: boolean;
  changed: boolean;
  sizes: number[];
  prerequisites?: { id: string; name: string }[];
  /** Stores a sample file and returns what the step keeps of it. */
  uploadSample: (file: File, unitId: string) => Promise<{ sample: string; sampleId: string }>;
  explain: (error: unknown) => string;
}

interface BuilderEditorContentProps {
  live?: LiveEditor;
  clearance: BuilderClearance;
  clearances: BuilderClearance[];
  units: Unit[];
  /** Set once publishing was tried and something is missing. */
  problems: Problems | null;
  selectedStepId: string | null;
  onSelectStep: (id: string) => void;
  onChange: (change: (draft: ClearanceContent) => ClearanceContent) => void;
  onAddStep: () => void;
  onDeleteStep: (step: BuilderStep) => void;
  onAddOfficer: (unitId: string) => void;
  onBack: () => void;
  onDiscard: () => void;
  onSave: () => void;
  onPublish: () => void;
}

export default function BuilderEditorContent({
  clearance,
  clearances,
  units,
  problems,
  selectedStepId,
  onSelectStep,
  onChange,
  onAddStep,
  onDeleteStep,
  onAddOfficer,
  onBack,
  onDiscard,
  onSave,
  onPublish,
  live,
}: BuilderEditorContentProps) {
  const inspector = useRef<HTMLDivElement>(null);
  const { draft, published } = clearance;
  const unit = units.find((item) => item.id === draft.unitId);
  const officer = officerIn(unit, draft.officerId);
  const changed = live ? live.changed : hasDraftChanges(clearance);
  const saved = live ? clearance.saved : published;
  // Steps students already have stay as they are; one that was only just added can still change.
  const isFixed = (id: string) => Boolean(live?.locked && saved?.steps.some((step) => step.id === id));
  const selected = draft.steps.find((step) => step.id === selectedStepId) ?? draft.steps[0];
  const position = draft.steps.findIndex((step) => step === selected);

  const set = (values: Partial<ClearanceContent>) => onChange((current) => ({ ...current, ...values }));
  const setStep = (id: string, values: Partial<BuilderStep>) => onChange((current) => ({ ...current, steps: current.steps.map((step) => (step.id === id ? { ...step, ...values } : step)) }));

  const moveStep = (id: string, by: number) =>
    onChange((current) => {
      const from = current.steps.findIndex((step) => step.id === id);
      const to = from + by;
      if (from < 0 || to < 0 || to >= current.steps.length) return current;
      const steps = [...current.steps];
      [steps[from], steps[to]] = [steps[to], steps[from]];
      return { ...current, steps };
    });

  // On narrow screens the step's form sits below the list, so bring it into view.
  const select = (id: string) => {
    onSelectStep(id);
    if (window.matchMedia('(max-width: 1279px)').matches) requestAnimationFrame(() => inspector.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };

  const allowed = live?.prerequisites;
  const others = clearances.filter((other) => other.id !== clearance.id && !isUntouched(other) && !dependsOn(other.id, clearance.id, clearances) && (!live || (other.saved && (!allowed || allowed.some((item) => item.id === other.id)))));

  return (
    <PageBody className="gap-6">
      <button type="button" onClick={onBack} className={`flex w-fit cursor-pointer items-center gap-2 rounded-sm text-[14px] font-medium leading-[17px] text-[#5E7165] transition-colors hover:text-[#13241A] ${FOCUS}`}>
        <ArrowLeft18Icon /> All clearances
      </button>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 max-w-[640px] flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className={`min-w-0 break-words font-jakarta text-[32px] font-extrabold leading-10 tracking-[-0.32px] ${draft.name.trim() ? 'text-[#13241A]' : 'text-[#8A9A90]'}`}>{nameOf(draft)}</h1>
            <StatusChip clearance={clearance} />
          </div>
          <p className="text-[15px] leading-[22px] text-[#5E7165]">
            {unit?.name ?? 'No unit assigned yet'} · {officer ? (officer.jobTitle ?? officer.name) : 'No officer assigned yet'}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-3 lg:shrink-0">
          {(live ? saved : published) && (
            <Button variant="ghost" disabled={!changed || live?.busy} onClick={onDiscard}>
              Discard changes
            </Button>
          )}
          {/* On a school's own data, saving a published clearance is publishing it. */}
          {!(live && clearance.live) && (
            <Button variant="outline" disabled={live && (!changed || live.busy)} onClick={onSave}>
              Save draft
            </Button>
          )}
          <Button className="disabled:bg-[#E2EBE5] disabled:text-[#8A9A90] disabled:opacity-100" disabled={draft.steps.length === 0 || (clearance.live && !changed) || live?.busy} onClick={onPublish}>
            Review & publish
          </Button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {problems && problems.count > 0 && (
          <motion.div
            key="problems"
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex items-start gap-3 rounded-2xl bg-[#FEE4E2] px-5 py-3.5"
          >
            <Alert22Icon className="shrink-0" />
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 py-0.5">
              <span className="text-[15px] font-semibold leading-[18px] text-[#B42318]">
                {problems.count} {problems.count === 1 ? 'thing' : 'things'} to fix before you can {live?.tried ?? 'publish'}.
              </span>
              <span className="text-[14px] leading-[17px] text-[#33463A]">{problems.summary.join(' ')}</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {live?.locked && (
        <DialogNote plain icon={<Info18GreenIcon />}>
          Students have begun this clearance, so its settings and steps can’t be changed. You can still add a step, which is given to every student who has not handed it in.
        </DialogNote>
      )}

      <Card className="flex flex-col gap-[18px] p-6">
        <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Clearance settings</h2>
        <fieldset disabled={live?.locked} className="grid min-w-0 grid-cols-1 gap-4 disabled:opacity-60 sm:grid-cols-2 xl:grid-cols-4">
          <Field size="lg" errorIcon label="Clearance name" placeholder="e.g. Hostel Clearance" value={draft.name} error={problems?.name} onChange={(event) => set({ name: event.target.value })} />
          <SelectField
            size="lg"
            errorIcon
            label="Assigned unit"
            placeholder="Select a unit"
            value={unit?.id ?? ''}
            error={problems?.unit}
            options={units.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(unitId) => set({ unitId, officerId: undefined })}
          />
          <OfficerPicker anyone={Boolean(live)} unit={unit} officerId={officer?.id} error={problems?.officer} onChange={(officerId) => set({ officerId })} onAddOfficer={onAddOfficer} />
          <SelectField
            size="lg"
            label="Opens for students"
            value={others.some((other) => other.id === draft.opensAfter) ? (draft.opensAfter ?? 'now') : 'now'}
            options={[{ value: 'now', label: 'Opens immediately' }, ...others.map((other) => ({ value: other.id, label: `After ${nameOf(other.draft)}` }))]}
            onChange={(value) => set({ opensAfter: value === 'now' ? undefined : value, ...(live && { alsoAfter: [] }) })}
          />
        </fieldset>
      </Card>

      <div className="flex flex-col items-stretch gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]">
              Steps <Chip tone="neutral" className="font-sans">{draft.steps.length}</Chip>
            </h2>
            <p className="text-[14px] leading-[17px] text-[#5E7165]">Students complete steps in this order</p>
          </div>

          {draft.steps.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 rounded-2xl border border-dashed border-[#BBF7D0] bg-white px-5 py-12 text-center sm:px-12">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0FDF4]">
                <Layers26Icon />
              </span>
              <h3 className="font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]">No steps yet</h3>
              <p className="max-w-[440px] text-[15px] leading-[22px] text-[#5E7165]">Add the documents or sign-offs students must complete for this clearance. They will do them in the order you set.</p>
              <Button onClick={onAddStep}>+ Add first step</Button>
            </div>
          ) : (
            <>
              <Reorder.Group axis="y" values={draft.steps.map((step) => step.id)} onReorder={(ids) => onChange((current) => ({ ...current, steps: ids.flatMap((id) => current.steps.filter((step) => step.id === id)) }))} className="flex flex-col gap-4">
                {draft.steps.map((step, index) => (
                  <StepRow key={step.id} step={step} position={index + 1} selected={step === selected} attention={Boolean(problems?.steps[step.id])} onSelect={() => select(step.id)} onMove={(by) => moveStep(step.id, by)} fixed={Boolean(live?.locked)} />
                ))}
              </Reorder.Group>
              <AddButton onClick={onAddStep}>Add step</AddButton>
            </>
          )}
        </div>

        <div ref={inspector} className="scroll-mt-5 xl:w-[420px] xl:shrink-0">
          {selected ? (
            <StepInspector
              key={selected.id}
              step={selected}
              position={position + 1}
              total={draft.steps.length}
              fixed={isFixed(selected.id)}
              orderFixed={Boolean(live?.locked)}
              live={live}
              unitId={draft.unitId}
              original={saved?.steps.find((step) => step.id === selected.id)}
              unsaved={changed || !saved}
              problem={problems?.steps[selected.id]}
              onChange={(values) => setStep(selected.id, values)}
              onMove={(by) => moveStep(selected.id, by)}
              onDelete={() => onDeleteStep(selected)}
            />
          ) : (
            <HowStepsWork />
          )}
        </div>
      </div>
    </PageBody>
  );
}

/* ─── Reviewing officer ─── */

interface OfficerPickerProps {
  /** Every officer of the unit reviews, so there is nobody to choose. */
  anyone?: boolean;
  unit?: Unit;
  officerId?: string;
  error?: string;
  onChange: (officerId: string) => void;
  onAddOfficer: (unitId: string) => void;
}

function OfficerPicker({ anyone, unit, officerId, error, onChange, onAddOfficer }: OfficerPickerProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const chosen = officerIn(unit, officerId);
  const active = unit?.officers.filter((officer) => officer.status === 'active').length ?? 0;
  const shown = anyone && active > 1 ? `${active} officers` : chosen && (chosen.jobTitle ?? chosen.name);

  useEffect(() => {
    if (!open) return;
    (list.current?.querySelector<HTMLElement>('[aria-checked=true]') ?? list.current?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (event.key === 'ArrowDown' && unit) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === 'Tab') setOpen(false);
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const items = [...(list.current?.querySelectorAll<HTMLElement>('button') ?? [])];
      const next = items.indexOf(document.activeElement as HTMLElement) + (event.key === 'ArrowDown' ? 1 : -1);
      items[(next + items.length) % items.length]?.focus();
    }
  };

  return (
    <div ref={root} onKeyDown={onKeyDown} className="relative flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className="w-fit text-[13px] font-medium leading-4 text-[#33463A]">
        Reviewing officer
      </span>
      <button
        ref={trigger}
        type="button"
        id={`${id}-value`}
        disabled={!unit}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error ? `${id}-note` : undefined}
        onClick={() => setOpen(!open)}
        className={`flex h-11 w-full cursor-pointer items-center gap-2 rounded-xl border bg-white px-3.5 text-left text-[15px] leading-[18px] outline-none transition-[border-color,box-shadow] disabled:cursor-not-allowed ${
          error ? 'border-[#B42318]' : open ? 'border-[#16A34A] shadow-[0_0_0_3px_rgba(22,163,74,0.18)]' : 'border-[#C9D8CE] focus-visible:border-[#16A34A] focus-visible:shadow-[0_0_0_3px_rgba(22,163,74,0.18)]'
        }`}
      >
        <span className={`min-w-0 flex-1 truncate ${chosen ? 'text-[#13241A]' : 'text-[#8A9A90]'}`}>{shown ? shown : unit ? (anyone ? 'No officer yet' : 'Select an officer') : 'Select a unit first'}</span>
        <Chevron18Icon className="shrink-0" />
      </button>
      {error && (
        <p id={`${id}-note`} className="flex items-center gap-1.5 text-[12px] leading-[15px] text-[#B42318]">
          <Alert14Icon className="shrink-0" />
          {error}
        </p>
      )}
      <AnimatePresence>
        {open && unit && (
          <motion.div
            ref={list}
            role="menu"
            aria-label="Reviewing officer"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute left-0 top-[74px] z-20 flex w-full flex-col gap-0.5 rounded-2xl border border-[#E2EBE5] bg-white p-1.5 shadow-[0_16px_40px_-8px_rgba(19,36,26,0.18)] sm:w-[300px]"
          >
            <p className="px-3 py-2 text-[11px] font-semibold uppercase leading-[13px] text-[#8A9A90]">{unit.name}</p>
            {unit.officers.map((officer) => {
              const active = officer.id === officerId;
              if (anyone) {
                return (
                  <div key={officer.id} className="flex min-h-[54px] w-full items-center gap-3 rounded-xl px-3 py-2.5">
                    <Avatar name={officer.name} src={officer.avatar} size={34} />
                    <span className="flex min-w-0 flex-1 flex-col gap-px">
                      <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{officer.jobTitle ?? officer.name}</span>
                      <span className="truncate text-[13px] leading-4 text-[#5E7165]">{officer.status === 'invited' ? `${officer.name} · invited` : officer.name}</span>
                    </span>
                  </div>
                );
              }
              return (
                <button
                  key={officer.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onChange(officer.id);
                    close();
                  }}
                  className={`flex min-h-[54px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-colors hover:bg-[#F0FDF4] focus:bg-[#F0FDF4] ${active ? 'bg-[#F0FDF4]' : ''}`}
                >
                  <Avatar name={officer.name} size={34} />
                  <span className="flex min-w-0 flex-1 flex-col gap-px">
                    <span className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{officer.jobTitle ?? officer.name}</span>
                    {officer.jobTitle && <span className="truncate text-[13px] leading-4 text-[#5E7165]">{officer.name}</span>}
                  </span>
                  {active && <Check18Icon className="shrink-0" />}
                </button>
              );
            })}
            {unit.officers.length > 0 && <span aria-hidden="true" className="h-px bg-[#E2EBE5]" />}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                onAddOfficer(unit.id);
              }}
              className="flex h-[42px] w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-[14px] font-semibold leading-[17px] text-[#15803D] outline-none transition-colors hover:bg-[#F0FDF4] focus:bg-[#F0FDF4]"
            >
              <Plus18Icon className="shrink-0" />
              Add officer to this unit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Steps ─── */

interface StepRowProps {
  step: BuilderStep;
  position: number;
  selected: boolean;
  attention: boolean;
  /** The order cannot change any more. */
  fixed?: boolean;
  onSelect: () => void;
  onMove: (by: number) => void;
}

function StepRow({ step, position, selected, attention, fixed, onSelect, onMove }: StepRowProps) {
  const controls = useDragControls();
  const signOff = step.type === 'signoff';
  return (
    <Reorder.Item value={step.id} dragListener={false} dragControls={controls} whileDrag={{ zIndex: 10 }} className="relative">
      <div
        className={`relative flex items-center gap-3.5 rounded-2xl border bg-white p-[18px] transition-[border-color,box-shadow] ${
          attention ? 'border-[#B42318]' : selected ? 'border-[#16A34A] shadow-[0_0_0_4px_rgba(22,163,74,0.14)]' : 'border-[#E2EBE5] hover:border-[#BBF7D0]'
        }`}
      >
        {!fixed && <DragHandle label={`Move ${titleOf(step)}. Step ${position}`} onStart={(event) => controls.start(event)} onMove={onMove} />}
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-jakarta text-[15px] font-bold leading-[19px] transition-colors ${selected ? 'bg-[#16A34A] text-white' : 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'}`}>{position}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h3 className={`min-w-0 font-jakarta text-[17px] font-bold leading-[21px] ${step.title.trim() ? 'text-[#13241A]' : 'text-[#8A9A90]'}`}>
              {/* The whole card opens the step; the grip sits above this. */}
              <button type="button" aria-current={selected ? 'step' : undefined} onClick={onSelect} className="cursor-pointer break-words text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[#16A34A]">
                {titleOf(step)}
              </button>
            </h3>
            {attention ? <Chip tone="danger">Needs attention</Chip> : <Chip tone="neutral">{STEP_TYPES.find((type) => type.value === step.type)?.label}</Chip>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium leading-4 text-[#5E7165]">
            <Meta icon={<FileGrey16Icon />}>{signOff ? 'Officer signs off in person' : filesLabel(step)}</Meta>
            <Meta icon={<CheckGrey16Icon />}>{step.required ? 'Required' : 'Optional'}</Meta>
            {signOff ? <Meta icon={<InfoGrey16Icon />}>No student upload</Meta> : step.sample ? <Meta icon={<Clip16Icon />}>Sample attached</Meta> : <Meta icon={<InfoGrey16Icon />}>No sample file</Meta>}
          </div>
        </div>
        <ChevronRight20Icon className="shrink-0" />
      </div>
    </Reorder.Item>
  );
}

const TIPS = [
  { Icon: Upload20Icon, title: 'Document upload', body: 'Student uploads a file, such as a receipt or clearance slip.' },
  { Icon: FileGreen20Icon, title: 'Form to fill', body: 'Student downloads your form, fills it in and uploads it back.' },
  { Icon: Clip20Icon, title: 'Officer sign-off', body: 'The officer confirms the step. Nothing to upload.' },
];

function HowStepsWork() {
  return (
    <Card className="flex flex-col gap-4 p-6">
      <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">How steps work</h2>
      {TIPS.map(({ Icon, title, body }) => (
        <div key={title} className="flex gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4]">
            <Icon />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-[15px] font-semibold leading-[18px] text-[#13241A]">{title}</h3>
            <p className="text-[14px] leading-5 text-[#5E7165]">{body}</p>
          </div>
        </div>
      ))}
    </Card>
  );
}

/* ─── Step inspector ─── */

interface StepInspectorProps {
  step: BuilderStep;
  position: number;
  total: number;
  /** The published copy of this step; new steps have none and are drawn a little smaller. */
  original?: BuilderStep;
  /** Students already have this step. */
  fixed?: boolean;
  orderFixed?: boolean;
  live?: LiveEditor;
  unitId?: string;
  unsaved: boolean;
  problem?: StepProblem;
  onChange: (values: Partial<BuilderStep>) => void;
  onMove: (by: number) => void;
  onDelete: () => void;
}

const SMALL_LABEL = 'text-[13px] leading-4 text-[#33463A]';

function StepInspector({ step, position, total, original, fixed, orderFixed, live, unitId, unsaved, problem, onChange, onMove, onDelete }: StepInspectorProps) {
  const isNew = !original;
  const signOff = step.type === 'signoff';
  const small = isNew || signOff;
  const label = `${SMALL_LABEL} ${small ? 'font-semibold' : 'font-medium'}`;
  const stack = small ? 'gap-2' : 'gap-1.5';
  const payment = step.type === 'upload' && !isNew && /receipt|fee|dues|payment|levy/i.test(step.title.trim() || original.title);

  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} aria-label={titleOf(step)} className="flex flex-col gap-[18px] rounded-2xl border border-[#E2EBE5] bg-white p-5 sm:p-6">
      <div className="flex justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#15803D]">
            STEP {position} OF {total}
          </p>
          <h2 className="font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]">{isNew ? 'New step' : 'Edit step'}</h2>
        </div>
        <button type="button" aria-label="Delete step" disabled={fixed} onClick={onDelete} className={`flex disabled:invisible h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E2EBE5] transition-colors hover:border-[#FEE4E2] hover:bg-[#FEE4E2] ${FOCUS}`}>
          <Trash18Icon />
        </button>
      </div>

      <fieldset disabled={fixed} className="flex min-w-0 flex-col gap-[18px] disabled:opacity-60">
      <Field size="lg" errorIcon label="Step title" placeholder={isNew ? 'e.g. Upload library fines receipt' : 'Step title'} value={step.title} error={problem?.title} onChange={(event) => onChange({ title: event.target.value })} />

      <div className="flex flex-col gap-1.5">
        <span className={`${SMALL_LABEL} font-medium`}>Step type</span>
        <div role="radiogroup" aria-label="Step type" className={`flex items-start gap-1 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-1 ${small ? 'h-12' : 'h-[46px]'}`}>
          {STEP_TYPES.map((type) => {
            const active = type.value === step.type;
            return (
              <button
                key={type.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ type: type.value })}
                className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg text-[13px] leading-4 transition-colors max-sm:text-[12px] ${FOCUS} ${small ? 'px-0' : 'sm:px-2'} ${
                  active ? `border border-[#E2EBE5] bg-white font-semibold text-[#15803D] shadow-[0_2px_6px_rgba(20,83,45,0.08)] ${small ? 'h-[38px]' : 'h-9'}` : `font-medium text-[#5E7165] hover:text-[#13241A] ${small ? 'h-9' : 'h-[34px]'}`
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {step.type === 'form' && !live ? (

        <DialogNote plain icon={<Info18GreenIcon />}>
          {problem?.type ?? 'Setting up a form isn’t ready yet. Choose another step type to publish this step.'}
        </DialogNote>
      ) : (
        <>
          {payment && (
            <div className="flex gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3">
              <Info18GreenIcon className="shrink-0" />
              <p className="text-[13px] leading-[19px] text-[#33463A]">ClearUs does not take payments. Students pay outside ClearUs and upload their receipt here.</p>
            </div>
          )}
          {signOff && <DialogNote icon={<Info18GreenIcon />}>The student uploads nothing. The reviewing officer confirms this step and ClearUs records their name and time.</DialogNote>}

          <TextAreaField
            compact={small}
            errorIcon
            label="Instructions for students"
            placeholder={isNew ? 'Tell students what to upload and where to get it.' : 'Tell students what to upload and where to get it'}
            value={step.instructions}
            error={problem?.instructions}
            onChange={(event) => onChange({ instructions: event.target.value })}
          />

          {signOff && live ? null : signOff ? (
            <Checklist items={step.checklist} error={problem?.checklist} onChange={(checklist) => onChange({ checklist })} />
          ) : (
            <>
              <div className={`flex flex-col ${stack}`}>
                <span className={label}>Accepted files</span>
                <div className="flex flex-wrap items-center gap-2">
                  {FILE_TYPES.map((type) => {
                    const on = step.fileTypes.includes(type);
                    const only = on && step.fileTypes.length === 1;
                    const next = FILE_TYPES.filter((item) => (item === type ? !on : step.fileTypes.includes(item)));
                    return (
                      <button
                        key={type}
                        type="button"
                        disabled={only}
                        aria-label={on ? `Stop accepting ${type}` : `Accept ${type}`}
                        title={only ? 'At least one file type is needed' : undefined}
                        onClick={() => onChange({ fileTypes: next })}
                        className={`inline-flex items-center rounded-full border px-2.5 font-semibold transition-colors ${FOCUS} ${small ? 'h-[25px] gap-1 text-[12px] leading-[15px]' : 'h-[30px] gap-1.5 text-[13px] leading-4'} ${only ? 'cursor-default' : 'cursor-pointer'} ${
                          on ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] enabled:hover:bg-[#DCFCE7]' : 'border-dashed border-[#C9D8CE] bg-white text-[#5E7165] hover:border-[#16A34A] hover:text-[#15803D]'
                        }`}
                      >
                        {on ? type : `+ ${type}`}
                        {on && !only && (small ? <span aria-hidden="true">×</span> : <Close12Icon />)}
                      </button>
                    );
                  })}
                  <span className={`relative inline-flex items-center rounded-full border focus-within:border-[#16A34A] ${small ? 'h-[25px] border-[#E2EBE5] bg-[#F7FBF8] px-2.5 text-[12px] font-semibold leading-[15px] text-[#5E7165]' : 'h-[30px] gap-1.5 border-[#C9D8CE] px-3 text-[13px] font-medium leading-4 text-[#33463A]'}`}>
                    Max {step.maxMb} MB
                    {!small && <Chevron14Icon />}
                    <select aria-label="Largest file size" value={step.maxMb} onChange={(event) => onChange({ maxMb: Number(event.target.value) })} className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0">
                      {(live?.sizes ?? MAX_SIZES).map((size) => (
                        <option key={size} value={size}>
                          Max {size} MB
                        </option>
                      ))}
                    </select>
                  </span>
                </div>
              </div>

              <SampleFile small={small} sample={step.sample} problem={live && problem?.type} upload={live && ((file) => (unitId ? live.uploadSample(file, unitId) : Promise.reject(new Error('unit'))))} explain={(error) => (unitId ? (live?.explain(error) ?? '') : 'Choose the assigned unit first, then add the file.')} onChange={onChange} />
            </>
          )}

          {!live && <ToggleRow label="Required to finish this clearance" checked={step.required} onChange={(required) => onChange({ required })} />}
          {!live && !signOff && <ToggleRow label="Students can attach from their vault" checked={step.fromVault} onChange={(fromVault) => onChange({ fromVault })} />}

          {!small && (
            <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <p role="status" className={`text-[12px] leading-[15px] ${problem ? 'text-[#B42318]' : 'text-[#8A9A90]'}`}>{problem ? 'Not saved: fix the errors' : unsaved ? (live ? 'Not saved yet' : 'Saved to draft just now') : ''}</p>
              <div className="flex gap-2">
                <MoveButton icon={<ArrowUp14Icon />} disabled={position === 1 || Boolean(orderFixed)} onClick={() => onMove(-1)}>
                  Move up
                </MoveButton>
                <MoveButton icon={<ArrowDown14Icon />} disabled={position === total || Boolean(orderFixed)} onClick={() => onMove(1)}>
                  Move down
                </MoveButton>
              </div>
            </div>
          )}
        </>
      )}
      </fieldset>
    </motion.section>
  );
}

function MoveButton({ icon, disabled, onClick, children }: { icon: React.ReactNode; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={`flex h-[34px] items-center gap-1.5 rounded-lg border border-[#E2EBE5] px-3 text-[13px] font-medium leading-4 text-[#33463A] transition-colors ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-[#F7FBF8]'} ${FOCUS}`}
    >
      {icon}
      {children}
    </button>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[14px] font-medium leading-[17px] text-[#13241A]">{label}</span>
      <Toggle tall label={label} checked={checked} onChange={onChange} />
    </div>
  );
}

const SAMPLE_LIMIT_MB = 20;
const STORED_LIMIT_MB = 5;
const SAMPLE_EXTENSIONS = FILE_TYPES.flatMap((type) => FILE_EXTENSIONS[type]);

interface SampleFileProps {
  small: boolean;
  sample?: string;
  problem?: string;
  /** Stores the file. Without it only the name is kept, as on the sample school. */
  upload?: (file: File) => Promise<{ sample: string; sampleId: string }>;
  explain: (error: unknown) => string;
  onChange: (values: { sample?: string; sampleId?: string }) => void;
}

function SampleFile({ small, sample, problem, upload: store, explain, onChange }: SampleFileProps) {
  const limit = store ? STORED_LIMIT_MB : SAMPLE_LIMIT_MB;
  const [sending, setSending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [refused, setError] = useState('');
  const error = refused || (sample ? '' : problem);

  const take = async (file?: File) => {
    if (!file || sending) return;
    if (!SAMPLE_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension))) return setError('Use a PDF, JPG or PNG file.');
    if (file.size === 0) return setError('This file is empty. Choose another one.');
    if (file.size > limit * 1024 * 1024) return setError(`Use a file smaller than ${limit} MB.`);
    setError('');
    if (!store) return onChange({ sample: file.name });
    setSending(true);
    try {
      onChange(await store(file));
    } catch (reason) {
      setError(explain(reason));
    } finally {
      setSending(false);
    }
  };

  const box = `flex w-full items-center rounded-xl border px-3.5 ${small ? 'h-12 gap-2.5 text-[13px] leading-4' : 'h-[50px] gap-3 text-[14px] leading-[17px]'}`;
  const upload = small ? <Upload18Icon className="shrink-0" /> : <Upload20Icon className="shrink-0" />;

  return (
    <div className="flex flex-col gap-1.5">
      {!small && <span className={`${SMALL_LABEL} font-medium`}>Sample file (optional)</span>}
      <input
        ref={input}
        type="file"
        accept={SAMPLE_EXTENSIONS.join(',')}
        aria-label="Sample file"
        tabIndex={-1}
        className="hidden"
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {sample ? (
        <div className={`${box} border-[#BBF7D0] bg-[#F0FDF4]`}>
          <FileGreen20Icon className="shrink-0" />
          <span className="min-w-0 flex-1 truncate text-[#13241A]">{sample}</span>
          <button type="button" aria-label={`Remove ${sample}`} onClick={() => onChange(store ? { sample: undefined, sampleId: undefined } : { sample: undefined })} className={`shrink-0 cursor-pointer rounded-md p-1.5 ${FOCUS}`}>
            <Close14Icon />
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-describedby={error ? 'sample-error' : undefined}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            take(event.dataTransfer.files[0]);
          }}
          className={`${box} cursor-pointer border-dashed text-left text-[#5E7165] transition-colors hover:border-[#16A34A] ${FOCUS} ${over ? 'border-[#16A34A] bg-[#DCFCE7]' : `border-[#BBF7D0] ${small ? 'bg-[#F0FDF4]' : 'bg-[#F7FBF8]'}`}`}
        >
          {upload}
          {sending ? 'Uploading your file…' : 'Drop a sample file here or browse'}
        </button>
      )}
      {error && (
        <p id="sample-error" role="alert" className="text-[12px] leading-[15px] text-[#B42318]">
          {error}
        </p>
      )}
    </div>
  );
}

function Checklist({ items, error, onChange }: { items: BuilderStep['checklist']; error?: string; onChange: (items: BuilderStep['checklist']) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const add = () => {
    onChange([...items, { id: newId('check'), text: '' }]);
    requestAnimationFrame(() => [...(list.current?.querySelectorAll('input') ?? [])].at(-1)?.focus());
  };
  return (
    <div className="flex flex-col gap-2">
      <span className={`${SMALL_LABEL} font-semibold`}>What the officer confirms</span>
      {items.length > 0 && (
        <ul ref={list} className="flex flex-col gap-2">
          {items.map((item, index) => (
            <li key={item.id} className="flex h-10 items-center gap-2.5 rounded-xl border border-[#E2EBE5] px-3.5 transition-colors focus-within:border-[#16A34A]">
              <CheckGreen16Icon className="shrink-0" />
              <input
                value={item.text}
                aria-label={`Item ${index + 1}`}
                placeholder="e.g. Hostel key returned"
                onChange={(event) => onChange(items.map((other) => (other.id === item.id ? { ...other, text: event.target.value } : other)))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && item.text.trim()) add();
                }}
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] leading-4 text-[#13241A] outline-none placeholder:text-[#8A9A90]"
              />
              <button type="button" aria-label={`Remove ${item.text.trim() || `item ${index + 1}`}`} onClick={() => onChange(items.filter((other) => other.id !== item.id))} className={`shrink-0 cursor-pointer rounded-md ${FOCUS}`}>
                <Close14Icon />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-[12px] leading-[15px] text-[#B42318]">{error}</p>}
      <button type="button" onClick={add} className={`flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-[13px] font-semibold leading-4 text-[#15803D] underline-offset-4 hover:underline ${FOCUS}`}>
        <Plus16Icon />
        Add checklist item
      </button>
    </div>
  );
}
