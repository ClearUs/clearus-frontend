import { cookies } from 'next/headers';
import { clearSession } from '@/lib/sessionCookies';

export async function POST() {
  clearSession(await cookies(), { signedOut: true });

  return Response.json({ logged_out: true });
}
