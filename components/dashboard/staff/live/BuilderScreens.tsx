'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  DeleteClearanceDialog,
  DeleteStepDialog,
  DiscardChangesDialog,
  DuplicateClearanceDialog,
  PublishDialog,
  StudentPreviewDialog,
  UnpublishDialog,
} from '@/components/dashboard/staff/admin/BuilderDialogs';
import BuilderEditorContent from '@/components/dashboard/staff/admin/BuilderEditorContent';
import BuilderListContent, { type ClearanceAction } from '@/components/dashboard/staff/admin/BuilderListContent';
import { AddOfficerDialog, type NewOfficer } from '@/components/dashboard/staff/admin/UnitDialogs';
import { Loaded, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import type { Builder } from '@/components/dashboard/staff/live/useBuilder';
import type { Unit } from '@/data/staffAdmin';
import { findProblems, nameOf, newStep, type BuilderClearance, type BuilderStep } from '@/data/staffBuilder';
import { staffDomain } from '@/lib/authPaths';
import { inviteOfficer } from '@/lib/live/admin';
import { reasonOf } from '@/lib/live/api';
import { deleteClearance, duplicateClearance, isChanged, publishClearance, readOptions, reorderClearances, saveClearance, unpublishClearance, uploadSample, type BuilderData } from '@/lib/live/builder';
import { longDay } from '@/lib/live/format';
import { useAction } from '@/lib/live/useAction';
import { useResource, type Resource } from '@/lib/live/useResource';

type OpenDialog =
  | { type: 'preview' }
  | { type: 'add-officer'; unitId: string }
  | { type: 'publish' | 'unpublish' | 'duplicate' | 'delete' | 'discard'; id: string }
  | { type: 'delete-step'; id: string; stepId: string };

const SIZES = [1, 2, 5];

export function LiveBuilder({ workspace, builder, units }: { workspace: Workspace; builder: Builder; units: Resource<Unit[]> }) {
  return (
    <Loaded resource={builder.resource} what="your clearances">
      {(data) => <Loaded resource={units} what="your units">{(list) => <Screens workspace={workspace} builder={builder} data={data} units={list} onUnitsChanged={units.reload} />}</Loaded>}
    </Loaded>
  );
}

interface ScreensProps {
  workspace: Workspace;
  builder: Builder;
  data: BuilderData;
  units: Unit[];
  onUnitsChanged: () => void;
}

function Screens({ workspace, builder, data, units, onUnitsChanged }: ScreensProps) {
  const { institution, itemId, stepId, go, notify, failed } = workspace;
  const { clearances, edit, tried } = builder;
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  /** The order being dragged, until it is saved. */
  const [order, setOrder] = useState<string[] | null>(null);
  const { busy, run } = useAction(failed);
  const editing = clearances.find((clearance) => clearance.id === itemId);
  const options = useResource(editing ? `options?${editing.saved ? editing.id : 'new'}` : null, (signal) => readOptions(editing?.saved ? editing.id : null, signal));

  // A link to a clearance that is gone, or was never saved, leads to the list.
  const lost = Boolean(itemId) && !editing;
  useEffect(() => {
    if (lost) go('builder');
  }, [lost, go]);

  const listed = order ? [...clearances].sort((a, b) => place(order, a.id) - place(order, b.id)) : clearances;
  const close = () => setDialog(null);
  const changed = (clearance: BuilderClearance) => isChanged(clearance);

  /** Shows what is missing, or returns true when nothing is. */
  const ready = (clearance: BuilderClearance, reason: 'save' | 'publish') => {
    const found = findProblems(clearance, clearances, units, reason);
    const first = clearance.draft.steps.find((step) => found.steps[step.id]);
    if (itemId !== clearance.id || first) go('builder', { id: clearance.id, step: first?.id });
    if (found.count === 0) return true;
    builder.setTried(clearance.id, reason);
    return false;
  };

  /** Sends the edits. The id is the API's own from here on. */
  const store = async (clearance: BuilderClearance) => {
    const onStep = (localId: string, savedId: string) => edit(clearance, (draft) => ({ ...draft, steps: draft.steps.map((step) => (step.id === localId ? { ...step, id: savedId } : step)) }));
    return changed(clearance) ? saveClearance(clearance, onStep) : clearance.id;
  };

  /** Shows the saved clearance with the same step open. */
  const settle = async (clearance: BuilderClearance, id: string) => {
    const position = clearance.draft.steps.findIndex((step) => step.id === stepId);
    const next = await builder.refresh(clearance.id);
    onUnitsChanged();
    const step = next?.clearances.find((item) => item.id === id)?.draft.steps[position];
    go('builder', { id, step: step?.id });
  };

  const save = async (clearance: BuilderClearance) => {
    if (!ready(clearance, 'save')) return;
    let id = '';
    const saved = await run('Your draft was not saved', async () => {
      id = await store(clearance);
    });
    // Part of it may have been saved, so what is there now is read again.
    if (!saved) return void (await builder.refresh());
    await settle(clearance, id);
    notify('Draft saved', 'Students won’t see it until you publish.');
  };

  const publish = async (clearance: BuilderClearance) => {
    const name = nameOf(clearance.draft);
    let id = '';
    const saved = await run(`${name} was not published`, async () => {
      id = await store(clearance);
    });
    close();
    if (!saved) return void (await builder.refresh());
    const live = clearance.live || (await run('Your changes are saved, but not published', () => publishClearance(id)));
    await settle(clearance, id);
    if (live) notify(`${name} published`, clearance.live ? 'Students see your changes now.' : 'Students can see it now.');
  };

  const unpublish = async (clearance: BuilderClearance) => {
    if (!(await run('It was not unpublished', () => unpublishClearance(clearance.id)))) return;
    close();
    await builder.refresh();
    notify(`${nameOf(clearance.draft)} unpublished`, 'New students won’t see it until you publish it again.');
  };

  const remove = async (clearance: BuilderClearance) => {
    const name = nameOf(clearance.draft);
    if (!clearance.saved) builder.dropNew(clearance.id);
    else {
      if (!(await run('The clearance was not deleted', () => deleteClearance(clearance.id)))) return;
      await builder.refresh(clearance.id);
      onUnitsChanged();
    }
    close();
    go('builder');
    notify('Clearance deleted', `${name} and its steps are gone.`);
  };

  const duplicate = async (clearance: BuilderClearance, name: string, withDetails: boolean) => {
    let id = '';
    const copied = await run('The copy was not finished', async () => {
      id = await duplicateClearance(clearance.id, name, withDetails);
    });
    close();
    await builder.refresh();
    if (!copied) return;
    onUnitsChanged();
    go('builder', { id });
    notify('Copy created', `${name} is a draft until you publish it.`);
  };

  const saveOrder = async (ids: string[]) => {
    const all = ids.filter((id) => clearances.some((clearance) => clearance.id === id && clearance.saved));
    if (all.join() !== data.clearances.map((clearance) => clearance.id).join()) {
      const saved = await run('The order was not saved', () => reorderClearances(all));
      if (saved) {
        await builder.refresh();
        notify('Order saved', 'Students see clearances in the new order.');
      }
    }
    setOrder(null);
  };

  const onAction = (action: ClearanceAction, clearance: BuilderClearance) => {
    if (action === 'edit') return go('builder', { id: clearance.id });
    if (action === 'duplicate' && !clearance.saved) {
      go('builder', { id: clearance.id });
      return notify('Save it first', 'Save this draft, then you can make a copy.');
    }
    setDialog({ type: action, id: clearance.id });
  };

  const addStep = (clearance: BuilderClearance) => {
    const step = { ...newStep(), maxMb: options.data?.sizes.at(-1) ?? 5 };
    edit(clearance, (draft) => ({ ...draft, steps: [...draft.steps, step] }));
    go('builder', { id: clearance.id, step: step.id });
  };
  const deleteStep = (clearance: BuilderClearance, step: BuilderStep) => {
    const { steps } = clearance.draft;
    const next = steps[steps.indexOf(step) + 1] ?? steps[steps.indexOf(step) - 1];
    edit(clearance, (draft) => ({ ...draft, steps: draft.steps.filter((item) => item.id !== step.id) }));
    close();
    go('builder', { id: clearance.id, step: next?.id });
  };

  const invite = async (officer: NewOfficer) => {
    if (!(await run('The invite was not sent', () => inviteOfficer(officer)))) return;
    close();
    onUnitsChanged();
    notify('Invite sent', `${officer.name} will get an email to set a password.`);
  };

  const renderDialog = () => {
    if (!dialog) return null;
    if (dialog.type === 'preview') return <StudentPreviewDialog key="preview" clearances={clearances} units={units} preview={data.preview} onClose={close} />;
    if (dialog.type === 'add-officer') return <AddOfficerDialog key="add-officer" live busy={busy} units={units} unitId={dialog.unitId} domain={staffDomain(institution)} onClose={close} onInvite={invite} />;
    const clearance = clearances.find((item) => item.id === dialog.id);
    if (!clearance) return null;
    const shared = { clearance, live: true, busy, onClose: close };
    switch (dialog.type) {
      case 'publish':
        return <PublishDialog key="publish" {...shared} inProgress={clearance.inProgress ?? 0} onPublish={() => publish(clearance)} />;
      case 'unpublish':
        return <UnpublishDialog key="unpublish" {...shared} onUnpublish={() => unpublish(clearance)} />;
      case 'duplicate':
        return <DuplicateClearanceDialog key="duplicate" {...shared} isTaken={(name) => clearances.some((item) => [item.draft, item.saved].some((content) => content?.name.trim().toLowerCase() === name.toLowerCase()))} onCreate={(name, withDetails) => duplicate(clearance, name, withDetails)} />;
      case 'delete':
        return <DeleteClearanceDialog key="delete" {...shared} inProgress={clearance.inProgress ?? 0} onDelete={() => remove(clearance)} onUnpublish={() => unpublish(clearance)} />;
      case 'discard':
        return (
          <DiscardChangesDialog
            key="discard"
            {...shared}
            onDiscard={() => {
              builder.forget(clearance.id);
              close();
              notify('Changes discarded', `${nameOf(clearance.saved ?? clearance.draft)} is back to how it was saved.`);
            }}
          />
        );
      default: {
        const step = clearance.draft.steps.find((item) => item.id === dialog.stepId);
        return step ? <DeleteStepDialog key="delete-step" {...shared} step={step} onDelete={() => deleteStep(clearance, step)} /> : null;
      }
    }
  };

  const review = (clearance: BuilderClearance) => ready(clearance, 'publish') && setDialog({ type: 'publish', id: clearance.id });

  return (
    <>
      {editing ? (
        <BuilderEditorContent
          key={editing.id}
          live={{
            busy,
            tried: tried[editing.id],
            locked: (editing.sessions ?? 0) > 0,
            changed: changed(editing),
            sizes: options.data?.sizes ?? SIZES,
            prerequisites: options.data?.prerequisites,
            uploadSample,
            explain: (error) => reasonOf(error, 'The file was not uploaded. Try again.'),
          }}
          clearance={editing}
          clearances={clearances}
          units={units}
          problems={tried[editing.id] ? findProblems(editing, clearances, units, tried[editing.id]) : null}
          selectedStepId={stepId}
          onSelectStep={(step) => go('builder', { id: editing.id, step })}
          onChange={(change) => edit(editing, change)}
          onAddStep={() => addStep(editing)}
          onDeleteStep={(step) => (step.title.trim() || step.instructions.trim() || step.sample ? setDialog({ type: 'delete-step', id: editing.id, stepId: step.id }) : deleteStep(editing, step))}
          onAddOfficer={(unitId) => setDialog({ type: 'add-officer', unitId })}
          onBack={() => go('builder')}
          onDiscard={() => setDialog({ type: 'discard', id: editing.id })}
          onSave={() => save(editing)}
          onPublish={() => review(editing)}
        />
      ) : (
        <BuilderListContent
          live={{ lastPublished: longDay(data.summary.last_published_at), officers: data.summary.reviewing_officers_count, preview: data.preview }}
          clearances={listed}
          units={units}
          studentsInProgress={data.summary.students_in_progress_count}
          onAction={onAction}
          onNew={() => go('builder', { id: builder.start() })}
          onPreview={() => setDialog({ type: 'preview' })}
          onReview={review}
          onReorder={(next) => setOrder(next.map((clearance) => clearance.id))}
          onReordered={(_moved, next) => saveOrder(next?.map((clearance) => clearance.id) ?? order ?? [])}
        />
      )}
      <AnimatePresence>{renderDialog()}</AnimatePresence>
    </>
  );
}

const place = (order: string[], id: string) => (order.includes(id) ? order.indexOf(id) : order.length);

