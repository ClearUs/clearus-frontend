'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Alert18Icon,
  InfoIcon,
  Layers16Icon,
  Search16Icon,
  StatStudentsIcon,
  StatUnitsIcon,
  StatWaitingIcon,
  Users22Icon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar, Button, Card, Cell, Chip, PageBody, PageHeader, StatCard, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { CheckMark } from '@/components/dashboard/staff/shared/StaffForm';
import { PERMISSIONS, ROLE_LABEL, type Unit, type UnitOfficer } from '@/data/staffAdmin';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

const COLUMNS = [
  { label: 'Unit', width: 200 },
  { label: 'Clearance', width: 160 },
  { label: 'Officers', width: 190 },
  { label: 'Status', width: 105 },
];

type Filter = 'all' | 'active' | 'needs';

/** Invited officers count on the sample school; a school's own API says whether anyone can review. */
const needsOfficer = (unit: Unit) => unit.needsOfficer ?? unit.officers.length === 0;

const matches = (unit: Unit, filter: Filter) => filter === 'all' || (filter === 'needs') === needsOfficer(unit);

export type OfficerAction = 'permissions' | 'lead' | 'remove';

interface UnitsContentProps {
  schoolCode: string;
  units: Unit[];
  selectedId: string | null;
  onSelect: (unitId: string) => void;
  onNewUnit: () => void;
  onAddOfficer: () => void;
  onEditPermissions: (unit: Unit) => void;
  onRename: (unit: Unit) => void;
  onRemove: (unit: Unit) => void;
  onOfficerAction: (action: OfficerAction, unit: Unit, officer: UnitOfficer) => void;
}

