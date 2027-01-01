import 'server-only';
import type { cookies } from 'next/headers';
import { getStaffMe, getStudentProfile } from '@/lib/api/auth';
import { ApiResponseError } from '@/lib/api/client';
import type { Audience } from '@/lib/authPaths';

type CookieStore = Awaited<ReturnType<typeof cookies>>;

/** Kept as long as the refresh token. */
const DETAILS = ['cu_role', 'cu_staff_role', 'cu_email', 'cu_user_id', 'cu_tenant', 'cu_profile', 'cu_remember'] as const;
const SESSION_COOKIES = ['cu_access', 'cu_refresh', 'cu_renewed', ...DETAILS];

/** Outlives the session, so a returning visitor is told it expired rather than just asked to sign in. */
export const RETURNING_COOKIE = 'cu_returning';

/** What the API said about the signed-in person, so pages can greet them by name. */
export const PROFILE_COOKIE = 'cu_profile';
export interface SessionProfile {
  name?: string;
  matricNo?: string;
  unit?: string;
}

const DAY = 60 * 60 * 24;

/** Session cookies are shared by every school subdomain in production. */
export function cookieBase() {
  const production = process.env.NODE_ENV === 'production';
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
  return { secure: production, sameSite: 'lax' as const, path: '/', ...(production && appDomain ? { domain: `.${appDomain}` } : {}) };
}

export function markReturning(store: CookieStore) {
  store.set(RETURNING_COOKIE, '1', { ...cookieBase(), httpOnly: true, maxAge: DAY * 30 });
}

/** A cookie is only removed when the domain matches the one it was set with. */
export function clearSession(store: CookieStore, { signedOut = false } = {}) {
  for (const name of signedOut ? [...SESSION_COOKIES, RETURNING_COOKIE] : SESSION_COOKIES) {
    store.set(name, '', { ...cookieBase(), maxAge: 0 });
  }
}

/** Stores a token pair. Each renewal replaces both tokens and keeps the session's details as long as they last. */
export function saveTokens(store: CookieStore, tokens: { access: string; refresh: string }) {
  const keep = DAY * (store.get('cu_remember')?.value === '1' ? 30 : 1);
  store.set('cu_access', tokens.access, { ...cookieBase(), httpOnly: true, maxAge: 60 * 60 });
  store.set('cu_refresh', tokens.refresh, { ...cookieBase(), httpOnly: true, maxAge: keep });
  // Read in the browser: tells other tabs that the session was already renewed.
  store.set('cu_renewed', String(Date.now()), { ...cookieBase(), httpOnly: false, maxAge: keep });
  for (const name of DETAILS) {
    const value = store.get(name)?.value;
    // The browser reads the role to know whether someone was signed in.
    if (value) store.set(name, value, { ...cookieBase(), httpOnly: name !== 'cu_role', maxAge: keep });
  }
}

function userIdFrom(token: string) {
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf-8'));
    return claims.user_id === undefined ? undefined : String(claims.user_id);
  } catch {
    return undefined;
  }
}

interface NewSession {
  tokens: { access: string; refresh: string };
  /** The sign-in page used. It decides for someone who is both staff and a student. */
  audience: Audience;
  email: string;
  tenant?: string;
  remember?: boolean;
}

/**
 * Signs someone in: asks the API who they are, then stores the session.
 * Returns their role, or null when the account has no place at this school.
 * Throws when the API could not answer.
 */
export async function startSession(store: CookieStore, { tokens, audience, email, tenant, remember }: NewSession): Promise<Audience | null> {
  const [studentAnswer, staffAnswer] = await Promise.allSettled([getStudentProfile(tokens.access, tenant), getStaffMe(tokens.access, tenant)]);
  const student = studentAnswer.status === 'fulfilled' ? studentAnswer.value : undefined;
  const staffMe = staffAnswer.status === 'fulfilled' ? staffAnswer.value : undefined;
  const staff = staffMe && (staffMe.is_institution_admin || staffMe.roles?.length) ? staffMe : undefined;

  const role: Audience | null = student && (audience === 'student' || !staff) ? 'student' : staff ? 'staff' : null;
  if (!role) {
    for (const answer of [studentAnswer, staffAnswer]) {
      if (answer.status === 'rejected' && !(answer.reason instanceof ApiResponseError && answer.reason.status < 500)) throw answer.reason;
    }
    return null;
  }

  const user = role === 'student' ? student?.user : staff?.user;
  const profile: SessionProfile = {
    name: [user?.first_name, user?.last_name].filter(Boolean).join(' ') || undefined,
    matricNo: role === 'student' ? student?.matric_number : undefined,
    unit: role === 'staff' ? staff?.roles?.[0]?.unit.name : undefined,
  };
  const details: Record<(typeof DETAILS)[number], string | undefined> = {
    cu_role: role,
    cu_staff_role: role === 'staff' ? (staff?.is_institution_admin ? 'admin' : 'officer') : undefined,
    cu_email: user?.email || email,
    cu_user_id: user?.id || userIdFrom(tokens.access),
    cu_tenant: tenant,
    cu_profile: JSON.stringify(profile),
    cu_remember: remember ? '1' : undefined,
  };

  // Nothing may be left over from whoever used this browser before.
  clearSession(store);
  for (const [name, value] of Object.entries(details)) if (value) store.set(name, value, cookieBase());
  saveTokens(store, tokens);
  markReturning(store);
  return role;
}
