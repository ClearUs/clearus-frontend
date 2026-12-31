import { cookies } from 'next/headers';
import { forbidden, redirect, unauthorized } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { signInPath } from '@/lib/returnTo';
import { isDevMode, TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { PROFILE_COOKIE, RETURNING_COOKIE, type SessionProfile } from '@/lib/sessionCookies';
import type { StaffRole, User } from '@/types';

export type AppRole = User['role'];

const ROLE_COOKIE = 'cu_role';
const STAFF_ROLE_COOKIE = 'cu_staff_role';

export async function getSessionRole(): Promise<AppRole | null> {
  const store = await cookies();
  const value = store.get(ROLE_COOKIE)?.value;
  if (value === 'student' || value === 'staff') return value;
  // If temporary demo mode is enabled, supply student role for unauthenticated presentation
  if (TEMPORARY_PRESENTATION_DEMO_MODE) return 'student';
  return null;
}

/**
 * Which staff workspace to open. Anything other than an explicit admin value
 * is treated as an officer. This only picks the screens: the cookie can be
 * edited in the browser, so the API must check admin rights itself.
 */
export async function getStaffRole(): Promise<StaffRole> {
  const store = await cookies();
  return store.get(STAFF_ROLE_COOKIE)?.value === 'admin' ? 'admin' : 'officer';
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get('cu_access')?.value ?? null;
}

async function getSessionProfile(): Promise<SessionProfile> {
  try {
    return JSON.parse((await cookies()).get(PROFILE_COOKIE)?.value ?? '{}');
  } catch {
    return {};
  }
}

export async function getCurrentUser(schoolCode: string): Promise<User | null> {
  const role = await getSessionRole();
  if (!role) return null;

  const store = await cookies();
  const email = store.get('cu_email')?.value;
  const userId = store.get('cu_user_id')?.value;

  const code = schoolCode.toUpperCase();
  const institution = getInstitutionByCode(schoolCode);
  const fallbackDomain = institution?.allowedDomains[0] ?? 'university.edu.ng';
  const fallbackDept = institution?.departments[0] ?? 'Computer Science';

  const profile = await getSessionProfile();
  const displayName = profile.name ?? (email ? email.split('@')[0] : undefined);

  // If presentation demo mode is active and user is unauthenticated, supply presentation demo user
  if (TEMPORARY_PRESENTATION_DEMO_MODE && !email && !userId) {
    if (role === 'student') {
      return {
        id: `DEMO/${code}/2020/0042`,
        name: 'Chinedu Okafor Johnpaul',
        email: `chinedu.okafor@${fallbackDomain}`,
        role: 'student',
        schoolCode: code,
        matricNo: `${code}/2020/123456`,
        department: fallbackDept,
      };
    }
  }

  if (role === 'student') {
    return {
      id: userId || `STUDENT/${code}/0000`,
      name: displayName ?? 'Student',
      email: email ?? `student@${fallbackDomain}`,
      role: 'student',
      schoolCode: code,
      // The student's record fills these in once it is read.
      matricNo: profile.matricNo ?? (TEMPORARY_PRESENTATION_DEMO_MODE ? `${code}/CS/20/0000` : ''),
      department: TEMPORARY_PRESENTATION_DEMO_MODE ? fallbackDept : '',
    };
  }

  return {
    id: userId ? `STAFF/${code}/${userId.slice(0, 8)}` : `STAFF/${code}/0000`,
    name: displayName ?? 'Staff',
    email: email ?? `officer@${fallbackDomain}`,
    role: 'staff',
    schoolCode: code,
    staffId: userId ? `STAFF/${code}/${userId.slice(0, 8)}` : `STAFF/${code}/0000`,
    department: profile.unit ?? (TEMPORARY_PRESENTATION_DEMO_MODE ? fallbackDept : ''),
  };
}

/** Lets only this role in. `asked` is the page's query, so signing in can lead back to it. */
export async function requireRole(schoolCode: string, role: AppRole, asked?: Record<string, string | string[] | undefined>): Promise<User> {
  const user = await getCurrentUser(schoolCode);
  if (!user) {
    if (TEMPORARY_PRESENTATION_DEMO_MODE || isDevMode()) {
      const code = schoolCode.toUpperCase();
      const institution = getInstitutionByCode(schoolCode);
      const fallbackDept = institution?.departments[0] ?? 'Computer Science';
      return {
        id: `DEMO/${code}/2020/0042`,
        name: 'Chinedu Okafor Johnpaul',
        email: `chinedu.okafor@${institution?.allowedDomains[0] ?? 'youruniversity.edu.ng'}`,
        role,
        schoolCode: code,
        ...(role === 'student'
          ? { matricNo: `${code}/2020/123456`, department: fallbackDept }
          : { staffId: `STAFF/${code}/0001`, department: fallbackDept }),
      };
    }
    // Someone who was signed in before sees that the session expired; anyone else just signs in.
    if ((await cookies()).has(RETURNING_COOKIE)) unauthorized();
    redirect(signInPath(schoolCode, role, asked));
  }
  if (user.role !== role) {
    if (!TEMPORARY_PRESENTATION_DEMO_MODE) {
      if (role === 'staff') forbidden();
      redirect(`/${user.role}/${schoolCode}`);
    }
  }
  return user;
}
