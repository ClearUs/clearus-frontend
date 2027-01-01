import { cookies } from 'next/headers';
import { logout } from '@/lib/api/auth';
import { clearSession } from '@/lib/sessionCookies';

export async function POST() {
  const store = await cookies();
  const access = store.get('cu_access')?.value;
  const refresh = store.get('cu_refresh')?.value;

  // Signing out here must work even when the API cannot be reached.
  if (access && refresh) {
    await logout(refresh, access, store.get('cu_tenant')?.value).catch((error) => console.warn('[Logout] The refresh token was not revoked:', error instanceof Error ? error.message : error));
  }
  clearSession(store, { signedOut: true });

  return Response.json({ logged_out: true });
}
