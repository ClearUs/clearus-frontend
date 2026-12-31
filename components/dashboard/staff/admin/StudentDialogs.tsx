'use client';

import React, { useRef, useState } from 'react';
import { Alert28Icon, Download16Icon, File20Icon, FileGreen20Icon, Upload24Icon } from '@/components/dashboard/staff/shared/StaffIcons';
import { Button, DialogActions, DialogWindow, Table, TableRow, TextButton } from '@/components/dashboard/staff/shared/StaffUI';
import { Field, SelectField } from '@/components/dashboard/staff/shared/StaffForm';
import { MATRIC_LENGTH } from '@/data/staffAdmin';
import { DEPARTMENTS } from '@/data/staffOfficer';
import { downloadCsv } from '@/lib/csv';
import { LIST_COLUMNS, MAX_BYTES, ListError, checkStudentList, isEmail, type CheckedList, type ListedStudent } from '@/lib/studentList';

const BODY = 'text-[14px] leading-[21px] text-[#5E7165]';

const number = (value: number) => value.toLocaleString('en-NG');

interface StudentDialogProps {
  /** Matric numbers already at this school. */
  registered: Set<string>;
  /** What every student email ends with, including the @. */
  emailEnding: string;
  onClose: () => void;
}

/* ─── One student ─── */

type StudentErrors = Partial<Record<'name' | 'matric' | 'level' | 'email' | 'department', string>>;

/** On a school's own data the departments and levels come from the API, which also checks the student. */
interface LiveStudentForm {
  departments: { value: string; label: string }[];
  levels: string[];
  busy: boolean;
  /** What the API refused about the last try. */
  refused: StudentErrors;
}

