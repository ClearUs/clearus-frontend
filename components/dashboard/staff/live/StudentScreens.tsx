'use client';

import React, { useState } from 'react';
import { ALL_STUDENTS, STUDENTS_PAGE_SIZE, StudentDetailContent, StudentsView } from '@/components/dashboard/staff/officer/StudentsContent';
import { Loaded, type Workspace } from '@/components/dashboard/staff/live/StaffShell';
import { readPlaces, readStudent, readStudents, remindStudent, type StudentDetail } from '@/lib/live/staff';
import { useResource } from '@/lib/live/useResource';
import { useSettled } from '@/lib/live/useSettled';

interface LiveStudentsProps {
  workspace: Workspace;
  eyebrow: string;
  subtitle: string;
  actions?: React.ReactNode;
  lightEyebrow?: boolean;
  /** Shown in place of the list while the school has no students at all. */
  whenEmpty?: React.ReactNode;
}

export function LiveStudents({ workspace, whenEmpty, ...view }: LiveStudentsProps) {
  const [filters, setFilters] = useState({ ...ALL_STUDENTS, query: workspace.query });
  const { department, level, status, page } = filters;
  const search = useSettled(filters.query);
  const places = useResource('places', readPlaces);
  const list = useResource(`students?${JSON.stringify([search, department, level, status, page])}`, (signal) => readStudents({ search, department, level, status, page: page + 1, page_size: STUDENTS_PAGE_SIZE }, signal));
  const unfiltered = !search.trim() && department === 'all' && level === 'all' && status === 'all';

  return (
    <Loaded resource={list} what="your students">
      {({ rows, total }) =>
        whenEmpty && unfiltered && total === 0 && !list.loading ? (
          whenEmpty
        ) : (
          <StudentsView
            {...view}
            filters={filters}
            onFilters={setFilters}
            departments={places.data?.departments ?? []}
            levels={places.data?.levels ?? []}
            rows={rows}
            total={total}
            busy={list.loading}
            onView={(id) => workspace.go('students', { id })}
          />
        )
      }
    </Loaded>
  );
}

interface LiveStudentProps {
  workspace: Workspace;
  id: string;
  /** Buttons beside "Send reminder". */
  actions?: (detail: StudentDetail, reload: () => void) => React.ReactNode;
}

export function LiveStudent({ workspace, id, actions }: LiveStudentProps) {
  const { admin, go, profile, notify, failed } = workspace;
  const [busy, setBusy] = useState(false);
  const resource = useResource(`student/${id}`, (signal) => readStudent(id, admin, signal));

  const remind = async (name: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await remindStudent(id);
      notify('Reminder sent', `${name} will get an email with their open steps.`);
    } catch (error) {
      failed('The reminder was not sent')(error);
    } finally {
      setBusy(false);
      resource.reload();
    }
  };

  return (
    <Loaded resource={resource} what="this student">
      {(detail) => (
        <StudentDetailContent
          profile={profile}
          viewOnly={admin}
          student={detail.student}
          detail={detail}
          busy={busy}
          reminded={detail.reminder.nextAllowedAt !== null}
          actions={actions?.(detail, resource.reload)}
          onBack={() => go('students')}
          onOpenClearance={(clearance) => go('queue', { id: clearance.sessionId })}
          onReview={(step, clearance) => go('queue', { id: clearance.sessionId, step })}
          onRemind={() => remind(detail.student.name)}
        />
      )}
    </Loaded>
  );
}
