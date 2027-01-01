'use client';

import React, { useState } from 'react';
import { Alert24Icon, Info18GreenIcon, Info18Icon, Mail18Icon, Trash24Icon, UserRemove24Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, DialogActions, DialogWindow } from '@/components/dashboard/staff/shared/StaffUI';
import { CheckMark, DialogNote, Field, SelectField, Toggle } from '@/components/dashboard/staff/shared/StaffForm';
import { DEFAULT_PERMISSIONS, PERMISSIONS, ROLE_LABEL, serves, type OfficerRole, type Permission, type PermissionId, type Unit, type UnitOfficer } from '@/data/staffAdmin';
import { isEmail } from '@/lib/studentList';

const BODY = 'text-[14px] leading-[21px] text-[#5E7165]';
const NEEDS_ONE = 'Choose at least one permission so officers in this unit can review clearances.';

const RedIcon = ({ children }: { children: React.ReactNode }) => <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[#FEE4E2]">{children}</span>;

/** Keeps permissions in the order they are listed, whatever order they are switched on. */
const togglePermission = (list: PermissionId[], id: PermissionId, catalog: Permission[]) =>
  catalog.map((permission) => permission.id).filter((other) => (other === id ? !list.includes(id) : list.includes(other)));

const nameTaken = (units: Unit[], name: string, except?: string) => units.some((unit) => unit.id !== except && unit.name.toLowerCase() === name.toLowerCase());

/* ─── Units ─── */

function PermissionToggles({ value, error, onChange, catalog = PERMISSIONS }: { catalog?: Permission[]; value: PermissionId[]; error?: boolean; onChange: (value: PermissionId[]) => void }) {
  return (
    <div role="group" aria-label="Unit permissions" className={error ? 'rounded-xl border border-[#B91C1C]' : ''}>
      {catalog.map((permission) => (
        <div key={permission.id} className="flex items-center gap-3.5 border-b border-[#E2EBE5] py-[13px] last:border-b-0">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">{permission.label}</p>
            <p className="text-[12px] leading-[15px] text-[#5E7165]">{permission.detail}</p>
          </div>
          <Toggle label={permission.label} checked={value.includes(permission.id)} onChange={() => onChange(togglePermission(value, permission.id, catalog))} />
        </div>
      ))}
    </div>
  );
}

export interface NewUnit {
  name: string;
  clearanceId?: string;
  permissions: PermissionId[];
}

export function NewUnitDialog({ units, clearances, onClose, onCreate, catalog, busy }: { catalog?: Permission[]; busy?: boolean; units: Unit[]; clearances: { id: string; name: string }[]; onClose: () => void; onCreate: (unit: NewUnit) => void }) {
  const [name, setName] = useState('');
  const [clearanceId, setClearanceId] = useState('');
  const [permissions, setPermissions] = useState(catalog ? catalog.map((permission) => permission.id) : DEFAULT_PERMISSIONS);
  const [nameError, setNameError] = useState('');
  const [tried, setTried] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    const problem = !trimmed ? 'Enter a name for the unit.' : nameTaken(units, trimmed) ? 'A unit with this name already exists.' : '';
    setNameError(problem);
    setTried(true);
    if (problem || permissions.length === 0) return;
    onCreate({ name: trimmed, clearanceId: clearanceId || undefined, permissions });
  };

  // A clearance belongs to one unit, so say when choosing it would move it.
  const options = clearances.map(({ id, name: label }) => {
    const owner = units.find((unit) => serves(unit, id));
    return { value: id, label: owner ? `${label} (moves from ${owner.shortName})` : label };
  });
  const noPermission = tried && permissions.length === 0;

  return (
    <DialogWindow showClose title="New unit" width={560} top={140} onClose={onClose}>
      <form noValidate onSubmit={submit} className="contents">
        <p className={BODY}>A unit is an office that clears students, such as the Library or Bursary.</p>
        <Field
          data-autofocus
          tallNote
          label="Unit name"
          value={name}
          error={nameError || undefined}
          onChange={(event) => {
            setName(event.target.value);
            setNameError('');
          }}
        />
        <SelectField
          tallNote
          label="Clearance this unit will serve (optional)"
          placeholder="Choose a clearance"
          hint="You can link a unit to a clearance later in the Clearance Builder."
          value={clearanceId}
          options={options}
          onChange={setClearanceId}
        />
        <div className="flex flex-col gap-2">
          <h3 className="text-[13px] font-semibold leading-4 text-[#33463A]">Unit permissions</h3>
          <p className="text-[12px] leading-[17px] text-[#5E7165]">Pick what officers in this unit can do. Officers added later can only get what you pick here.</p>
          <PermissionToggles catalog={catalog} value={permissions} error={noPermission} onChange={setPermissions} />
          {noPermission && (
            <p role="alert" className="text-[12px] leading-4 text-[#B91C1C]">
              {NEEDS_ONE}
            </p>
          )}
        </div>
        <DialogNote icon={<Info18GreenIcon />}>A unit needs at least one permission and one officer before students can clear it. You can change permissions later.</DialogNote>
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Create unit
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

export function RenameUnitDialog({ unit, units, onClose, onSave, busy }: { busy?: boolean; unit: Unit; units: Unit[]; onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState(unit.name);
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) setError('Enter a name for the unit.');
    else if (nameTaken(units, trimmed, unit.id)) setError('A unit with this name already exists.');
    else onSave(trimmed);
  };

  return (
    <DialogWindow showClose title="Rename unit" top={190} onClose={onClose}>
      <form noValidate onSubmit={submit} className="contents">
        <p className={BODY}>Officers and students will see the new name. Past decisions in the audit log keep the old name.</p>
        <Field
          data-autofocus
          tallNote
          label="Unit name"
          value={name}
          error={error || undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError('');
          }}
        />
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Save name
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

/** Why the API did not remove a unit: for good, or until closing its clearances is confirmed. */
export interface UnitRefusal {
  text: string;
  final: boolean;
}

export function RemoveUnitDialog({ unit, onClose, onRemove, live }: { unit: Unit; onClose: () => void; onRemove: () => void; live?: { busy: boolean; refused: UnitRefusal | null } }) {
  const count = unit.officers.length;
  const people = `${count} ${count === 1 ? 'officer' : 'officers'}`;

  if (live && (live.refused?.final || count > 0)) {
    return (
      <DialogWindow title="This unit can’t be removed yet" width={480} top={190} onClose={onClose} icon={<RedIcon><Alert24Icon /></RedIcon>}>
        <p className={BODY}>{live.refused?.text ?? `${unit.name} has ${people}. Remove ${count === 1 ? 'that officer' : 'its officers'} first, then remove this unit.`}</p>
        <DialogActions>
          <Button onClick={onClose}>Got it</Button>
        </DialogActions>
      </DialogWindow>
    );
  }
  if (live) {
    return (
      <DialogWindow title={`Remove ${unit.name}?`} width={480} top={190} onClose={onClose} icon={<RedIcon><Trash24Icon /></RedIcon>}>
        <p className={BODY}>
          {live.refused ? `${live.refused.text} Those students are told, and can hand in nothing more. Approved clearances stay approved.` : 'It will be removed from your school.'} This is recorded in the audit log.
        </p>
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Keep unit
          </Button>
          <Button disabled={live.busy} onClick={onRemove}>
            {live.refused ? 'Close and remove' : 'Remove unit'}
          </Button>
        </DialogActions>
      </DialogWindow>
    );
  }

  // Clearances students have begun close with the unit; the others have to move first.
  const unstarted = unit.clearances.filter((clearance) => clearance.unfinished === undefined);
  // The same test as in removeUnit, so nothing closes without being named here.
  const closing = unit.clearances.filter((clearance) => clearance.unfinished !== undefined);
  const affected = closing.reduce((total, clearance) => total + (clearance.unfinished ?? 0), 0);

  if (unstarted.length > 0 || count > 0) {
    const many = unstarted.length > 1;
    const used = unstarted.length > 0 && `is used by ${unstarted.map(({ name, steps }) => `${name} (${steps} ${steps === 1 ? 'step' : 'steps'})`).join(' and ')}`;
    return (
      <DialogWindow title="This unit can’t be removed yet" width={480} top={190} onClose={onClose} icon={<RedIcon><Alert24Icon /></RedIcon>}>
        <p className={BODY}>
          {unit.name} {[used, count > 0 && `has ${people}`].filter(Boolean).join(' and ')}.{' '}
          {used ? `Move the ${many ? 'clearances' : 'clearance'} to another unit first, then remove this one.` : `Remove ${count === 1 ? 'that officer' : 'its officers'} first, then remove this unit.`}
        </p>
        <DialogActions>
          <Button onClick={onClose}>Got it</Button>
        </DialogActions>
      </DialogWindow>
    );
  }

  return (
    <DialogWindow title={`Remove ${unit.name}?`} width={480} top={190} onClose={onClose} icon={<RedIcon><Trash24Icon /></RedIcon>}>
      {closing.length > 0 ? (
        <p className={BODY}>
          Removing {unit.name} closes {closing.map(({ name, unfinished }) => `${name} (${unfinished} ${unfinished === 1 ? 'student has' : 'students have'} not finished)`).join(' and ')}. {affected > 0 && (affected === 1 ? 'That student is told, and can hand in nothing more. ' : 'Those students are told, and can hand in nothing more. ')}Approved clearances stay approved. This is recorded in the audit log.
        </p>
      ) : (
        <p className={BODY}>This unit has no clearance waiting on it and no officers. It will be removed from your school. This is recorded in the audit log.</p>
      )}
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Keep unit
        </Button>
        <Button onClick={onRemove}>{closing.length > 0 ? 'Close and remove' : 'Remove unit'}</Button>
      </DialogActions>
    </DialogWindow>
  );
}

export function UnitPermissionsDialog({ unit, onClose, onSave, busy }: { busy?: boolean; unit: Unit; onClose: () => void; onSave: (permissions: PermissionId[]) => void }) {
  const [permissions, setPermissions] = useState(unit.permissions);
  const [tried, setTried] = useState(false);
  const none = tried && permissions.length === 0;

  return (
    <DialogWindow eyebrow="UNIT PERMISSIONS" title={unit.name} width={560} gap={20} top={228} onClose={onClose}>
      <p className="text-[14px] leading-[17px] text-[#5E7165]">Choose what officers in this unit can do. An officer can have all of these or fewer, never more.</p>
      <PermissionToggles catalog={unit.catalog} value={permissions} error={none} onChange={setPermissions} />
      {none && (
        <p role="alert" className="-mt-3 text-[12px] leading-4 text-[#B91C1C]">
          {NEEDS_ONE}
        </p>
      )}
      <DialogNote>Turning a permission off here removes it from every officer in this unit.</DialogNote>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={busy}
          onClick={() => {
            setTried(true);
            if (permissions.length) onSave(permissions);
          }}
        >
          Save permissions
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}

/* ─── Officers ─── */

interface OfficerPermissionsProps {
  unit: Unit;
  value: PermissionId[] | null;
  error?: boolean;
  onChange: (value: PermissionId[] | null) => void;
}

function OfficerPermissions({ unit, value, error, onChange }: OfficerPermissionsProps) {
  const catalog = unit.catalog ?? PERMISSIONS;
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-[13px] font-medium leading-4 text-[#33463A]">Permissions</h3>
      <div className="flex min-h-16 items-center gap-3 rounded-xl border border-[#C9D8CE] bg-[#F7FBF8] p-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">Inherit all unit permissions</p>
          <p className="text-[12px] leading-[15px] text-[#5E7165]">This officer can do everything {unit.name} can do.</p>
        </div>
        <Toggle label="Inherit all unit permissions" checked={value === null} onChange={(inherit) => onChange(inherit ? null : unit.permissions)} />
      </div>
      {value && (
        <>
          <div className="pt-1">
            {catalog.map((permission) => {
              const available = unit.permissions.includes(permission.id);
              const on = available && value.includes(permission.id);
              return (
                <label key={permission.id} className={`relative flex min-h-9 items-center gap-3 ${available ? 'cursor-pointer' : ''}`}>
                  <input type="checkbox" checked={on} disabled={!available} onChange={() => onChange(togglePermission(value, permission.id, catalog))} className="peer sr-only" />
                  <CheckMark checked={on} disabled={!available} />
                  <span className={`text-[14px] leading-[17px] ${available ? 'text-[#13241A]' : 'text-[#8A9A90]'}`}>{permission.label}</span>
                  {!available && <span className="text-[12px] leading-[15px] text-[#8A9A90]">Not in this unit’s permissions</span>}
                </label>
              );
            })}
          </div>
          <p role={error ? 'alert' : undefined} className={`text-[12px] leading-[15px] ${error ? 'text-[#B42318]' : 'text-[#5E7165]'}`}>
            {error ? 'Choose at least one permission for this officer.' : 'An officer can only get permissions the unit already has.'}
          </p>
        </>
      )}
    </div>
  );
}

export interface NewOfficer {
  unitId: string;
  name: string;
  email: string;
  role: OfficerRole;
  /** What the role is called, for schools on their own data. */
  title?: string;
  permissions: PermissionId[] | null;
}

interface AddOfficerDialogProps {
  units: Unit[];
  unitId: string;
  domain: string;
  onClose: () => void;
  onInvite: (officer: NewOfficer) => void;
  /** The API decides which emails it takes, and inviting someone again resends the link. */
  live?: boolean;
  busy?: boolean;
}

export function AddOfficerDialog({ units, unitId: initialUnit, domain, onClose, onInvite, live, busy }: AddOfficerDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [unitId, setUnitId] = useState(initialUnit);
  const [role, setRole] = useState<OfficerRole>('reviewer');
  const [permissions, setPermissions] = useState<PermissionId[] | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string; permissions?: boolean }>({});
  const unit = units.find((item) => item.id === unitId) ?? units[0];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    const home = units.find((item) => (!live || item.id === unitId) && item.officers.some((officer) => officer.email.toLowerCase() === address && !(live && officer.status === 'invited')));
    const found: typeof errors = {};
    if (!name.trim()) found.name = 'Enter the officer’s full name.';
    if (live && !isEmail(address)) found.email = 'Enter the officer’s school email.';
    else if (!live && (!isEmail(address) || !address.endsWith(`@${domain}`))) found.email = `Use the school email ending @${domain}.`;
    else if (home) found.email = `This email already belongs to an officer in ${home.name}.`;
    if (permissions?.length === 0) found.permissions = true;
    setErrors(found);
    if (Object.keys(found).length === 0) onInvite({ unitId, name: name.trim(), email: address, role, title: ROLE_LABEL[role], permissions });
  };

  return (
    <DialogWindow eyebrow="NEW OFFICER" title="Add an officer" width={560} gap={20} top={permissions ? 55 : 161} onClose={onClose}>
      <form noValidate onSubmit={submit} className="contents">
        <Field
          data-autofocus
          size="lg"
          label="Full name"
          placeholder="e.g. Mrs. Ngozi Eze"
          value={name}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            setErrors({ ...errors, name: undefined });
          }}
        />
        <Field
          size="lg"
          type="email"
          label="Staff email"
          placeholder={`name@${domain}`}
          hint="Use the officer’s school email address."
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            setErrors({ ...errors, email: undefined });
          }}
        />
        <SelectField
          size="lg"
          label="Unit"
          value={unitId}
          options={units.map((item) => ({ value: item.id, label: item.name }))}
          onChange={(next) => {
            setUnitId(next);
            // A new unit may allow less, so drop anything it does not have.
            const allowed = units.find((item) => item.id === next)?.permissions ?? [];
            setPermissions(permissions && permissions.filter((id) => allowed.includes(id)));
          }}
        />
        <fieldset className="flex min-w-0 flex-col">
          <legend className="mb-1.5 text-[13px] font-medium leading-4 text-[#33463A]">Role in this unit</legend>
          <div className="flex h-[46px] gap-1 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-1">
            {(['reviewer', 'lead'] as const).map((value) => (
              <label key={value} className="relative flex-1 cursor-pointer">
                <input type="radio" name="officer-role" checked={role === value} onChange={() => setRole(value)} className="peer sr-only" />
                <span
                  className={`flex h-full items-center justify-center rounded-lg border text-[13px] leading-4 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#16A34A] ${
                    role === value ? 'border-[#E2EBE5] bg-white font-semibold text-[#15803D]' : 'border-transparent font-medium text-[#5E7165]'
                  }`}
                >
                  {ROLE_LABEL[value]}
                </span>
              </label>
            ))}
          </div>
          {!live && <p className="mt-1.5 text-[12px] leading-[15px] text-[#5E7165]">Lead reviewers can also reassign steps within the unit.</p>}
        </fieldset>
        <OfficerPermissions unit={unit} value={permissions} error={errors.permissions} onChange={setPermissions} />
        <DialogNote icon={<Mail18Icon />}>They get an email with a link to set their own password. No password is sent.</DialogNote>
        <DialogActions>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Send invite
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

