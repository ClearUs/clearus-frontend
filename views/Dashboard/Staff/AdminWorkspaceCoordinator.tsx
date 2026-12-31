'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import StaffSidebar, { type StaffSection } from '@/components/dashboard/staff/shared/StaffSidebar';
import StaffHeaderBar from '@/components/dashboard/staff/shared/StaffHeaderBar';
import { Button, Toast, type ToastMessage } from '@/components/dashboard/staff/shared/StaffUI';
import AdminOverviewContent, { type AdminCounts } from '@/components/dashboard/staff/admin/AdminOverviewContent';
import AdminQueueContent, { type QueueTab } from '@/components/dashboard/staff/admin/AdminQueueContent';
import AuditLogContent, { AuditEntryDialog } from '@/components/dashboard/staff/admin/AuditLogContent';
import StudentsEmptyContent from '@/components/dashboard/staff/admin/StudentsEmptyContent';
import { AddStudentDialog, UploadListDialog } from '@/components/dashboard/staff/admin/StudentDialogs';
import UnitsContent, { type OfficerAction } from '@/components/dashboard/staff/admin/UnitsContent';
import BuilderListContent, { type ClearanceAction } from '@/components/dashboard/staff/admin/BuilderListContent';
import BuilderEditorContent from '@/components/dashboard/staff/admin/BuilderEditorContent';
import {
  DeleteClearanceDialog,
  DeleteStepDialog,
  DiscardChangesDialog,
  DuplicateClearanceDialog,
  PublishDialog,
  StudentPreviewDialog,
  UnpublishDialog,
} from '@/components/dashboard/staff/admin/BuilderDialogs';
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
} from '@/components/dashboard/staff/admin/UnitDialogs';
import { OverviewError, OverviewSkeleton } from '@/components/dashboard/staff/officer/OverviewContent';
import ClearanceSessionContent from '@/components/dashboard/staff/officer/ClearanceSessionContent';
import ReviewSubmissionContent from '@/components/dashboard/staff/officer/ReviewSubmissionContent';
import StudentsContent, { StudentDetailContent, matchStudents } from '@/components/dashboard/staff/officer/StudentsContent';
import StaffSettingsContent, { type SettingsTab } from '@/components/dashboard/staff/officer/StaffSettingsContent';
import { LogOutDialog } from '@/components/dashboard/staff/officer/OfficerDialogs';
import ContactRegistryModal from '@/components/dashboard/student/ContactRegistryModal';
import {
  ADMIN_NOTIFICATIONS,
  JOINED_THIS_WEEK_BASELINE,
  REGISTRY_EVENTS,
  buildAdminData,
  buildUnits,
  newStudent,
  reviewerFor,
  serves,
  type AuditEntry,
  type PermissionId,
  type Unit,
  type UnitOfficer,
} from '@/data/staffAdmin';
import { CLEARED_BASELINE, OVERDUE_HOURS, SESSION_LABEL, submissionStatus, type Reviewer, type StudentRecord } from '@/data/staffOfficer';
import {
  buildClearances,
  copyOf,
  describeChanges,
  findProblems,
  isUntouched,
  nameOf,
  newClearance,
  newStep,
  tidy,
  titleOf,
  withClearances,
  type BuilderClearance,
  type BuilderStep,
  type ClearanceContent,
} from '@/data/staffBuilder';
import type { ListedStudent } from '@/lib/studentList';
import type { Institution, StaffProfile } from '@/types';
import { authPath } from '@/lib/authPaths';

interface AdminWorkspaceProps {
  institution: Institution;
  profile: StaffProfile;
  greeting: string;
  /** Demo mode can open the designed loading, error and empty states. */
  preview?: 'loading' | 'error' | 'empty';
}

type OpenDialog =
  | { type: 'new-unit' | 'add-student' | 'upload' }
  | { type: 'add-officer' | 'rename-unit' | 'remove-unit' | 'unit-permissions'; unitId: string }
  | { type: 'officer-permissions' | 'remove-officer'; unitId: string; officerId: string }
  | { type: 'student-preview' }
  | { type: 'unpublish' | 'delete-clearance' | 'duplicate' | 'publish' | 'discard'; clearanceId: string }
  | { type: 'delete-step'; clearanceId: string; stepId: string };