export function AddStudentDialog({ registered, emailEnding, onClose, onAdd, live }: Partial<StudentDialogProps> & { onClose: () => void; onAdd: (student: ListedStudent) => void; live?: LiveStudentForm }) {
  const [values, setValues] = useState({ name: '', matric: '', level: '', email: '', department: '' });
  const [ownErrors, setErrors] = useState<StudentErrors>({});
  // Typing in a field clears what was refused about it.
  const [changed, setChanged] = useState<StudentErrors>({});
  const errors: StudentErrors = { ...live?.refused, ...changed, ...ownErrors };

  const set = (key: keyof typeof values) => (value: string) => {
    setValues({ ...values, [key]: value });
    setErrors({ ...ownErrors, [key]: undefined });
    setChanged({ ...changed, [key]: '' });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const student = { name: values.name.trim(), matric: values.matric.trim().toUpperCase(), email: values.email.trim().toLowerCase(), department: values.department, level: Number(values.level) };
    const found: StudentErrors = {};
    if (!student.name) found.name = 'Enter the student’s full name.';
    if (live ? !student.matric : student.matric.length < MATRIC_LENGTH) found.matric = 'Enter the full matric number.';
    else if (registered?.has(student.matric)) found.matric = 'This matric number is already registered.';
    if (!values.level) found.level = 'Select a level.';
    if (live) {
      if (!isEmail(student.email)) found.email = 'Enter the student’s school email.';
    } else if (!isEmail(student.email) || !student.email.endsWith(emailEnding ?? '')) found.email = `Use the school email ending ${emailEnding}.`;
    if (!student.department) found.department = 'Select a department.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setChanged({});
    onAdd(student);
  };

  return (
    <DialogWindow showClose title="Add a student" width={600} top={110} onClose={onClose}>
      <form noValidate onSubmit={submit} className="contents">
        <p className={BODY}>We’ll email them a link to set their password. They can’t change their name, department or level afterwards.</p>
        <Field data-autofocus label="Full name" value={values.name} error={errors.name} onChange={(event) => set('name')(event.target.value)} />
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field label="Matric number" value={values.matric} error={errors.matric} onChange={(event) => set('matric')(event.target.value)} />
          <SelectField
            label="Level"
            placeholder="Select level"
            value={values.level}
            error={errors.level}
            options={(live?.levels ?? ['100', '200', '300', '400', '500', '600']).map((level) => ({ value: level, label: `${level} level` }))}
            onChange={set('level')}
          />
        </div>
        <Field type="email" label="School email" value={values.email} error={errors.email} onChange={(event) => set('email')(event.target.value)} />
        <SelectField label="Department" placeholder="Select department" value={values.department} error={errors.department} options={live?.departments ?? DEPARTMENTS.map((name) => ({ value: name, label: name }))} onChange={set('department')} />
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={live?.busy}>
            Add student
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

/** For a student who has not joined, because the invitation went to a wrong address. */
export function CorrectEmailDialog({ name, email, busy, refused, onClose, onSave }: { name: string; email: string; busy: boolean; refused?: string; onClose: () => void; onSave: (email: string) => void }) {
  const [value, setValue] = useState(email);
  const [error, setError] = useState<string>();
  const [dirty, setDirty] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const address = value.trim().toLowerCase();
    if (!isEmail(address)) return setError('Enter the student’s school email.');
    if (address === email.toLowerCase()) return setError('This is the email we already have.');
    setDirty(false);
    onSave(address);
  };

  return (
    <DialogWindow showClose title="Correct email" top={190} onClose={onClose}>
      <form noValidate onSubmit={submit} className="contents">
        <p className={BODY}>{name} has not joined yet. We’ll send a new invitation to the address you save here.</p>
        <Field
          data-autofocus
          type="email"
          label="School email"
          value={value}
          error={error ?? (dirty ? undefined : refused)}
          onChange={(event) => {
            setValue(event.target.value);
            setError(undefined);
            setDirty(true);
          }}
        />
        <DialogActions>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            Save and send
          </Button>
        </DialogActions>
      </form>
    </DialogWindow>
  );
}

/* ─── A whole list ─── */

const STEPS = ['Choose file', 'Check', 'Import'];

function Steps({ current }: { current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-2">
      {STEPS.map((label, index) => (
        <li key={label} aria-current={index === current ? 'step' : undefined} className="flex items-center gap-2">
          {index > 0 && <span aria-hidden="true" className="h-px w-6 bg-[#C9D8CE]" />}
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-semibold leading-[15px] ${index <= current ? 'bg-[#16A34A] text-white' : 'border border-[#C9D8CE] bg-[#F7FBF8] text-[#5E7165]'}`}>{index + 1}</span>
          <span className={`text-[13px] leading-4 ${index === current ? 'font-semibold text-[#13241A]' : 'font-medium text-[#5E7165]'}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

const PROBLEM_COLUMNS = [
  { label: 'Row', width: 60 },
  { label: 'Name', width: 190 },
  { label: 'Matric', width: 130 },
  { label: 'Problem', width: 234 },
];

/** On a school's own data the API reads the file, both to check it and to import it. */
interface LiveList {
  busy: boolean;
  check: (file: File) => Promise<CheckedList>;
  explain: (error: unknown) => string;
  onImport: (file: File) => void;
}

export function UploadListDialog({ registered, emailEnding, onClose, onImport, live }: Partial<StudentDialogProps> & { onClose: () => void; onImport?: (students: ListedStudent[]) => void; live?: LiveList }) {
  const chosen = useRef<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<CheckedList | null>(null);
  const [checking, setChecking] = useState(false);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [refused, setRefused] = useState<{ fileName: string; reason: string } | null>(null);

  const read = async (file?: File) => {
    if (!file || reading) return;
    setReading(true);
    setRefused(null);
    try {
      chosen.current = file;
      if (live && file.size > MAX_BYTES) throw new ListError('This file is over 5 MB. Split it into smaller lists and try again.');
      setList(await (live ? live.check(file) : checkStudentList(file, { registered: registered ?? new Set(), emailEnding: emailEnding ?? '', matricLength: MATRIC_LENGTH })));
      setChecking(true);
    } catch (error) {
      setList(null);
      setChecking(false);
      setRefused({ fileName: file.name, reason: error instanceof ListError ? error.message : live ? live.explain(error) : 'Something went wrong while reading it. Try again.' });
    } finally {
      setReading(false);
    }
  };

  const pick = () => input.current?.click();

  const fileInput = (
    <input
      ref={input}
      type="file"
      accept=".csv,.xlsx"
      aria-label="Student list file"
      tabIndex={-1}
      className="hidden"
      onChange={(event) => {
        void read(event.target.files?.[0]);
        // Clearing it lets the same file be chosen again after it is fixed.
        event.target.value = '';
      }}
    />
  );

  if (checking && list) {
    const { ready, problems, alreadyRegistered } = list;
    const count = list.readyCount ?? ready.length;
    const totals = [
      { value: count, label: 'Ready to import', bad: false },
      { value: alreadyRegistered, label: 'Already registered, will be skipped', bad: false },
      { value: problems.length, label: 'Have errors, will not be imported', bad: problems.length > 0 },
    ];
    return (
      <DialogWindow showClose title="Check your list" width={720} top={80} onClose={onClose}>
        {fileInput}
        <Steps current={1} />
        <div className="flex min-h-16 items-center gap-3 rounded-xl border border-[#E2EBE5] p-3.5">
          <File20Icon className="shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-[14px] font-semibold leading-[17px] text-[#13241A]">{list.fileName}</p>
            <p className="text-[12px] leading-[15px] text-[#5E7165]">
              {number(list.rowsRead)} rows read · {list.fileSize}
            </p>
          </div>
          <TextButton className="shrink-0 text-[13px] leading-4" onClick={pick}>
            Replace file
          </TextButton>
        </div>
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
          {totals.map((item) => (
            <div key={item.label} className={`flex flex-col gap-0.5 rounded-xl p-3.5 ${item.bad ? 'bg-[#FEE4E2]' : 'bg-[#F0FDF4]'}`}>
              <p className={`font-jakarta text-[24px] font-extrabold leading-[30px] ${item.bad ? 'text-[#B42318]' : 'text-[#15803D]'}`}>{number(item.value)}</p>
              <p className="text-[12px] leading-[17px] text-[#33463A]">{item.label}</p>
            </div>
          ))}
        </div>
        {problems.length > 0 && (
          <>
            <h3 className="text-[14px] font-semibold leading-[17px] text-[#13241A]">Rows with errors</h3>
            <div className="shrink-0 overflow-hidden rounded-2xl border border-[#E2EBE5]">
              <Table label="Rows with errors" columns={PROBLEM_COLUMNS}>
                {problems.slice(0, 4).map((item) => (
                  <TableRow key={item.row} columns={PROBLEM_COLUMNS} className="h-[37px] text-[13px] leading-4 text-[#33463A]">
                    <span role="cell">{item.row}</span>
                    <span role="cell" className="truncate pr-3">
                      {item.name || '—'}
                    </span>
                    <span role="cell" className="truncate pr-3">
                      {item.matric || '—'}
                    </span>
                    <span role="cell" className="truncate text-[#B42318]" title={item.problem}>
                      {item.problem}
                    </span>
                  </TableRow>
                ))}
              </Table>
            </div>
            <TextButton
              className="flex w-fit items-center gap-2 text-[13px] leading-4"
              onClick={() =>
                downloadCsv('student-list-errors.csv', [['Row', 'Name', 'Matric number', 'Problem'], ...problems.map((item) => [String(item.row), item.name, item.matric, item.problem])])
              }
            >
              <Download16Icon />
              Download {problems.length === 1 ? 'the error' : `all ${number(problems.length)} errors`} as CSV
            </TextButton>
          </>
        )}
        <DialogActions>
          <Button variant="outline" onClick={() => setChecking(false)}>
            Back
          </Button>
          <Button disabled={count === 0 || live?.busy} onClick={() => (live ? chosen.current && live.onImport(chosen.current) : onImport?.(ready))}>
            Import {number(count)} {count === 1 ? 'student' : 'students'}
          </Button>
        </DialogActions>
      </DialogWindow>
    );
  }

  return (
    <DialogWindow showClose title="Upload student list" width={600} top={refused ? 150 : 120} onClose={onClose}>
      {fileInput}
      <p className={BODY}>Add many students at once. They get an email to set their password.</p>
      <Steps current={0} />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void read(event.dataTransfer.files[0]);
        }}
        className={`flex flex-col items-center gap-2.5 rounded-2xl border-[1.5px] border-dashed px-4 text-center transition-colors ${
          refused ? 'border-[#B42318] bg-[#FEE4E2] py-7' : `border-[#16A34A] py-9 ${dragging ? 'bg-[#DCFCE7]' : 'bg-[#F7FBF8]'}`
        }`}
      >
        {refused ? (
          <>
            <Alert28Icon />
            <p role="alert" className="max-w-full break-words text-[15px] font-semibold leading-[18px] text-[#B42318]">
              We couldn’t read {refused.fileName}
            </p>
            <p className="-mx-4 text-[13px] leading-[19px] text-[#33463A]">{refused.reason}</p>
            <Button variant="outline" onClick={pick}>
              Choose another file
            </Button>
          </>
        ) : (
          <>
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F0FDF4]">
              <Upload24Icon />
            </span>
            <p aria-live="polite" className="text-[15px] font-semibold leading-[18px] text-[#13241A]">
              {reading ? 'Reading your file…' : 'Drag a file here or choose from your computer'}
            </p>
            <p className="text-[13px] leading-4 text-[#5E7165]">CSV or Excel · up to 5,000 rows · max 5 MB</p>
            <Button variant="outline" disabled={reading} onClick={pick}>
              Choose file
            </Button>
          </>
        )}
      </div>
      {!refused && (
        <div className="flex items-center gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
          <FileGreen20Icon className="shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[14px] font-semibold leading-[17px] text-[#13241A]">Use our template</p>
            <p className="text-[12px] leading-[15px] text-[#33463A]">Columns: {LIST_COLUMNS.join(', ')}</p>
          </div>
          <TextButton className="shrink-0 text-[13px] leading-4" aria-label="Download the template" onClick={() => downloadCsv('student-list-template.csv', [LIST_COLUMNS.map((column) => column[0].toUpperCase() + column.slice(1))])}>
            Download
          </TextButton>
        </div>
      )}
      <DialogActions>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        {/* Goes back to a list that was already read; without one it asks for a file. */}
        <Button disabled={reading} onClick={() => (list ? setChecking(true) : pick())}>
          Continue
        </Button>
      </DialogActions>
    </DialogWindow>
  );
}