interface OfficerDialogProps {
  busy?: boolean;
  unit: Unit;
  officer: UnitOfficer;
  onClose: () => void;
}

export function OfficerPermissionsDialog({ unit, officer, onClose, onSave, busy }: OfficerDialogProps & { onSave: (permissions: PermissionId[] | null) => void }) {
  const [permissions, setPermissions] = useState(officer.permissions);
  const [error, setError] = useState(false);

  return (
    <DialogWindow eyebrow="EDIT PERMISSIONS" title={officer.name} width={560} gap={20} top={240} onClose={onClose}>
      <p className="text-[14px] leading-[17px] text-[#5E7165]">
        {officer.jobTitle ?? (officer.role && ROLE_LABEL[officer.role])} · {unit.name}
      </p>
      <OfficerPermissions
        unit={unit}
        value={permissions}
        error={error}
        onChange={(next) => {
          setPermissions(next);
          setError(false);
        }}
      />
      <DialogNote>Changes apply the next time {officer.name} opens ClearUs.</DialogNote>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={() => (permissions?.length === 0 ? setError(true) : onSave(permissions))}>Save permissions</Button>
      </DialogActions>
    </DialogWindow>
  );
}

export function RemoveOfficerDialog({ unit, officer, onClose, onRemove, busy }: OfficerDialogProps & { onRemove: () => void }) {
  const last = unit.officers.length === 1;
  return (
    <DialogWindow smallTitle title={`Remove ${officer.name} from ${unit.name}?`} gap={20} top={232} onClose={onClose} icon={<RedIcon><UserRemove24Icon /></RedIcon>}>
      <p className="-mt-3 text-[15px] leading-[22px] text-[#5E7165]">
        They will no longer be able to review steps for this unit.{' '}
        {last ? 'The unit will have no officer, so steps wait until you add one.' : 'Steps waiting on them go back to the unit’s other officers.'}
      </p>
      <DialogNote plain icon={<Info18Icon />}>
        Their past reviews stay in the audit log.
      </DialogNote>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          Keep officer
        </Button>
        <Button variant="danger" disabled={busy} onClick={onRemove}>
          Remove officer
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}