const SECTIONS: StaffSection[] = ['dashboard', 'queue', 'builder', 'units', 'students', 'audit', 'settings'];
const TABS: SettingsTab[] = ['profile', 'security', 'notifications'];

const plural = (count: number, one: string) => `${count.toLocaleString('en-NG')} ${one}${count === 1 ? '' : 's'}`;

export default function AdminWorkspaceCoordinator({ institution, profile: initialProfile, greeting, preview }: AdminWorkspaceProps) {
  const router = useRouter();
  const params = useSearchParams();
  const scroller = useRef<HTMLElement>(null);
  const nextId = useRef(0);

  const [data, setData] = useState(() => {
    const built = buildAdminData(institution);
    return preview === 'empty' ? { ...built, students: [], submissions: [] } : built;
  });
  const [baseUnits, setUnits] = useState(() => buildUnits(institution));
  const [clearances, setClearances] = useState(buildClearances);
  const units = useMemo(() => withClearances(baseUnits, clearances), [baseUnits, clearances]);
  // Clearances where publishing was tried; their problems stay marked until fixed.
  const [tried, setTried] = useState<string[]>([]);
  const [events, setEvents] = useState(REGISTRY_EVENTS);
  const [profile, setProfile] = useState(initialProfile);
  const [notifications, setNotifications] = useState(ADMIN_NOTIFICATIONS);
  const [reminded, setReminded] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [loadError, setLoadError] = useState(preview === 'error');
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [logOutOpen, setLogOutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  /* The current screen lives in the URL, so refresh, back and shared links all work. */
  const requested = params.get('view') as StaffSection | null;
  const section = requested && SECTIONS.includes(requested) ? requested : 'dashboard';
  const itemId = params.get('id');
  const stepId = params.get('step');
  const requestedTab = params.get('tab');
  const tab = TABS.find((item) => item === requestedTab) ?? 'profile';
  const query = params.get('q') ?? '';

  const go = useCallback((view: StaffSection, extra: Record<string, string> = {}) => {
    const next = new URLSearchParams();
    const as = new URLSearchParams(window.location.search).get('as');
    if (as) next.set('as', as);
    if (view !== 'dashboard') next.set('view', view);
    Object.entries(extra).forEach(([key, value]) => next.set(key, value));
    const search = next.toString();
    window.history.pushState(null, '', search ? `?${search}` : window.location.pathname);
  }, []);

  // Choosing a unit or a step, or opening an audit entry, keeps the page where it is.
  const screen = section === 'units' || section === 'audit' ? section : section === 'builder' ? `${section}/${itemId}` : `${section}/${itemId}/${stepId}/${query}`;
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [screen]);

  // Below the desktop width the sidebar starts as a narrow rail.
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 1023px)');
    const sync = () => setCollapsed(narrow.matches);
    sync();
    narrow.addEventListener('change', sync);
    return () => narrow.removeEventListener('change', sync);
  }, []);

  const studentIndex = useMemo(() => new Map(data.students.map((student) => [student.id, student])), [data.students]);
  const studentById = (id: string) => studentIndex.get(id);
  const registered = useMemo(() => new Set(data.students.map((student) => student.matric)), [data.students]);

  const unitFor = (clearanceId?: string) => units.find((unit) => serves(unit, clearanceId));

  const counts = useMemo((): AdminCounts => {
    const waiting = data.submissions.filter((submission) => submissionStatus(submission) === 'needs_review');
    const overdue = waiting.filter((submission) => submission.waitingHours > OVERDUE_HOURS);
    const countBy = (list: typeof waiting) => Object.fromEntries(units.map((unit) => [unit.id, list.filter((submission) => serves(unit, submission.clearanceId)).length]));
    const late = countBy(overdue);
    return {
      students: data.students.length,
      joined: JOINED_THIS_WEEK_BASELINE + data.students.filter((student) => student.id.startsWith('new-')).length,
      cleared: Math.min(CLEARED_BASELINE, data.students.length),
      waiting: waiting.length,
      overdue: overdue.length,
      waitingByUnit: countBy(waiting),
      slowestUnit: [...units].sort((a, b) => late[b.id] - late[a.id])[0]?.name,
    };
  }, [data.submissions, data.students, units]);

  const showToast = (title: string, body: string) => {
    nextId.current += 1;
    setToast({ id: nextId.current, tone: 'success', title, body });
  };

  /** Every change an admin makes goes into the audit log and the dashboard's recent list. */
  const record = (action: string, subject: string, event: string, detail = '—') => {
    const now = new Date();
    const clock = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    nextId.current += 1;
    const entry: AuditEntry = {
      id: `new-${nextId.current}`,
      time: `${now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}, ${clock}`,
      daysAgo: 0,
      staff: profile.name,
      staffUnit: 'Registry',
      avatar: profile.avatar,
      action,
      subject,
      detail,
      unit: 'Registry',
      device: 'This device',
    };
    setData((current) => ({ ...current, audit: [entry, ...current.audit] }));
    setEvents((current) => [{ id: entry.id, title: event, detail: `${clock} · you` }, ...current]);
  };

  const updateUnit = (unitId: string, change: (unit: Unit) => Unit) => setUnits((current) => current.map((unit) => (unit.id === unitId ? change(unit) : unit)));

  const createUnit = ({ name, clearanceId, permissions }: NewUnit) => {
    nextId.current += 1;
    const id = `unit-${nextId.current}`;
    setUnits((current) => [
      ...current,
      { id, name, shortName: name, clearances: [], permissions, officers: [], cleared: 0 },
    ]);
    const served = clearances.find((clearance) => clearance.id === clearanceId);
    if (served) {
      const give = (content: ClearanceContent) => ({ ...content, unitId: id, officerId: undefined });
      updateClearance(served.id, (current) => ({ ...current, draft: give(current.draft), published: current.published && give(current.published) }));
    }
    record('Unit created', name, `${name} created`, served && nameOf(served.published ?? served.draft));
    setDialog(null);
    go('units', { id });
    showToast('Unit created', `Add an officer so ${name} can clear students.`);
  };

  const renameUnit = (unit: Unit, name: string) => {
    setDialog(null);
    if (name === unit.name) return;
    updateUnit(unit.id, (current) => ({ ...current, name, shortName: name }));
    record('Unit renamed', `${unit.name} to ${name}`, `${unit.name} renamed`);
    showToast('Name saved', `This unit is now called ${name}.`);
  };

  const removeUnit = (unit: Unit) => {
    // Clearances students have begun close with the unit: nothing of theirs waits for review.
    const closing = unit.clearances.filter((clearance) => clearance.unfinished !== undefined);
    const closed = new Set<string>(closing.map((clearance) => clearance.id));
    setUnits((current) => current.filter((other) => other.id !== unit.id));
    setClearances((current) => current.map((clearance) => (closed.has(clearance.id) ? { ...clearance, live: false } : clearance)));
    setData((current) => ({ ...current, submissions: current.submissions.filter((submission) => !closed.has(submission.clearanceId)) }));
    record('Unit removed', unit.name, `${unit.name} removed`, closing.length > 0 ? `Closed ${closing.map((clearance) => clearance.name).join(', ')}` : undefined);
    setDialog(null);
    go('units');
    showToast('Unit removed', `${unit.name} is no longer part of your school.`);
  };

  const saveUnitPermissions = (unit: Unit, permissions: PermissionId[]) => {
    updateUnit(unit.id, (current) => ({
      ...current,
      permissions,
      officers: current.officers.map((officer) => ({ ...officer, permissions: officer.permissions && officer.permissions.filter((id) => permissions.includes(id)) })),
    }));
    record('Permissions changed', unit.name, `${unit.name} permissions changed`);
    setDialog(null);
    showToast('Permissions saved', `Officers in ${unit.name} now have the new permissions.`);
  };

  /** A unit has one lead, so choosing a new one steps the old one down. */
  const asLead = (officers: UnitOfficer[], officerId: string) => officers.map((officer) => ({ ...officer, role: officer.id === officerId ? ('lead' as const) : ('reviewer' as const) }));

  const inviteOfficer = ({ unitId, ...details }: NewOfficer) => {
    const unit = units.find((item) => item.id === unitId);
    if (!unit) return;
    nextId.current += 1;
    const officer: UnitOfficer = { ...details, id: `officer-${nextId.current}`, status: 'invited' };
    updateUnit(unitId, (current) => {
      const officers = [...current.officers, officer];
      return { ...current, officers: officer.role === 'lead' ? asLead(officers, officer.id) : officers };
    });
    record('Officer added', `${officer.name} to ${unit.name}`, `Officer added to ${unit.name}`);
    setDialog(null);
    // Added from the builder's officer picker: choose them there and stay on the clearance.
    if (section === 'builder' && itemId) editDraft(itemId, (draft) => (draft.unitId === unitId ? { ...draft, officerId: officer.id } : draft));
    else go('units', { id: unitId });
    showToast('Invite sent', `${officer.name} can join once they set a password.`);
  };

  const saveOfficerPermissions = (unit: Unit, officer: UnitOfficer, permissions: PermissionId[] | null) => {
    updateUnit(unit.id, (current) => ({ ...current, officers: current.officers.map((other) => (other.id === officer.id ? { ...other, permissions } : other)) }));
    record('Permissions changed', `${officer.name} in ${unit.name}`, `${officer.name}’s permissions changed`);
    setDialog(null);
    showToast('Permissions saved', `Changes apply the next time ${officer.name} opens ClearUs.`);
  };

  const removeOfficer = (unit: Unit, officer: UnitOfficer) => {
    updateUnit(unit.id, (current) => ({ ...current, officers: current.officers.filter((other) => other.id !== officer.id) }));
    record('Officer removed', `${officer.name} from ${unit.name}`, `Officer removed from ${unit.name}`);
    setDialog(null);
    showToast('Officer removed', `${officer.name} no longer reviews for ${unit.name}.`);
  };

  const onOfficerAction = (action: OfficerAction, unit: Unit, officer: UnitOfficer) => {
    if (action === 'lead') {
      updateUnit(unit.id, (current) => ({ ...current, officers: asLead(current.officers, officer.id) }));
      record('Lead reviewer changed', `${officer.name} in ${unit.name}`, `${unit.name} has a new lead reviewer`);
      showToast('Lead reviewer changed', `${officer.name} now leads reviews for ${unit.name}.`);
      return;
    }
    setDialog({ type: action === 'permissions' ? 'officer-permissions' : 'remove-officer', unitId: unit.id, officerId: officer.id });
  };

  const addStudents = (list: ListedStudent[]): StudentRecord[] => {
    // The prefix marks students added in this visit, for the "joined this week" count.
    const added = list.map(newStudent).map((student) => ({ ...student, id: `new-${student.id}` }));
    setData((current) => ({ ...current, students: [...added, ...current.students] }));
    setDialog(null);
    return added;
  };

  const addStudent = (student: ListedStudent) => {
    addStudents([student]);
    record('Student added', student.name, `${student.name} added`, student.matric);
    go('students');
    showToast('Student added', `${student.name} will get an email to set a password.`);
  };

  const importStudents = (list: ListedStudent[]) => {
    addStudents(list);
    record('Students imported', `${plural(list.length, 'student')} from list`, `${plural(list.length, 'student')} imported from list`);
    go('students');
    showToast(`${plural(list.length, 'student')} imported`, 'Each one will get an email to set a password.');
  };

  /* ─── Clearance Builder ─── */

  const updateClearance = (id: string, change: (clearance: BuilderClearance) => BuilderClearance) => setClearances((current) => current.map((clearance) => (clearance.id === id ? change(clearance) : clearance)));
  const editDraft = (id: string, change: (draft: ClearanceContent) => ClearanceContent) => updateClearance(id, (current) => ({ ...current, draft: change(current.draft) }));
  const nameTaken = (name: string) => clearances.some((clearance) => [clearance.draft, clearance.published].some((content) => content?.name.trim().toLowerCase() === name.toLowerCase()));
  // The sample school has every student partway through the clearances it started with.
  const inProgressOn = (clearance: BuilderClearance) => (clearance.completed > 0 ? data.students.length : 0);

  const startClearance = () => {
    const blank = clearances.find(isUntouched) ?? newClearance();
    setClearances((current) => (current.includes(blank) ? current : [...current, blank]));
    setTried((current) => current.filter((id) => id !== blank.id));
    go('builder', { id: blank.id });
  };

  const addStep = (clearance: BuilderClearance) => {
    const added = newStep();
    editDraft(clearance.id, (draft) => ({ ...draft, steps: [...draft.steps, added] }));
    go('builder', { id: clearance.id, step: added.id });
  };

  const deleteStep = (clearance: BuilderClearance, step: BuilderStep) => {
    const { steps } = clearance.draft;
    const next = steps[steps.indexOf(step) + 1] ?? steps[steps.indexOf(step) - 1];
    editDraft(clearance.id, (draft) => ({ ...draft, steps: draft.steps.filter((item) => item.id !== step.id) }));
    setDialog(null);
    go('builder', next ? { id: clearance.id, step: next.id } : { id: clearance.id });
    showToast('Step deleted', `${titleOf(step)} is no longer in ${nameOf(clearance.draft)}.`);
  };

  // A step that was only just added has nothing to lose, so it goes without asking.
  const askDeleteStep = (clearance: BuilderClearance, step: BuilderStep) =>
    step.title.trim() || step.instructions.trim() || step.sample || step.checklist.length || clearance.published?.steps.some((item) => item.id === step.id)
      ? setDialog({ type: 'delete-step', clearanceId: clearance.id, stepId: step.id })
      : deleteStep(clearance, step);

  const reviewClearance = (clearance: BuilderClearance) => {
    const found = findProblems(clearance, clearances, units);
    const first = clearance.draft.steps.find((item) => found.steps[item.id]);
    if (itemId !== clearance.id || first) go('builder', first ? { id: clearance.id, step: first.id } : { id: clearance.id });
    if (found.count === 0) return setDialog({ type: 'publish', clearanceId: clearance.id });
    setTried((current) => [...new Set([...current, clearance.id])]);
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishClearance = (clearance: BuilderClearance, notify: boolean) => {
    const content = tidy(clearance.draft);
    const version = clearance.version + 1;
    const changes = describeChanges(clearance).length;
    updateClearance(clearance.id, (current) => ({
      ...current,
      draft: content,
      published: content,
      live: true,
      version,
      publishedOn: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      publishedAt: Math.max(...clearances.map((item) => item.publishedAt)) + 1,
    }));
    setTried((current) => current.filter((id) => id !== clearance.id));
    record('Clearance published', content.name, `${content.name} published`, `Version ${version} · ${plural(changes, 'change')}`);
    setDialog(null);
    showToast(`${content.name} published`, notify ? 'Students with open steps will be told about the update.' : `Students now see version ${version}.`);
  };

  const unpublishClearance = (clearance: BuilderClearance) => {
    const name = nameOf(clearance.published ?? clearance.draft);
    updateClearance(clearance.id, (current) => ({ ...current, live: false }));
    record('Clearance unpublished', name, `${name} unpublished`, `Version ${clearance.version}`);
    setDialog(null);
    showToast(`${name} unpublished`, 'New students won’t see it until you publish it again.');
  };

  const deleteClearance = (clearance: BuilderClearance) => {
    const name = nameOf(clearance.draft);
    const unlink = (content: ClearanceContent) => (content.opensAfter === clearance.id ? { ...content, opensAfter: undefined } : content);
    setClearances((current) => current.filter((other) => other.id !== clearance.id).map((other) => ({ ...other, draft: unlink(other.draft), published: other.published && unlink(other.published) })));
    record('Clearance deleted', name, `${name} deleted`, 'Draft, never published');
    setDialog(null);
    showToast('Clearance deleted', `${name} and its steps are gone.`);
  };

  const duplicateClearance = (clearance: BuilderClearance, name: string, withDetails: boolean) => {
    const copy = newClearance(copyOf(clearance.draft, name, withDetails));
    setClearances((current) => [...current, copy]);
    record('Clearance duplicated', name, `${name} created`, `Copy of ${nameOf(clearance.draft)}`);
    setDialog(null);
    go('builder', { id: copy.id });
    showToast('Copy created', `${name} is a draft until you publish it.`);
  };

  const discardDraft = (clearance: BuilderClearance) => {
    updateClearance(clearance.id, (current) => ({ ...current, draft: current.published ?? current.draft }));
    setTried((current) => current.filter((id) => id !== clearance.id));
    setDialog(null);
    showToast('Changes discarded', `${nameOf(clearance.published ?? clearance.draft)} is back to version ${clearance.version}.`);
  };

  const onClearanceAction = (action: ClearanceAction, clearance: BuilderClearance) => {
    if (action === 'edit') return go('builder', { id: clearance.id });
    setDialog({ type: action === 'delete' ? 'delete-clearance' : action, clearanceId: clearance.id });
  };

  const logOut = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push(`${authPath(institution.code, 'student', 'signed-out')}?as=staff`);
    }
  };

  const submission = data.submissions.find((item) => item.id === itemId);
  const student = itemId ? studentById(itemId) : undefined;
  const step = submission?.steps.find((item) => item.id === stepId && item.status !== 'not_started');
  const reviewUnit = unitFor(submission?.clearanceId);
  const reviewer: Reviewer = { name: reviewerFor(reviewUnit, submission?.clearanceId)?.name ?? 'No officer yet', clearanceId: submission?.clearanceId ?? 'bursary' };

  const largestUnit = [...units].sort((a, b) => b.officers.length - a.officers.length)[0];
  const openAddOfficer = () => setDialog({ type: 'add-officer', unitId: units.find((unit) => unit.id === itemId)?.id ?? largestUnit?.id ?? '' });

  const studentsHeader = {
    eyebrow: `Registry · ${SESSION_LABEL}`,
    subtitle: 'Every student registered at this school and where they are in their clearances.',
    actions: (
      <>
        <Button variant="outline" onClick={() => setDialog({ type: 'upload' })}>
          Upload student list
        </Button>
        <Button onClick={() => setDialog({ type: 'add-student' })}>Add student</Button>
      </>
    ),
  };

  const renderContent = () => {
    switch (section) {
      case 'queue':
        if (submission && student && step) {
          return (
            <ReviewSubmissionContent
              key={`${submission.id}-${step.id}`}
              profile={reviewer}
              oversightUnit={reviewUnit?.shortName ?? 'unit’s'}
              student={student}
              submission={submission}
              step={step}
              onBack={() => go('queue')}
            />
          );
        }
        if (submission && student) {
          return (
            <ClearanceSessionContent
              key={submission.id}
              profile={reviewer}
              oversightUnit={reviewUnit?.name ?? 'No unit'}
              student={student}
              submission={submission}
              onBack={() => go('queue')}
              onViewStudent={() => go('students', { id: student.id })}
              onReview={(id) => go('queue', { id: submission.id, step: id })}
            />
          );
        }
        return (
          <AdminQueueContent
            key={`queue-${requestedTab}`}
            submissions={data.submissions}
            units={units}
            initialTab={(['waiting', 'overdue', 'returned', 'all'] as QueueTab[]).find((item) => item === requestedTab) ?? 'waiting'}
            studentById={studentById}
            onOpen={(id) => go('queue', { id })}
            onManageUnits={() => go('units')}
          />
        );
      case 'builder': {
        const editing = clearances.find((clearance) => clearance.id === itemId);
        if (editing) {
          return (
            <BuilderEditorContent
              key={editing.id}
              clearance={editing}
              clearances={clearances}
              units={units}
              problems={tried.includes(editing.id) ? findProblems(editing, clearances, units) : null}
              selectedStepId={stepId}
              onSelectStep={(id) => go('builder', { id: editing.id, step: id })}
              onChange={(change) => editDraft(editing.id, change)}
              onAddStep={() => addStep(editing)}
              onDeleteStep={(item) => askDeleteStep(editing, item)}
              onAddOfficer={(unitId) => setDialog({ type: 'add-officer', unitId })}
              onBack={() => go('builder')}
              onDiscard={() => setDialog({ type: 'discard', clearanceId: editing.id })}
              onSave={() => showToast('Draft saved', editing.live ? 'Students still see the published version.' : 'Students won’t see it until you publish.')}
              onPublish={() => reviewClearance(editing)}
            />
          );
        }
        return (
          <BuilderListContent
            key="builder"
            clearances={clearances}
            units={units}
            studentsInProgress={data.students.length}
            onAction={onClearanceAction}
            onNew={startClearance}
            onPreview={() => setDialog({ type: 'student-preview' })}
            onReview={reviewClearance}
            onReorder={(order) => setClearances((current) => [...order, ...current.filter((clearance) => !order.includes(clearance))])}
            onReordered={(clearance) => {
              record('Clearances reordered', nameOf(clearance.draft), 'Clearance order changed');
              showToast('Order saved', 'Students complete clearances in the new order.');
            }}
          />
        );
      }
      case 'units':
        return (
          <UnitsContent
            key="units"
            schoolCode={institution.code}
            units={units}
            selectedId={itemId}
            onSelect={(id) => go('units', { id })}
            onNewUnit={() => setDialog({ type: 'new-unit' })}
            onAddOfficer={openAddOfficer}
            onEditPermissions={(unit) => setDialog({ type: 'unit-permissions', unitId: unit.id })}
            onRename={(unit) => setDialog({ type: 'rename-unit', unitId: unit.id })}
            onRemove={(unit) => setDialog({ type: 'remove-unit', unitId: unit.id })}
            onOfficerAction={onOfficerAction}
          />
        );
      case 'students':
        if (student) {
          return (
            <StudentDetailContent
              viewOnly
              key={student.id}
              profile={reviewer}
              student={student}
              submission={submission}
              reminded={reminded.includes(student.id)}
              onBack={() => go('students')}
              onOpenClearance={() => go('queue', { id: student.id })}
              onReview={(id) => go('queue', { id: student.id, step: id })}
              onRemind={() => setReminded((current) => [...current, student.id])}
            />
          );
        }
        if (data.students.length === 0) {
          return <StudentsEmptyContent {...studentsHeader} onAddStudent={() => setDialog({ type: 'add-student' })} onUploadList={() => setDialog({ type: 'upload' })} />;
        }
        // A changed count means students were just added, so the list restarts with them at the top.
        return <StudentsContent lightEyebrow key={`students-${query}-${data.students.length}`} {...studentsHeader} students={data.students} initialQuery={query} onView={(id) => go('students', { id })} />;
      case 'audit':
        return <AuditLogContent key="audit" entries={data.audit} onOpen={(id) => go('audit', { id })} />;
      case 'settings':
        return (
          <StaffSettingsContent
            admin
            key="settings"
            profile={profile}
            tab={tab}
            onTab={(next) => go('settings', next === 'profile' ? {} : { tab: next })}
            onSaved={showToast}
            onSavePhone={(phone) => setProfile((current) => ({ ...current, phone }))}
          />
        );
      default:
        if (preview === 'loading') return <OverviewSkeleton />;
        if (loadError) return <OverviewError reassurance="Nothing has changed in any unit." onRetry={() => setLoadError(false)} />;
        return (
          <AdminOverviewContent
            key="dashboard"
            greeting={`${greeting}, ${profile.firstName}`}
            school={institution.name}
            counts={counts}
            units={units}
            events={events}
            onOpenAudit={() => go('audit')}
            onOpenBuilder={() => go('builder')}
            onOpenUnits={(id) => go('units', id ? { id } : {})}
            onOpenOverdue={() => go('queue', { tab: 'overdue' })}
            onUploadList={() => {
              go('students');
              setDialog({ type: 'upload' });
            }}
            onAddOfficer={() => {
              go('units');
              openAddOfficer();
            }}
          />
        );
    }
  };

  const closeDialog = () => setDialog(null);
  const emailEnding = `@student.${institution.allowedDomains[0]}`;

  const renderDialog = () => {
    if (!dialog) return null;
    if (dialog.type === 'new-unit') return <NewUnitDialog key="new-unit" units={units} clearances={clearances.filter((clearance) => !isUntouched(clearance)).map(({ id, draft, published }) => ({ id, name: nameOf(published ?? draft) }))} onClose={closeDialog} onCreate={createUnit} />;
    if (dialog.type === 'add-student') return <AddStudentDialog key="add-student" registered={registered} emailEnding={emailEnding} onClose={closeDialog} onAdd={addStudent} />;
    if (dialog.type === 'upload') return <UploadListDialog key="upload" registered={registered} emailEnding={emailEnding} onClose={closeDialog} onImport={importStudents} />;

    if (dialog.type === 'student-preview') return <StudentPreviewDialog key="student-preview" clearances={clearances} units={units} onClose={closeDialog} />;

    if ('clearanceId' in dialog) {
      const clearance = clearances.find((item) => item.id === dialog.clearanceId);
      if (!clearance) return null;
      const shared = { clearance, onClose: closeDialog };
      switch (dialog.type) {
        case 'unpublish':
          return <UnpublishDialog key="unpublish" {...shared} onUnpublish={() => unpublishClearance(clearance)} />;
        case 'delete-clearance':
          return <DeleteClearanceDialog key="delete-clearance" {...shared} inProgress={inProgressOn(clearance)} onDelete={() => deleteClearance(clearance)} onUnpublish={() => unpublishClearance(clearance)} />;
        case 'duplicate':
          return <DuplicateClearanceDialog key="duplicate" {...shared} isTaken={nameTaken} onCreate={(name, withDetails) => duplicateClearance(clearance, name, withDetails)} />;
        case 'publish':
          return <PublishDialog key="publish" {...shared} inProgress={inProgressOn(clearance)} onPublish={(notify) => publishClearance(clearance, notify)} />;
        case 'discard':
          return <DiscardChangesDialog key="discard" {...shared} onDiscard={() => discardDraft(clearance)} />;
        default: {
          const target = clearance.draft.steps.find((item) => item.id === dialog.stepId);
          return target ? <DeleteStepDialog key="delete-step" {...shared} step={target} onDelete={() => deleteStep(clearance, target)} /> : null;
        }
      }
    }

    const unit = 'unitId' in dialog ? units.find((item) => item.id === dialog.unitId) : undefined;
    if (!unit) return null;
    if (dialog.type === 'officer-permissions' || dialog.type === 'remove-officer') {
      const officer = unit.officers.find((item) => item.id === dialog.officerId);
      if (!officer) return null;
      return dialog.type === 'remove-officer' ? (
        <RemoveOfficerDialog key="remove-officer" unit={unit} officer={officer} onClose={closeDialog} onRemove={() => removeOfficer(unit, officer)} />
      ) : (
        <OfficerPermissionsDialog key="officer-permissions" unit={unit} officer={officer} onClose={closeDialog} onSave={(permissions) => saveOfficerPermissions(unit, officer, permissions)} />
      );
    }
    switch (dialog.type) {
      case 'add-officer':
        return <AddOfficerDialog key="add-officer" units={units} unitId={unit.id} domain={institution.allowedDomains[0]} onClose={closeDialog} onInvite={inviteOfficer} />;
      case 'rename-unit':
        return <RenameUnitDialog key="rename-unit" unit={unit} units={units} onClose={closeDialog} onSave={(name) => renameUnit(unit, name)} />;
      case 'remove-unit':
        return <RemoveUnitDialog key="remove-unit" unit={unit} onClose={closeDialog} onRemove={() => removeUnit(unit)} />;
      default:
        return <UnitPermissionsDialog key="unit-permissions" unit={unit} onClose={closeDialog} onSave={(permissions) => saveUnitPermissions(unit, permissions)} />;
    }
  };

  const entry = section === 'audit' ? data.audit.find((item) => item.id === itemId) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen w-full select-text overflow-hidden bg-[#F7FBF8] font-sans text-[#13241A]">
        <StaffSidebar
          admin
          profile={profile}
          activeSection={section}
          queueCount={counts.waiting}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((current) => !current)}
          onNavigate={(next) => go(next)}
          onContactRegistry={() => setContactOpen(true)}
          onLogOut={() => setLogOutOpen(true)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <StaffHeaderBar
            institution={institution}
            notifications={notifications}
            activityName="Audit Log"
            searchStudents={(term) => matchStudents(data.students, term)}
            onMarkAllRead={() => setNotifications((current) => current.map((item) => ({ ...item, unread: false })))}
            onOpenActivity={() => go('audit')}
            onOpenStudent={(id) => go('students', { id })}
            onSeeAllResults={(term) => go('students', { q: term })}
            onHelp={() => setContactOpen(true)}
          />
          <main ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            {renderContent()}
          </main>
        </div>

        <AnimatePresence>{renderDialog()}</AnimatePresence>
        <AnimatePresence>{entry && <AuditEntryDialog key={entry.id} entry={entry} onClose={() => go('audit')} />}</AnimatePresence>
        <LogOutDialog open={logOutOpen} busy={loggingOut} onClose={() => setLogOutOpen(false)} onConfirm={logOut} />
        <ContactRegistryModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        <Toast toast={toast} onDone={() => setToast(null)} />
      </div>
    </MotionConfig>
  );
}
