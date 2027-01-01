export interface Institution {
  code: string;
  name: string;
  shortName: string;
  domain?: string;
  allowedDomains: string[];
  departments: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'staff';
  schoolCode: string;
  matricNo?: string;
  staffId?: string;
  department: string;
  /** Real accounts: their own picture, or null when there is none. */
  photo?: string | null;
}

export type StaffRole = 'officer' | 'admin';

export type ClearanceId = 'library' | 'department' | 'bursary' | 'student-affairs';

/** What the staff workspace shows about the signed-in member of staff. */
export interface StaffProfile {
  name: string;
  firstName: string;
  title: string;
  unit: string;
  /** Short unit name, as in "Bursary only". */
  unitShort: string;
  role: string;
  staffId: string;
  email: string;
  phone: string;
  avatar?: string;
  /** Clearance the sample officer reviews. Real clearances carry their own name. */
  clearanceId?: ClearanceId;
  /** A real account. Things the API does not have are left out for it. */
  live?: boolean;
}
