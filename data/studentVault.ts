import { fullDate, type ClearanceItem, type StudentState } from '@/data/studentClearances';

export interface VaultDocument {
  id: string;
  /** Title chosen by the student; the file name is shown when there is none. */
  title?: string;
  fileName: string;
  type: string;
  size: string;
  sizeBytes: number;
  /** "13 Oct 2026, 11:05" */
  uploadedAt: string;
  /** The clearance it was sent for, or "Student record". */
  usedIn: string;
  status: 'approved' | 'in_review' | 'returned' | 'stored';
  pages?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  /** Where the stored file is, when it comes from the API. */
  url?: string;
}

export const documentName = (document: VaultDocument) => document.title ?? document.fileName;
export const uploadedDay = (document: VaultDocument) => document.uploadedAt.split(',')[0];

const LIBRARY_SLIP: VaultDocument = {
  id: 'library-slip',
  fileName: 'Library_Clearance_Slip.pdf',
  type: 'PDF',
  size: '1.2 MB',
  sizeBytes: 1258291,
  uploadedAt: '7 Oct 2026, 09:30',
  usedIn: 'Library Clearance',
  status: 'approved',
  pages: '1 page',
  reviewedBy: 'Librarian Musa',
  reviewedAt: '8 Oct 2026, 10:15',
};

const HANDOVER_FORM: VaultDocument = {
  id: 'handover-form',
  fileName: 'Dept_Handover_Form_V2.pdf',
  type: 'PDF',
  size: '866 KB',
  sizeBytes: 886784,
  uploadedAt: '13 Oct 2026, 11:05',
  usedIn: 'Department Clearance',
  status: 'approved',
  pages: '2 pages',
  reviewedBy: 'Head of Department',
  reviewedAt: '14 Oct 2026, 16:40',
};

const PASSPORT: VaultDocument = {
  id: 'passport-photograph',
  fileName: 'Passport_Photograph.jpg',
  type: 'JPG',
  size: '340 KB',
  sizeBytes: 348160,
  uploadedAt: '19 Oct 2026, 15:20',
  usedIn: 'Student record',
  status: 'in_review',
};

const sizeInBytes = (size: string) => parseFloat(size) * (size.endsWith('MB') ? 1048576 : 1024);

/** The file attached to a clearance step, for steps whose file is not listed in the vault. */
export function stepDocuments(clearances: ClearanceItem[]): VaultDocument[] {
  return clearances.flatMap((clearance) =>
    clearance.steps
      .filter((step) => step.fileName && step.fileMeta)
      .map((step) => {
        const [type, size] = step.fileMeta!.split(' · ');
        return {
          id: step.id,
          fileName: step.fileName!,
          type,
          size,
          sizeBytes: sizeInBytes(size),
          uploadedAt: fullDate(step.uploadedOn ?? ''),
          usedIn: clearance.title,
          status: step.status === 'closed' ? 'stored' : step.status === 'approved' || step.status === 'returned' ? step.status : 'in_review',
          reviewedBy: step.approvedOn || step.returned ? clearance.officer : undefined,
          reviewedAt: step.approvedOn ? fullDate(step.approvedOn) : step.returned ? fullDate(step.returned.date) : undefined,
        };
      })
  );
}

export function vaultFor(state: StudentState, clearances: ClearanceItem[]): VaultDocument[] {
  if (state === 'not-started' || state === 'hold' || state === 'not-open' || state === 'offline' || state === 'loading') return [];
  const files = stepDocuments(clearances);
  if (state === 'returned') return [LIBRARY_SLIP, ...files.filter((file) => file.id === 'handover-form')];
  if (state === 'in-review') return [LIBRARY_SLIP, HANDOVER_FORM, ...files.filter((file) => file.usedIn === 'Bursary Clearance')];
  if (state === 'unit-closed') return [LIBRARY_SLIP, HANDOVER_FORM, PASSPORT, ...files.filter((file) => file.usedIn === 'Bursary Clearance')];
  if (state === 'cleared') return [LIBRARY_SLIP, HANDOVER_FORM, ...files.filter((file) => !['library-slip', 'handover-form'].includes(file.id))];
  return [LIBRARY_SLIP, HANDOVER_FORM, PASSPORT];
}

export const VAULT_LIMIT_BYTES = 20 * 1048576;

export const formatBytes = (bytes: number) =>
  bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
