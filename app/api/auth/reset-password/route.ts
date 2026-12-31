import { resetPasswordConfirm } from '@/lib/api/auth';
import { ApiResponseError } from '@/lib/api/client';
import { apiFailure } from '@/lib/api/failure';
import { isStrongPassword } from '@/lib/password';
import { getRequestTenant } from '@/lib/tenant';

/** Changes a forgotten password with the emailed code. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.email !== 'string' || typeof body.code !== 'string' || typeof body.password !== 'string' || !body.email || !body.code) {
    return Response.json({ detail: 'Email, verification code, and new password are required.' }, { status: 400 });
  }
  if (!isStrongPassword(body.password)) return Response.json({ detail: 'Use at least 8 characters with a number and a symbol.' }, { status: 400 });

  try {
    await resetPasswordConfirm({ email: body.email, code: body.code, new_password: body.password }, getRequestTenant(request, body.institution));
    return Response.json({ success: true });
  } catch (error) {
    // The API only checks the code now, after the new password was typed.
    if (error instanceof ApiResponseError && error.status === 400 && /code/i.test(error.message)) return Response.json({ detail: error.message, code: 'wrong_code' }, { status: 400 });
    return apiFailure(error, 'Password reset service unavailable. Please try again.');
  }
}
