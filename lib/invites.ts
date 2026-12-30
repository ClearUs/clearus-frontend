import 'server-only';
import { demoOfficer } from '@/data/staffOfficer';
import { studentDomain, type Audience } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import type { Institution } from '@/types';

/**
 * Invites sent to staff and students. The API has no invite endpoints yet, so
 * these three functions are the only place to connect them. Until then demo mode
 * uses a sample invite, and with demo mode off every link counts as expired and
 * nothing is saved.
 */
export interface Invite {
  status: 'open' | 'expired';
  name?: string;
  /** Staff only: the unit they review for. */
  unit?: string;
  email?: string;
}

export async function getInvite(institution: Institution, audience: Audience, _token: string, demoState?: string): Promise<Invite> {
  if (!TEMPORARY_PRESENTATION_DEMO_MODE) return { status: 'expired' };
  const status = demoState === 'expired' ? 'expired' : 'open';
  if (audience === 'student') return { status, name: 'Chinedu', email: `chinedu.okonkwo@${studentDomain(institution.allowedDomains)}` };
  const { name, unit, email } = demoOfficer(institution, 'bursary');
  return { status, name, unit, email };
}

type Result = { ok: true; simulated: boolean } | { ok: false; status: number; detail: string };

const answer = (audience: Audience): Result =>
  TEMPORARY_PRESENTATION_DEMO_MODE
    ? { ok: true, simulated: true }
    : { ok: false, status: 503, detail: `This isn’t available yet. Ask your ${audience === 'staff' ? 'Registry admin' : 'Registry'} for help.` };

export async function acceptInvite(_institution: Institution, audience: Audience, _token: string, _password: string) {
  return answer(audience);
}

export async function resendInvite(_institution: Institution, audience: Audience, _token: string) {
  return answer(audience);
}
