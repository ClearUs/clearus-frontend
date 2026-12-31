import 'server-only';
import { demoOfficer } from '@/data/staffOfficer';
import { studentDomain, type Audience } from '@/lib/authPaths';
import { ApiResponseError } from '@/lib/api/client';
import { acceptStaffInvitation } from '@/lib/api/units';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import type { Institution } from '@/types';

/**
 * Invites sent to staff and to students on the school's list. The API checks a
 * link only when the password is saved and says nothing about the person, so the
 * page shows no name. It has no way for them to ask for a new link either: only
 * a Registry admin can send one. Demo mode uses a sample invite.
 */
export interface InviteLink {
  uid: string;
  token: string;
}

export interface Invite {
  status: 'open' | 'expired';
  name?: string;
  /** Staff only: the unit they review for. */
  unit?: string;
  email?: string;
}

export async function getInvite(institution: Institution, audience: Audience, link: InviteLink, demoState?: string): Promise<Invite> {
  if (!TEMPORARY_PRESENTATION_DEMO_MODE) return { status: link.uid && link.token ? 'open' : 'expired' };
  const status = demoState === 'expired' ? 'expired' : 'open';
  if (audience === 'student') return { status, name: 'Chinedu', email: `chinedu.okonkwo@${studentDomain(institution.allowedDomains)}` };
  const { name, unit, email } = demoOfficer(institution, 'bursary');
  return { status, name, unit, email };
}

type Result = { ok: true; simulated: boolean } | { ok: false; status: number; detail: string };

const unavailable = (audience: Audience): Result => ({ ok: false, status: 503, detail: `This isn’t available yet. Ask your ${audience === 'staff' ? 'Registry admin' : 'Registry'} for help.` });

export async function acceptInvite(tenant: string | undefined, link: InviteLink, password: string): Promise<Result> {
  if (TEMPORARY_PRESENTATION_DEMO_MODE) return { ok: true, simulated: true };
  try {
    await acceptStaffInvitation({ ...link, new_password: password }, tenant);
    return { ok: true, simulated: false };
  } catch (error) {
    if (!(error instanceof ApiResponseError) || error.status >= 500) return { ok: false, status: 503, detail: 'Your password wasn’t saved. Please try again.' };
    const deadLink = error.status === 400 && /invitation|link|token|expired/i.test(error.message);
    return { ok: false, status: deadLink ? 410 : error.status, detail: error.message };
  }
}

export async function resendInvite(audience: Audience): Promise<Result> {
  return TEMPORARY_PRESENTATION_DEMO_MODE ? { ok: true, simulated: true } : unavailable(audience);
}
