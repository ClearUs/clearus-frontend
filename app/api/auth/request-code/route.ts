import { request2faCode } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { getRequestTenant } from '@/lib/tenant';

const PURPOSES = { registration: 'VERIFY_EMAIL', reset: 'PASSWORD_RESET' } as const;

/** Emails a 6-digit code. The API answers the same way whether or not the email has an account. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const purpose = PURPOSES[body?.purpose as keyof typeof PURPOSES];
  if (typeof body?.email !== 'string' || !body.email || !purpose) return Response.json({ detail: 'Email and purpose are required.' }, { status: 400 });
  if (TEMPORARY_PRESENTATION_DEMO_MODE) return Response.json({ success: true, simulated: true });

  try {
    await request2faCode({ email: body.email, purpose }, getRequestTenant(request, body.institution));
    return Response.json({ success: true });
  } catch (error) {
    return apiFailure(error, 'Unable to send a code. Please try again.');
  }
}
