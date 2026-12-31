'use client';

import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AddStudentDialog, CorrectEmailDialog, UploadListDialog } from '@/components/dashboard/staff/admin/StudentDialogs';
import StudentsEmptyContent from '@/components/dashboard/staff/admin/StudentsEmptyContent';
import type { Workspace } from '@/components/dashboard/staff/live/StaffShell';
import { LiveStudent, LiveStudents } from '@/components/dashboard/staff/live/StudentScreens';
import { Button } from '@/components/dashboard/staff/shared/StaffUI';
import { addStudent, checkList, correctEmail, importList, refusedField, resendInvitation, sendInvitations } from '@/lib/live/admin';
import { reasonOf } from '@/lib/live/api';
import { plural } from '@/lib/live/format';
import { readPlaces, type StudentDetail } from '@/lib/live/staff';
import { useAction } from '@/lib/live/useAction';
import { useResource } from '@/lib/live/useResource';
import type { ListedStudent } from '@/lib/studentList';

const FIELD = { full_name: 'name', matric_number: 'matric', email: 'email', level: 'level', academic_unit_id: 'department' } as const;
type Refused = Partial<Record<(typeof FIELD)[keyof typeof FIELD], string>>;

/** The student list with everything the Registry can do to it. */
export function AdminStudents({ workspace }: { workspace: Workspace }) {
  const { params, query, go, notify, failed } = workspace;
  const [dialog, setDialog] = useState<'add' | 'upload' | null>(params.get('open') === 'upload' ? 'upload' : null);
  const [refused, setRefused] = useState<Refused>({});
  // A new list starts again from the top.
  const [turn, setTurn] = useState(0);
  const { busy, run } = useAction(failed);
  const places = useResource('places', readPlaces);

  const close = () => {
    setDialog(null);
    setRefused({});
    if (params.get('open')) go('students');
  };

  const add = async (student: ListedStudent) => {
    setRefused({});
    const saved = await run(
      'The student was not added',
      () => addStudent({ full_name: student.name, matric_number: student.matric, email: student.email, academic_unit_id: student.department, level: student.level }),
      (error) => {
        const field = refusedField(error) as keyof typeof FIELD | null;
        if (!field || !FIELD[field]) return false;
        setRefused({ [FIELD[field]]: reasonOf(error) });
        return true;
      }
    );
    if (!saved) return;
    close();
    setTurn((current) => current + 1);
    notify('Student added', `${student.name} will get an email to set a password.`);
  };

  const importAll = async (file: File) => {
    let imported = 0;
    let toInvite = 0;
    const saved = await run('The list was not imported', async () => {
      const result = await importList(file);
      imported = result.imported_count;
      toInvite = result.invitations_remaining;
    });
    if (!saved) return;
    close();
    setTurn((current) => current + 1);
    notify(`${plural(imported, 'student')} imported`, toInvite ? 'Their invitation emails are going out now. Keep this page open until they are sent.' : 'They are on your list.');
    if (!toInvite) return;
    try {
      const { sent, failed: unsent, left } = await sendInvitations();
      const missed = unsent + left;
      notify(`${plural(sent, 'invitation')} sent`, missed ? `${plural(missed, 'email')} could not be sent. Open the student to correct the address or send it again.` : 'Each student has a link to set a password.');
    } catch (error) {
      failed('Some invitations were not sent')(error);
    }
  };

  const header = {
    eyebrow: 'Registry',
    subtitle: 'Every student registered at this school and where they are in their clearances.',
    actions: (
      <>
        <Button variant="outline" onClick={() => setDialog('upload')}>
          Upload student list
        </Button>
        <Button onClick={() => setDialog('add')}>Add student</Button>
      </>
    ),
  };

  return (
    <>
      <LiveStudents
        key={`${query}-${turn}`}
        workspace={workspace}
        lightEyebrow
        {...header}
        whenEmpty={<StudentsEmptyContent {...header} onAddStudent={() => setDialog('add')} onUploadList={() => setDialog('upload')} />}
      />
      <AnimatePresence>
        {dialog === 'add' && <AddStudentDialog key="add" live={{ departments: places.data?.departments ?? [], levels: places.data?.levels ?? [], busy, refused }} onClose={close} onAdd={add} />}
        {dialog === 'upload' && <UploadListDialog key="upload" live={{ busy, check: checkList, explain: (error) => reasonOf(error, 'Something went wrong while reading it. Try again.'), onImport: importAll }} onClose={close} />}
      </AnimatePresence>
    </>
  );
}

/** One student. Until they join, the Registry can send the invitation again or fix its address. */
export function AdminStudent({ workspace, id }: { workspace: Workspace; id: string }) {
  return <LiveStudent workspace={workspace} id={id} actions={(detail, reload) => !detail.student.registered && <PendingActions workspace={workspace} detail={detail} reload={reload} />} />;
}

function PendingActions({ workspace, detail: { student }, reload }: { workspace: Workspace; detail: StudentDetail; reload: () => void }) {
  const { notify, failed } = workspace;
  const [open, setOpen] = useState(false);
  const [refused, setRefused] = useState<string>();
  const { busy, run } = useAction(failed);

  const resend = async () => {
    if (await run('The invitation was not sent', () => resendInvitation(student.id))) notify('Invitation sent', `${student.name} has a new link to set a password.`);
  };
  const correct = async (email: string) => {
    setRefused(undefined);
    const saved = await run('The email was not changed', () => correctEmail(student.id, email), (error) => {
      if (refusedField(error) !== 'email') return false;
      setRefused(reasonOf(error));
      return true;
    });
    if (!saved) return;
    setOpen(false);
    reload();
    notify('Email corrected', `A new invitation went to ${email}.`);
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Correct email
      </Button>
      <Button variant="outline" disabled={busy} onClick={resend}>
        Send invitation again
      </Button>
      <AnimatePresence>{open && <CorrectEmailDialog key="email" name={student.name} email={student.email} busy={busy} refused={refused} onClose={() => setOpen(false)} onSave={correct} />}</AnimatePresence>
    </>
  );
}
