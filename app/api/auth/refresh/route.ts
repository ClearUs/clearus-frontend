import { cookies } from 'next/headers';
import { refreshToken } from '@/lib/api/auth';
import { ApiResponseError } from '@/lib/api/client';
import { clearSession, cookieBase } from '@/lib/sessionCookies';

export async function POST() {
  const store = await cookies();
  const refresh = store.get('cu_refresh')?.value;
  const tenant = store.get('cu_tenant')?.value;

  if (!refresh) {
    clearSession(store);
    return Response.json({ detail: 'No refresh token.' }, { status: 401 });
  }

  try {
    const data = await refreshToken(refresh, tenant);

    store.set('cu_access', data.access, { ...cookieBase(), httpOnly: false, maxAge: 60 * 60 });

    return Response.json({ refreshed: true });
  } catch (err) {
    // An outage (5xx) is not the end of the session.
    if (err instanceof ApiResponseError && err.status < 500) {
      clearSession(store);
      return Response.json({ detail: 'Session expired.' }, { status: 401 });
    }
    return Response.json({ detail: 'Refresh failed.' }, { status: 503 });
  }
}
