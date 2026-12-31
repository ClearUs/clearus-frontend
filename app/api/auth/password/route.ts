import { cookies } from 'next/headers';
import { changePassword } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { saveTokens } from '@/lib/sessionCookies';
import { getRequestTenant } from '@/lib/tenant';

/** Changes the password. The API ends every session and returns tokens that keep this one. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { current, next } = body ?? {};
  if (typeof current !== 'string' || !current || typeof next !== 'string' || !next) {
    return Response.json({ detail: 'Enter your current and new password.' }, { status: 400 });
  }
  const store = await cookies();
  const access = store.get('cu_access')?.value;
  if (!access) return Response.json({ detail: 'Your session has ended.' }, { status: 401 });
  try {
    saveTokens(store, await changePassword(current, next, access, getRequestTenant(request) ?? store.get('cu_tenant')?.value));
    return Response.json({ changed: true });
  } catch (error) {
    return apiFailure(error, 'Your password could not be changed right now. Please try again.');
  }
}
