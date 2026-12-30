import 'server-only';
import type { Audience } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import type { Institution } from '@/types';

/**
 * Password reset by emailed link, as designed. The API only has a reset with a
 * 6-digit code so far, so these three functions are the place to connect the
 * link. Until then demo mode pretends, and with demo mode off nothing is sent
 * and every link counts as expired.
 */
type Result = { ok: true; simulated: boolean } | { ok: false; status: number; detail: string; code?: string };

const NOT_CONNECTED: Result = { ok: false, status: 503, detail: 'Password reset is not available yet. Please contact support.' };
const done = (): Result => (TEMPORARY_PRESENTATION_DEMO_MODE ? { ok: true, simulated: true } : NOT_CONNECTED);

export async function sendResetLink(_institution: Institution, _audience: Audience, _identifier: string) {
  return done();
}

export async function isResetLinkOpen(_institution: Institution, _token: string, demoState?: string) {
  return TEMPORARY_PRESENTATION_DEMO_MODE && demoState !== 'expired';
}

/** Answer 410 for a link that ran out, and code `same_password` when the password did not change. */
export async function resetPassword(_institution: Institution, _token: string, _password: string) {
  return done();
}
