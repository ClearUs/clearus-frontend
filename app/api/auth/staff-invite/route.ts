import { getInstitutionByCode } from '@/data/institution';
import { isStrongPassword } from '@/lib/password';
import { acceptStaffInvite, resendStaffInvite } from '@/lib/staffInvite';

/** Sets a password from an invite link, or emails a new link with `action: 'resend'`. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const institution = typeof body?.institution === 'string' ? getInstitutionByCode(body.institution) : undefined;
  if (!institution || typeof body.token !== 'string') {
    return Response.json({ detail: 'Invalid request body.' }, { status: 400 });
  }

  if (body.action !== 'resend' && !(typeof body.password === 'string' && isStrongPassword(body.password))) {
    return Response.json({ detail: 'Use at least 8 characters with a number and a symbol.' }, { status: 400 });
  }

  const result = body.action === 'resend' ? await resendStaffInvite(institution, body.token) : await acceptStaffInvite(institution, body.token, body.password);
  return result.ok ? Response.json({ simulated: result.simulated }) : Response.json({ detail: result.detail }, { status: result.status });
}
