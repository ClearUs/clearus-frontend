'use client';

import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  AddOfficerDialog,
  NewUnitDialog,
  OfficerPermissionsDialog,
  RemoveOfficerDialog,
  RemoveUnitDialog,
  RenameUnitDialog,
  UnitPermissionsDialog,
  type NewOfficer,
  type NewUnit,
  type UnitRefusal,
} from '@/components/dashboard/staff/admin/UnitDialogs';
import UnitsContent from '@/components/dashboard/staff/admin/UnitsContent';
import { Loaded, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import type { Unit } from '@/data/staffAdmin';
import { ClientApiError } from '@/lib/api/client-fetch';
import { staffDomain } from '@/lib/authPaths';
import { catalogOf, changeOfficer, changeUnit, createUnit, giveClearance, inviteOfficer, removeOfficer, removeUnit } from '@/lib/live/admin';
import { useAction } from '@/lib/live/useAction';
import type { Resource } from '@/lib/live/useResource';

type OpenDialog =
  | { type: 'new-unit' }
  | { type: 'add-officer' | 'rename-unit' | 'remove-unit' | 'unit-permissions'; unitId: string }
  | { type: 'officer-permissions' | 'remove-officer'; unitId: string; officerId: string };

/** The API's own reason, without the part that speaks to other developers. */
function refusalOf(error: unknown): UnitRefusal | null {
  if (!(error instanceof ClientApiError) || error.status !== 409) return null;
  return { text: error.message.replace(/\s*Use Remove unit and confirm to go on\./, ''), final: /cannot be removed yet/.test(error.message) };
}

export function LiveUnits({ workspace, units }: { workspace: Workspace; units: Resource<Unit[]> }) {
  const { institution, itemId, params, go, notify } = workspace;
  const [dialog, setDialog] = useState<OpenDialog | null>(params.get('open') === 'add-officer' ? { type: 'add-officer', unitId: itemId ?? '' } : null);
  const [refused, setRefused] = useState<UnitRefusal | null>(null);
  const { busy, run } = useAction(workspace.failed);

  const close = () => {
    setDialog(null);
    setRefused(null);
    if (params.get('open')) go('units', { id: itemId ?? undefined });
  };
  /** Closes the dialog once the change is saved. */
  const change = async (failure: string, act: () => Promise<unknown>, title: string, body: string) => {
    if (!(await run(failure, act))) return;
    close();
    units.reload();
    notify(title, body);
  };

  const create = async ({ name, clearanceId, permissions }: NewUnit) => {
    let id = '';
    const saved = await run('The unit was not created', async () => {
      id = (await createUnit(name, permissions)).id;
    });
    if (!saved) return;
    // The unit exists by now, so a clearance that cannot move is said on its own.
    const moved = !clearanceId || (await run(`${name} was created, but the clearance did not move`, () => giveClearance(clearanceId, id)));
    setDialog(null);
    units.reload();
    go('units', { id });
    if (moved) notify('Unit created', `Add an officer so ${name} can clear students.`);
  };

  const remove = async (unit: Unit) => {
    const removed = await run('The unit was not removed', () => removeUnit(unit.id, refused !== null), (error) => {
      const refusal = refusalOf(error);
      if (refusal) setRefused(refusal);
      return refusal !== null;
    });
    if (!removed) return;
    setDialog(null);
    setRefused(null);
    units.reload();
    go('units');
    notify('Unit removed', `${unit.name} is no longer one of your units.`);
  };

  const invite = (officer: NewOfficer, unit?: Unit) =>
    change('The invite was not sent', () => inviteOfficer(officer), 'Invite sent', `${officer.name} will get an email to set a password${unit ? ` for ${unit.name}` : ''}.`);

  const renderDialog = (list: Unit[]) => {
    if (!dialog) return null;
    if (dialog.type === 'new-unit') return <NewUnitDialog key="new-unit" units={list} clearances={list.flatMap((unit) => unit.clearances)} catalog={catalogOf()} busy={busy} onClose={close} onCreate={create} />;
    const largest = [...list].sort((a, b) => b.officers.length - a.officers.length)[0];
    const unit = list.find((item) => item.id === dialog.unitId) ?? (dialog.type === 'add-officer' ? largest : undefined);
    if (!unit) return null;
    const officer = 'officerId' in dialog ? unit.officers.find((item) => item.id === dialog.officerId) : undefined;
    switch (dialog.type) {
      case 'add-officer':
        return <AddOfficerDialog key="add-officer" live busy={busy} units={list} unitId={unit.id} domain={staffDomain(institution)} onClose={close} onInvite={(next) => invite(next, list.find((item) => item.id === next.unitId))} />;
      case 'rename-unit':
        return <RenameUnitDialog key="rename-unit" busy={busy} unit={unit} units={list} onClose={close} onSave={(name) => change('The name was not saved', () => changeUnit(unit.id, { name }), 'Unit renamed', `${unit.name} is now ${name}.`)} />;
      case 'remove-unit':
        return <RemoveUnitDialog key="remove-unit" live={{ busy, refused }} unit={unit} onClose={close} onRemove={() => remove(unit)} />;
      case 'unit-permissions':
        return <UnitPermissionsDialog key="unit-permissions" busy={busy} unit={unit} onClose={close} onSave={(permissions) => change('The permissions were not saved', () => changeUnit(unit.id, { permissions }), 'Permissions saved', `${unit.name} has its new permissions.`)} />;
      case 'officer-permissions':
        return officer ? <OfficerPermissionsDialog key="officer-permissions" busy={busy} unit={unit} officer={officer} onClose={close} onSave={(permissions) => change('The permissions were not saved', () => changeOfficer(officer.id, permissions), 'Permissions saved', `${officer.name} has the new permissions.`)} /> : null;
      default:
        return officer ? <RemoveOfficerDialog key="remove-officer" busy={busy} unit={unit} officer={officer} onClose={close} onRemove={() => change('The officer was not removed', () => removeOfficer(officer.id), 'Officer removed', `${officer.name} can no longer review for ${unit.name}.`)} /> : null;
    }
  };

  return (
    <Loaded resource={units} what="your units">
      {(list) => (
        <>
          <UnitsContent
            schoolCode={institution.code}
            units={list}
            selectedId={itemId}
            onSelect={(id) => go('units', { id })}
            onNewUnit={() => setDialog({ type: 'new-unit' })}
            onAddOfficer={() => setDialog({ type: 'add-officer', unitId: itemId ?? '' })}
            onEditPermissions={(unit) => setDialog({ type: 'unit-permissions', unitId: unit.id })}
            onRename={(unit) => setDialog({ type: 'rename-unit', unitId: unit.id })}
            onRemove={(unit) => setDialog({ type: 'remove-unit', unitId: unit.id })}
            onOfficerAction={(action, unit, officer) => action !== 'lead' && setDialog({ type: action === 'remove' ? 'remove-officer' : 'officer-permissions', unitId: unit.id, officerId: officer.id })}
          />
          <AnimatePresence>{renderDialog(list)}</AnimatePresence>
        </>
      )}
    </Loaded>
  );
}
