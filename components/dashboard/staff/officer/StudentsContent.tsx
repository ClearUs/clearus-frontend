'use client';

import React, { useState } from 'react';
import { Lock18Icon, Search28Icon, SearchFieldIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, Card, CardTitle, Cell, Chip, PageBody, PageHeader, Pager, Select, StudentCell, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { BackLink, STEP_TEXT, StepDot, StudentHeader, clearanceChip } from '@/components/dashboard/staff/officer/StepParts';
import { ReminderDialog } from '@/components/dashboard/staff/officer/OfficerDialogs';
import {
  DEPARTMENTS,
  STEP_STATUS_LABEL,
  STUDENT_STATUS_CHIP,
  clearancesFor,
  historyFor,
  type Reviewer,
  type StudentRecord,
  type StudentClearance,
  type StudentStatus,
  type Submission,
} from '@/data/staffOfficer';

export const STUDENTS_PAGE_SIZE = 8;

const COLUMNS = [
  { label: 'Student', width: 260 },
  { label: 'Department', width: 210 },
  { label: 'Level', width: 70 },
  { label: 'Clearances', width: 150 },
  { label: 'Status', width: 130 },
  { label: '', width: 80 },
];

export function matchStudents(students: StudentRecord[], query: string) {
  const term = query.trim().toLowerCase();
  return term ? students.filter((student) => student.name.toLowerCase().includes(term) || student.matric.includes(term)) : students;
}

interface StudentsContentProps {
  eyebrow: string;
  subtitle: string;
  actions?: React.ReactNode;
  /** The admin header has a lighter eyebrow. */
  lightEyebrow?: boolean;
  students: StudentRecord[];
  initialQuery: string;
  onView: (id: string) => void;
}

export interface StudentFilters {
  query: string;
  /** A department's name or id, or "all". */
  department: string;
  level: string;
  status: StudentStatus | 'all';
  page: number;
}

export const ALL_STUDENTS: StudentFilters = { query: '', department: 'all', level: 'all', status: 'all', page: 0 };

/** The sample list: every student is here, so it is filtered on the page. */
export default function StudentsContent({ students, initialQuery, ...view }: StudentsContentProps) {
  const [filters, setFilters] = useState({ ...ALL_STUDENTS, query: initialQuery });
  const { query, department, level, status, page } = filters;

  const rows = matchStudents(students, query).filter(
    (student) =>
      (department === 'all' || student.department === department) &&
      (level === 'all' || String(student.level) === level) &&
      (status === 'all' || student.status === status)
  );

  return (
    <StudentsView
      {...view}
      filters={filters}
      onFilters={setFilters}
      departments={DEPARTMENTS.map((name) => ({ value: name, label: name }))}
      levels={['400', '500']}
      rows={rows.slice(page * STUDENTS_PAGE_SIZE, (page + 1) * STUDENTS_PAGE_SIZE)}
      total={rows.length}
    />
  );
}

interface StudentsViewProps extends Omit<StudentsContentProps, 'students' | 'initialQuery'> {
  filters: StudentFilters;
  onFilters: (filters: StudentFilters) => void;
  departments: { value: string; label: string }[];
  levels: string[];
  rows: StudentRecord[];
  total: number;
  /** New rows are on their way. */
  busy?: boolean;
}

export function StudentsView({ eyebrow, subtitle, actions, lightEyebrow, onView, filters, onFilters, departments, levels, rows, total, busy }: StudentsViewProps) {
  const { query, department, level, status, page } = filters;
  const change = (next: Partial<StudentFilters>) => onFilters({ ...filters, page: 0, ...next });

  return (
    <PageBody inset="wide" className="gap-6">
      <div className={lightEyebrow ? '' : 'lg:min-h-[100px]'}>
        <PageHeader strongEyebrow={!lightEyebrow} tallEyebrow eyebrow={eyebrow} title="Students" subtitle={subtitle} actions={actions} />
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-[42px] w-full max-w-[320px] items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-4 transition-colors focus-within:border-[#C9D8CE]">
            <SearchFieldIcon className="shrink-0" />
            <span className="sr-only">Search name or matric number</span>
            <input
              type="search"
              value={query}
              placeholder="Search name or matric number"
              onChange={(event) => change({ query: event.target.value })}
              className="w-full min-w-0 bg-transparent text-[14px] font-medium leading-[22px] text-[#13241A] caret-[#15803D] outline-none placeholder:font-normal placeholder:text-[#8A9A90] [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          <Select label="Department" value={department} onChange={(value) => change({ department: value })} options={[{ value: 'all', label: 'All departments' }, ...departments]} />
          <Select
            label="Level"
            value={level}
            onChange={(value) => change({ level: value })}
            options={[
              { value: 'all', label: 'All levels' },
              ...levels.map((value) => ({ value, label: value })),
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(value) => change({ status: value })}
            options={[
              { value: 'all', label: 'All statuses' },
              ...(Object.keys(STUDENT_STATUS_CHIP) as StudentStatus[]).map((value) => ({ value, label: STUDENT_STATUS_CHIP[value].label })),
            ]}
          />
        </div>

        <Card className={`overflow-hidden transition-opacity ${busy ? 'opacity-60' : ''}`}>
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3.5 px-5 py-20 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F0FDF4]">
                <Search28Icon />
              </span>
              <h2 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.12px] text-[#13241A]">
                {query.trim() ? `No student matches “${query.trim()}”` : 'No student matches these filters'}
              </h2>
              <p className="max-w-[440px] text-[15px] leading-[22px] text-[#5E7165]">
                Check the spelling or try the matric number. Students only appear here after they register or are added from your list.
              </p>
              <Button variant="outline" onClick={() => onFilters(ALL_STUDENTS)}>
                Clear search
              </Button>
            </div>
          ) : (
            <>
              <Table label="Students" columns={COLUMNS}>
                {rows.map((student) => {
                  const chip = STUDENT_STATUS_CHIP[student.status];
                  return (
                    <TableRow key={student.id} columns={COLUMNS} className="h-[65px]">
                      <StudentCell name={student.name} matric={student.matric} src={student.avatar} />
                      <Cell>
                        <span className="text-[13px] leading-4 text-[#33463A]">{student.department}</span>
                      </Cell>
                      <Cell>
                        <span className="text-[13px] leading-4 text-[#33463A]">{student.level}</span>
                      </Cell>
                      <Cell className="gap-2">
                        <span aria-hidden="true" className="h-2 w-[60px] overflow-hidden rounded-full bg-[#DCFCE7]">
                          <span style={{ width: Math.max(2, (student.total ? student.done / student.total : 0) * 60) }} className="block h-full rounded-full bg-[#16A34A]" />
                        </span>
                        <span className="text-[12px] leading-[15px] text-[#33463A]">
                          {student.done} of {student.total}
                        </span>
                      </Cell>
                      <Cell>
                        <Chip tone={chip.tone}>{chip.label}</Chip>
                      </Cell>
                      <Cell className="justify-end">
                        <TextButton className="text-[13px] leading-4" aria-label={`View ${student.name}`} onClick={() => onView(student.id)}>
                          View
                        </TextButton>
                      </Cell>
                    </TableRow>
                  );
                })}
              </Table>
              <Pager page={page} pageSize={STUDENTS_PAGE_SIZE} total={total} noun="students" onPage={(next) => change({ page: next })} />
            </>
          )}
        </Card>
      </div>
    </PageBody>
  );
}

