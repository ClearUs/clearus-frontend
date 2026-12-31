import { loginStep1 } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { getRequestTenant } from '@/lib/tenant';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.email !== 'string' || typeof body.password !== 'string' || !body.email || !body.password) {
    return Response.json({ detail: 'Email and password are required.' }, { status: 400 });
  }

  try {
    return Response.json(await loginStep1(body.email, body.password, getRequestTenant(request, body.institution)));
  } catch (error) {
    return apiFailure(error, 'Authentication service unavailable. Please try again.');
  }
}
