import { getInstitutionByCode } from '@/data/institution';
import { acceptInvite, resendInvite } from '@/lib/invites';
import { isStrongPassword } from '@/lib/password';
import { getRequestTenant } from '@/lib/tenant';

/** Sets a password from an invite link, or emails a new link with `action: 'resend'`. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const institution = typeof body?.institution === 'string' ? getInstitutionByCode(body.institution) : undefined;
  if (!institution || typeof body.token !== 'string' || !['staff', 'student'].includes(body.audience)) {
    return Response.json({ detail: 'Invalid request body.' }, { status: 400 });
  }

  if (body.action !== 'resend' && !(typeof body.password === 'string' && isStrongPassword(body.password))) {
    return Response.json({ detail: 'Use at least 8 characters with a number and a symbol.' }, { status: 400 });
  }

  const result = body.action === 'resend' ? await resendInvite(body.audience) : await acceptInvite(getRequestTenant(request, body.institution), { uid: String(body.uid ?? ''), token: body.token }, body.password);
  return result.ok ? Response.json({ simulated: result.simulated }) : Response.json({ detail: result.detail }, { status: result.status });
}
