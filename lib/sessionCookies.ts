import 'server-only';
import type { cookies } from 'next/headers';

type CookieStore = Awaited<ReturnType<typeof cookies>>;

const SESSION_COOKIES = ['cu_access', 'cu_refresh', 'cu_role', 'cu_staff_role', 'cu_email', 'cu_user_id', 'cu_tenant'];

/** Outlives the session, so a returning visitor is told it expired rather than just asked to sign in. */
export const RETURNING_COOKIE = 'cu_returning';

/** Session cookies are shared by every school subdomain in production. */
export function cookieBase() {
  const production = process.env.NODE_ENV === 'production';
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
  return { secure: production, sameSite: 'lax' as const, path: '/', ...(production && appDomain ? { domain: `.${appDomain}` } : {}) };
}

export function markReturning(store: CookieStore) {
  store.set(RETURNING_COOKIE, '1', { ...cookieBase(), httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
}

/** A cookie is only removed when the domain matches the one it was set with. */
export function clearSession(store: CookieStore, { signedOut = false } = {}) {
  for (const name of signedOut ? [...SESSION_COOKIES, RETURNING_COOKIE] : SESSION_COOKIES) {
    store.set(name, '', { ...cookieBase(), maxAge: 0 });
  }
}