/* ─── One student ─── */

interface StudentDetailContentProps {
  profile: Reviewer;
  /** Admins open the same page but cannot review from it. */
  viewOnly?: boolean;
  student: StudentRecord;
  submission?: Submission;
  reminded: boolean;
  onBack: () => void;
  onOpenClearance: (clearance: StudentClearance) => void;
  onReview: (stepId: string, clearance: StudentClearance) => void;
  onRemind: () => void;
  /** A real student's record, read from the API. */
  detail?: {
    clearances: StudentClearance[];
    history: { id: string; title: string; detail: string }[];
    reminder: { title: string; body: string; openSteps: number; canSend: boolean };
  };
  busy?: boolean;
  /** Shown beside "Send reminder". */
  actions?: React.ReactNode;
}

export function StudentDetailContent({ profile, viewOnly, student, submission, reminded, onBack, onOpenClearance, onReview, onRemind, detail, busy, actions }: StudentDetailContentProps) {
  const [reminderOpen, setReminderOpen] = useState(false);
  const clearances = detail?.clearances ?? clearancesFor(student, profile, submission);
  const steps = clearances.flatMap((clearance) => clearance.steps);
  const isOpen = (step: { status: string }) => step.status !== 'approved';
  const openSteps = detail?.reminder.openSteps ?? steps.filter(isOpen).length;
  const canRemind = detail ? detail.reminder.canSend : !reminded && openSteps > 0;
  const history = detail?.history ?? historyFor(student, profile, submission).map((event) => ({ id: event.title, ...event }));

  return (
    <PageBody inset="wide" className="gap-6">
      <BackLink onClick={onBack}>Back to Students</BackLink>
      <StudentHeader
        student={student}
        chip={clearanceChip(steps)}
        action={
          <div className="flex flex-wrap gap-3">
            {actions}
            <Button variant="outline" disabled={!canRemind || busy} title={reminded ? 'Already reminded in the last 24 hours' : undefined} onClick={() => setReminderOpen(true)}>
              Send reminder
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <h2 className="font-jakarta text-[20px] font-bold leading-[25px] text-[#13241A]">Clearances</h2>
          {clearances.map((clearance) => {
            const own = clearance.own ?? clearance.id === profile.clearanceId;
            const chip = clearanceChip(clearance.steps);
            const needsReview = own && clearance.steps.some((step) => step.status === 'in_review');
            return (
              <Card key={clearance.id} className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EBE5] p-[18px]">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">{clearance.name}</h3>
                    <p className="text-[12px] leading-[15px] text-[#5E7165]">Reviewing officer: {clearance.officer}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Chip tone={chip.tone}>{chip.label}</Chip>
                    {needsReview && (
                      <Button variant="outline" onClick={() => onOpenClearance(clearance)}>
                        {viewOnly ? 'View clearance' : 'Review clearance'}
                      </Button>
                    )}
                  </div>
                </div>
                {clearance.steps.map((step) => {
                  const canReview = own && step.status === 'in_review';
                  return (
                    <div key={step.id} className={`flex items-center gap-3 border-b border-[#E2EBE5] px-[18px] last:border-b-0 ${canReview ? 'h-[67px]' : 'min-h-[45px] py-3'}`}>
                      <StepDot status={step.status} />
                      <span className="min-w-0 flex-1 text-[14px] font-medium leading-[17px] text-[#13241A]">{step.title}</span>
                      <span className={`shrink-0 text-[13px] leading-4 ${STEP_TEXT[step.status]}`}>{STEP_STATUS_LABEL[step.status]}</span>
                      {canReview && (
                        <Button variant="outline" onClick={() => onReview(step.id, clearance)}>
                          {viewOnly ? 'View' : 'Review'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </Card>
            );
          })}
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 xl:w-[360px]">
          <Card className="flex flex-col gap-3.5 p-5">
            <CardTitle>History</CardTitle>
            {history.map((event) => (
              <div key={event.id} className="flex gap-3">
                <span aria-hidden="true" className="mt-[5px] h-2 w-2 shrink-0 rounded-full bg-[#16A34A]" />
                <div className="flex flex-col gap-px">
                  <p className="text-[13px] font-medium leading-4 text-[#13241A]">{event.title}</p>
                  <p className="text-[12px] leading-[15px] text-[#5E7165]">{event.detail}</p>
                </div>
              </div>
            ))}
          </Card>
          <div className="flex gap-2.5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <Lock18Icon className="shrink-0" />
            <p className="text-[12px] leading-[18px] text-[#33463A]">
              {viewOnly ? '' : 'Staff can see progress and submitted documents for their own unit only. '}Name, department and level are locked.
            </p>
          </div>
        </div>
      </div>

      <ReminderDialog
        open={reminderOpen}
        student={student}
        openSteps={openSteps}
        preview={detail?.reminder}
        busy={busy}
        clearanceNames={clearances.filter((clearance) => clearance.steps.some(isOpen)).map((clearance) => clearance.name)}
        onClose={() => setReminderOpen(false)}
        onSend={() => {
          setReminderOpen(false);
          onRemind();
        }}
      />
    </PageBody>
  );
}
