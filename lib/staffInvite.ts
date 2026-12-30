import 'server-only';
import { demoOfficer } from '@/data/staffOfficer';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import type { Institution } from '@/types';

/**
 * Staff invites. The API has no invite endpoints yet, so these three functions
 * are the only place to connect them. Until then demo mode uses a sample invite,
 * and with demo mode off every link counts as expired and nothing is saved.
 */
export interface StaffInvite {
  status: 'open' | 'expired';
  name?: string;
  unit?: string;
  email?: string;
}

export async function getStaffInvite(institution: Institution, _token: string, demoState?: string): Promise<StaffInvite> {
  if (!TEMPORARY_PRESENTATION_DEMO_MODE) return { status: 'expired' };
  const { name, unit, email } = demoOfficer(institution, 'bursary');
  return { status: demoState === 'expired' ? 'expired' : 'open', name, unit, email };
}

type Result = { ok: true; simulated: boolean } | { ok: false; status: number; detail: string };

const NOT_CONNECTED: Result = { ok: false, status: 503, detail: 'This isn’t available yet. Ask your Registry admin for help.' };

export async function acceptStaffInvite(_institution: Institution, _token: string, _password: string): Promise<Result> {
  return TEMPORARY_PRESENTATION_DEMO_MODE ? { ok: true, simulated: true } : NOT_CONNECTED;
}

export async function resendStaffInvite(_institution: Institution, _token: string): Promise<Result> {
  return TEMPORARY_PRESENTATION_DEMO_MODE ? { ok: true, simulated: true } : NOT_CONNECTED;
}
