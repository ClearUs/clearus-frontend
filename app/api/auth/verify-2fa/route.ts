import { cookies } from 'next/headers';
import { loginVerify2fa } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { startSession } from '@/lib/sessionCookies';
import { getRequestTenant } from '@/lib/tenant';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.email !== 'string' || typeof body.code !== 'string' || !body.email || !body.code) {
    return Response.json({ detail: 'Email and verification code are required.' }, { status: 400 });
  }

  const tenant = getRequestTenant(request, body.institution);
  try {
    const tokens = await loginVerify2fa(body.email, body.code, tenant);
    const role = await startSession(await cookies(), { tokens, tenant, email: body.email, audience: body.audience === 'staff' ? 'staff' : 'student', remember: body.remember === true });
    if (!role) return Response.json({ detail: 'This account does not have access here. Please contact the Registry.' }, { status: 403 });
    return Response.json({ role });
  } catch (error) {
    return apiFailure(error, 'Verification service unavailable. Please try again.');
  }
}
