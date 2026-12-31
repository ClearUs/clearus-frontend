import { cookies } from 'next/headers';
import { refreshToken } from '@/lib/api/auth';
import { ApiResponseError } from '@/lib/api/client';
import { clearSession, saveTokens } from '@/lib/sessionCookies';

export async function POST() {
  const store = await cookies();
  const refresh = store.get('cu_refresh')?.value;

  if (!refresh) {
    clearSession(store);
    return Response.json({ detail: 'No refresh token.' }, { status: 401 });
  }

  try {
    saveTokens(store, await refreshToken(refresh, store.get('cu_tenant')?.value));
    return Response.json({ refreshed: true });
  } catch (err) {
    // An outage (5xx) or a rate limit is not the end of the session.
    if (err instanceof ApiResponseError && err.status < 500 && err.status !== 429) {
      clearSession(store);
      return Response.json({ detail: 'Session expired.' }, { status: 401 });
    }
    return Response.json({ detail: 'Refresh failed.' }, { status: 503 });
  }
}