export default function UnitsContent({ schoolCode, units, selectedId, onSelect, onNewUnit, onAddOfficer, ...detail }: UnitsContentProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const term = query.trim().toLowerCase();
  const rows = units.filter((unit) => matches(unit, filter) && (!term || unit.name.toLowerCase().includes(term) || unit.officers.some((officer) => officer.name.toLowerCase().includes(term))));
  // Until one is chosen, the largest unit is open.
  const selected = units.find((unit) => unit.id === selectedId) ?? [...units].sort((a, b) => b.officers.length - a.officers.length)[0];

  const officers = units.flatMap((unit) => unit.officers);
  const empty = units.filter((unit) => matches(unit, 'needs')).length;
  const invited = officers.filter((officer) => officer.status === 'invited').length;
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'needs', label: 'Needs officer' },
  ];

  return (
    <PageBody className="gap-8">
      <PageHeader
        tallEyebrow
        eyebrow={`${schoolCode} · Offices and staff`}
        title="Units & Officers"
        subtitle="Units are the offices that clear students. Officers are the staff who review each step."
        actions={
          <>
            <Button variant="outline" onClick={onNewUnit}>
              + New unit
            </Button>
            <Button onClick={onAddOfficer}>+ Add officer</Button>
          </>
        }
      />

      <div className="grid max-w-[837px] grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          icon={<StatUnitsIcon />}
          info={<InfoIcon />}
          label="Units"
          value={String(units.length)}
          note={empty ? `${empty} ${empty === 1 ? 'needs' : 'need'} an officer` : 'all have an officer'}
          noteTone={empty ? 'danger' : 'muted'}
        />
        <StatCard icon={<StatStudentsIcon />} info={<InfoIcon />} label="Officers" value={String(officers.length)} note="across all units" />
        <StatCard icon={<StatWaitingIcon />} info={<InfoIcon />} label="Pending invites" value={String(invited)} note={invited === 1 ? 'has not set a password yet' : 'have not set a password yet'} />
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE5] px-4 py-3">
            <label className="flex h-[39px] w-60 max-w-full items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5 transition-colors focus-within:border-[#C9D8CE]">
              <Search16Icon className="shrink-0" />
              <span className="sr-only">Search units</span>
              <input
                type="search"
                value={query}
                placeholder="Search units"
                onChange={(event) => setQuery(event.target.value)}
                className="w-full min-w-0 bg-transparent text-[14px] leading-[17px] text-[#13241A] caret-[#15803D] outline-none placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
              />
            </label>
            <div role="group" aria-label="Filter units" className="flex items-start gap-2">
              {filters.map((item) => {
                const active = item.value === filter;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(item.value)}
                    className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold leading-4 transition-colors ${FOCUS} ${
                      active ? 'h-8 bg-[#16A34A] text-white' : 'h-[34px] border border-[#E2EBE5] bg-white text-[#33463A] hover:bg-[#F7FBF8]'
                    }`}
                  >
                    {item.label}
                    <span className={`text-[12px] font-medium leading-[15px] ${active ? 'text-[#DCFCE7]' : 'text-[#8A9A90]'}`}>{units.filter((unit) => matches(unit, item.value)).length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Table label="Units" columns={COLUMNS}>
            {rows.map((unit) => {
              const active = unit.id === selected?.id;
              const used = unit.clearances.filter((clearance) => !clearance.planned);
              return (
                <TableRow key={unit.id} columns={COLUMNS} className={`relative py-4 ${active ? 'bg-[#F0FDF4] hover:bg-[#F0FDF4]' : ''}`}>
                  <Cell className="pr-3">
                    {active && <motion.span layoutId="unit-bar" aria-hidden="true" transition={{ duration: 0.18 }} className="absolute inset-y-0 left-0 w-[3px] bg-[#16A34A]" />}
                    {/* The name is the button; its hit area covers the whole row. */}
                    <button
                      type="button"
                      aria-current={active ? 'true' : undefined}
                      onClick={() => onSelect(unit.id)}
                      className="cursor-pointer text-left text-[14px] font-semibold leading-[17px] text-[#13241A] outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[#16A34A]"
                    >
                      {unit.name}
                    </button>
                  </Cell>
                  <Cell className="pr-3">
                    <span className={`text-[14px] leading-[17px] ${used.length ? 'text-[#33463A]' : 'text-[#8A9A90]'}`}>{used.map((clearance) => clearance.name).join(', ') || 'Not used yet'}</span>
                  </Cell>
                  <Cell className="gap-2 pr-3">
                    <UnitPeople officers={unit.officers} />
                  </Cell>
                  <Cell>{!needsOfficer(unit) ? <Chip>Active</Chip> : <Chip tone="danger">Needs officer</Chip>}</Cell>
                </TableRow>
              );
            })}
            {rows.length === 0 && <p className="border-b border-[#E2EBE5] px-5 py-12 text-center text-[14px] leading-[17px] text-[#5E7165]">No unit matches your search.</p>}
          </Table>
          <p aria-live="polite" className="px-5 py-3.5 text-[13px] leading-4 text-[#5E7165]">
            Showing {rows.length} of {units.length} units
          </p>
        </Card>

        {selected && <UnitDetail key={selected.id} unit={selected} onAddOfficer={onAddOfficer} {...detail} />}
      </div>
    </PageBody>
  );
}

function UnitPeople({ officers }: { officers: UnitOfficer[] }) {
  if (officers.length === 0) return <span className="text-[13px] leading-4 text-[#B42318]">No officer</span>;
  return (
    <>
      <span className="flex -space-x-2">
        {officers.slice(0, 3).map((officer) => (
          <span key={officer.id} className="rounded-full">
            <Avatar name={officer.name} src={officer.avatar} size={34} />
          </span>
        ))}
      </span>
      <span className="text-[13px] leading-4 text-[#33463A]">{officers.length === 1 ? officers[0].name : `${officers.length} officers`}</span>
    </>
  );
}

type UnitDetailProps = { unit: Unit } & Pick<UnitsContentProps, 'onAddOfficer' | 'onEditPermissions' | 'onRename' | 'onRemove' | 'onOfficerAction'>;

function UnitDetail({ unit, onAddOfficer, onEditPermissions, onRename, onRemove, onOfficerAction }: UnitDetailProps) {
  const used = unit.clearances.filter((clearance) => !clearance.planned);
  const catalog = unit.catalog ?? PERMISSIONS;
  const steps = used.reduce((total, clearance) => total + clearance.steps, 0);

  return (
    <motion.section
      aria-label={unit.name}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="flex w-full shrink-0 flex-col gap-[18px] rounded-2xl border border-[#E2EBE5] bg-white p-5 sm:p-6 xl:w-[400px]"
    >
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#15803D]">UNIT</p>
        <h2 className="break-words font-jakarta text-[20px] font-bold leading-[26px] text-[#13241A]">{unit.name}</h2>
        <p className="flex items-center gap-2 text-[13px] leading-4 text-[#5E7165]">
          <Layers16Icon className="shrink-0" />
          {used.length ? `Used by ${used.map((clearance) => clearance.name).join(' and ')} · ${steps} ${steps === 1 ? 'step' : 'steps'}` : 'Not used by any clearance yet'}
        </p>
      </div>

      {unit.officers.length === 0 ? (
        <>
          <div className="flex gap-2.5 rounded-xl bg-[#FEE4E2] p-3.5">
            <Alert18Icon className="shrink-0" />
            <p className="text-[13px] leading-[19px] text-[#13241A]">A clearance using this unit cannot be published until it has an officer.</p>
          </div>
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#BBF7D0] bg-[#F7FBF8] p-7 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4]">
              <Users22Icon />
            </span>
            <h3 className="font-jakarta text-[17px] font-bold leading-[21px] text-[#13241A]">No officers yet</h3>
            <p className="max-w-[260px] text-[14px] leading-5 text-[#5E7165]">Add the staff who will review this unit’s steps.</p>
            <Button onClick={onAddOfficer}>+ Add officer</Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold leading-[18px] text-[#13241A]">Officers</h3>
              <Chip tone="neutral">{unit.officers.length}</Chip>
            </div>
            <TextButton className="text-[14px] leading-[17px]" aria-label="Add an officer to this unit" onClick={onAddOfficer}>
              + Add
            </TextButton>
          </div>

          <ul className="rounded-2xl border border-[#E2EBE5]">
            {unit.officers.map((officer) => (
              <li key={officer.id} className="flex items-center gap-3 border-t border-[#E2EBE5] p-3.5 transition-colors first:rounded-t-[15px] first:border-t-0 last:rounded-b-[15px] has-[[aria-expanded=true]]:bg-[#F0FDF4]">
                <Avatar name={officer.name} src={officer.avatar} size={40} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{officer.name}</p>
                  <p className="overflow-hidden whitespace-nowrap text-[12px] leading-[15px] text-[#5E7165]">{[officer.jobTitle, officer.role && ROLE_LABEL[officer.role]].filter(Boolean).join(' · ')}</p>
                  <p className="truncate text-[12px] leading-[15px] text-[#8A9A90]" title={officer.email}>
                    {officer.email}
                  </p>
                </div>
                <Chip tone={officer.status === 'active' ? 'outline' : 'neutral'}>
                  {officer.status === 'active' ? 'Active' : 'Invited'}
                </Chip>
                <OfficerMenu officer={officer} onAction={(action) => onOfficerAction(action, unit, officer)} />
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-jakarta text-[15px] font-bold leading-[19px] text-[#13241A]">Permissions</h3>
                <span className="flex h-[19px] items-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 text-[11px] font-semibold leading-[13px] text-[#15803D]">
                  {unit.permissions.length} of {catalog.length}
                </span>
              </div>
              <TextButton className="text-[14px] leading-[17px]" aria-label="Edit unit permissions" onClick={() => onEditPermissions(unit)}>
                Edit
              </TextButton>
            </div>
            <ul className="rounded-[14px] border border-[#E2EBE5] px-3.5 py-1.5">
              {catalog.map((permission) => {
                const on = unit.permissions.includes(permission.id);
                return (
                  <li key={permission.id} className="flex h-9 items-center gap-2.5">
                    <CheckMark checked={on} disabled={!on} />
                    <span className={`text-[13px] leading-4 ${on ? 'text-[#33463A]' : 'text-[#8A9A90]'}`}>
                      {permission.label}
                      <span className="sr-only">{on ? ': allowed' : ': not allowed'}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}

      <div className="flex items-start gap-3">
        <Button variant="outline" className="flex-1" onClick={() => onRename(unit)}>
          Rename unit
        </Button>
        <Button variant="ghost" className="flex-1" onClick={() => onRemove(unit)}>
          Remove unit
        </Button>
      </div>
    </motion.section>
  );
}

function OfficerMenu({ officer, onAction }: { officer: UnitOfficer; onAction: (action: OfficerAction) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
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

  const choose = (action: OfficerAction) => {
    setOpen(false);
    trigger.current?.focus();
    onAction(action);
  };

  const item = 'flex h-9 w-full cursor-pointer items-center rounded-lg px-3 text-left text-[13px] font-medium leading-4 outline-none transition-colors';

  return (
    <div ref={root} onKeyDown={onKeyDown} className="relative shrink-0">
      <button
        ref={trigger}
        type="button"
        aria-label={`Options for ${officer.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2EBE5] text-[18px] font-semibold leading-[22px] text-[#33463A] transition-colors ${open ? 'bg-[#DCFCE7]' : 'bg-white hover:bg-[#F7FBF8]'} ${FOCUS}`}
      >
        <span aria-hidden="true">⋯</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            role="menu"
            aria-label={`Options for ${officer.name}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className="absolute right-0 top-[38px] z-20 w-[202px] rounded-xl border border-[#E2EBE5] bg-white p-1.5 shadow-[0_8px_24px_rgba(18,36,26,0.14)]"
          >
            <button type="button" role="menuitem" onClick={() => choose('permissions')} className={`${item} text-[#13241A] hover:bg-[#F7FBF8] focus-visible:bg-[#F0FDF4]`}>
              Edit permissions
            </button>
            {officer.role && officer.role !== 'lead' && (
              <button type="button" role="menuitem" onClick={() => choose('lead')} className={`${item} text-[#13241A] hover:bg-[#F7FBF8] focus-visible:bg-[#F0FDF4]`}>
                Make lead reviewer
              </button>
            )}
            <span aria-hidden="true" className="block h-px bg-[#E2EBE5]" />
            <button type="button" role="menuitem" onClick={() => choose('remove')} className={`${item} bg-[#FEF3F2] text-[#B42318] hover:bg-[#FEE4E2] focus-visible:bg-[#FEE4E2]`}>
              Remove from unit
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
