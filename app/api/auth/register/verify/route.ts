import { cookies } from 'next/headers';
import { updatePhone, verifyStudentEmail } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { cookieBase, startSession } from '@/lib/sessionCookies';
import { getRequestTenant } from '@/lib/tenant';

/** Confirms a new student's email with the code they were sent, then signs them in. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { email, code, phone } = body ?? {};
  if (typeof email !== 'string' || !email || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    return Response.json({ detail: 'Enter the 6-digit code from your email.' }, { status: 400 });
  }

  const store = await cookies();
  if (TEMPORARY_PRESENTATION_DEMO_MODE) {
    if (code === '000000') return Response.json({ detail: 'Invalid or expired verification code.' }, { status: 400 });
    store.set('cu_role', 'student', { ...cookieBase(), httpOnly: false, maxAge: 60 * 60 * 24 });
    store.set('cu_email', email, { ...cookieBase(), httpOnly: true, maxAge: 60 * 60 * 24 });
    return Response.json({ verified: true, simulated: true });
  }

  const tenant = getRequestTenant(request, body.institution);
  try {
    const tokens = await verifyStudentEmail(email, code, tenant);
    // Registration itself has no phone field, so it is saved on the new account.
    if (typeof phone === 'string' && phone.trim()) {
      await updatePhone(phone.trim(), tokens.access, tenant).catch((error) => console.warn('[Register] The phone number was not saved:', error instanceof Error ? error.message : error));
    }
    const role = await startSession(store, { tokens, tenant, email, audience: 'student' }).catch(() => null);
    return Response.json({ verified: true, signedIn: role === 'student' });
  } catch (error) {
    return apiFailure(error, 'Verification is unavailable right now. Please try again.');
  }
}
