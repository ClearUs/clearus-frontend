import { parseCsv } from '@/lib/csv';
import { readXlsx } from '@/lib/xlsx';

/** Reads and checks a list of students before anything is imported. */

export const LIST_COLUMNS = ['full name', 'matric number', 'school email', 'department', 'level'] as const;
export const MAX_ROWS = 5000;
export const MAX_BYTES = 5 * 1024 * 1024;

export interface ListedStudent {
  name: string;
  matric: string;
  email: string;
  department: string;
  level: number;
}

export interface ListProblem {
  row: number;
  name: string;
  matric: string;
  problem: string;
}

export interface CheckedList {
  fileName: string;
  fileSize: string;
  rowsRead: number;
  ready: ListedStudent[];
  /** Set when the school's own API checked the file and keeps the rows itself. */
  readyCount?: number;
  alreadyRegistered: number;
  problems: ListProblem[];
}

export interface ListRules {
  registered: Set<string>;
  emailEnding: string;
  /** Full length of a matric number at this school. */
  matricLength: number;
}

/** A reason the whole file was refused, worded for the person uploading it. */
export class ListError extends Error {}

const ALIASES: Record<(typeof LIST_COLUMNS)[number], string[]> = {
  'full name': ['full name', 'name', 'student name'],
  'matric number': ['matric number', 'matric no', 'matric', 'matriculation number'],
  'school email': ['school email', 'email', 'email address', 'student email'],
  department: ['department', 'dept'],
  level: ['level'],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (value: string) => EMAIL.test(value);

const sizeLabel = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

async function readRows(file: File): Promise<string[][]> {
  const type = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  if (type !== 'csv' && type !== 'xlsx') {
    throw new ListError(
      type === 'xls'
        ? 'This is an older Excel file (.xls). Save it as .xlsx or CSV and try again.'
        : `Only CSV and Excel files work. ${type ? `Your file is a ${type.toUpperCase()}. ` : ''}Save it as Excel or CSV and try again.`
    );
  }
  if (file.size > MAX_BYTES) throw new ListError(`This file is ${sizeLabel(file.size)}. The limit is 5 MB. Split it into smaller lists and try again.`);
  try {
    return type === 'csv' ? parseCsv(await file.text()) : await readXlsx(file);
  } catch {
    throw new ListError('The file is damaged or protected with a password. Save a new copy as Excel or CSV and try again.');
  }
}

function problemWith(student: ListedStudent, rules: ListRules, seen: Set<string>): string | null {
  if (!student.name) return 'Full name is missing';
  // Asked first because without a department the row is usually only partly filled in.
  if (!student.department) return 'Department is missing';
  if (!student.matric) return 'Matric number is missing';
  if (student.matric.length < rules.matricLength) return 'Matric number is too short';
  if (seen.has(student.matric)) return 'Matric number is in this list twice';
  if (!student.email) return 'Email is missing';
  if (!isEmail(student.email)) return 'Email is not a valid address';
  if (!student.email.endsWith(rules.emailEnding)) return `Email must end in ${rules.emailEnding}`;
  if (![100, 200, 300, 400, 500, 600].includes(student.level)) return 'Level must be 100–600';
  return null;
}

export async function checkStudentList(file: File, rules: ListRules): Promise<CheckedList> {
  const [header = [], ...body] = await readRows(file);
  const titles = header.map((title) => title.trim().toLowerCase().replace(/[._\s]+/g, ' ').trim());
  const position = LIST_COLUMNS.map((column) => titles.findIndex((title) => ALIASES[column].includes(title)));
  const missing = LIST_COLUMNS.filter((_, index) => position[index] < 0);
  if (missing.length) throw new ListError(`The first row must name every column. Missing: ${missing.join(', ')}. Use our template and try again.`);

  // Row numbers match what the spreadsheet shows, so the first student is on row 2.
  const rows = body.map((cells, index) => ({ row: index + 2, cells })).filter(({ cells }) => cells.some((cell) => cell.trim()));
  if (rows.length === 0) throw new ListError('The file has column names but no students. Add at least one row and try again.');
  if (rows.length > MAX_ROWS) throw new ListError(`This file has ${rows.length.toLocaleString('en-NG')} rows. The limit is 5,000. Split it into smaller lists and try again.`);

  const result: CheckedList = { fileName: file.name, fileSize: sizeLabel(file.size), rowsRead: rows.length, ready: [], alreadyRegistered: 0, problems: [] };
  const seen = new Set<string>();
  for (const { row, cells } of rows) {
    const [name, matric, email, department, level] = position.map((index) => (cells[index] ?? '').trim());
    const student = { name, matric: matric.toUpperCase(), email: email.toLowerCase(), department, level: Number(level.replace(/\s*level$/i, '')) };
    if (rules.registered.has(student.matric)) {
      result.alreadyRegistered += 1;
      continue;
    }
    const problem = problemWith(student, rules, seen);
    if (problem) result.problems.push({ row, name, matric, problem });
    else result.ready.push(student);
    if (student.matric) seen.add(student.matric);
  }
  return result;
}
