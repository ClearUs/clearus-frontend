import { getInstitutionByCode } from '@/data/institution';
import { isStrongPassword } from '@/lib/password';
import { resetPassword, sendResetLink } from '@/lib/passwordReset';

/** Emails a reset link, or saves the new password from one with `action: 'confirm'`. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const institution = typeof body?.institution === 'string' ? getInstitutionByCode(body.institution) : undefined;
  const invalid = () => Response.json({ detail: 'Invalid request body.' }, { status: 400 });
  if (!institution) return invalid();

  let result;
  if (body.action === 'confirm') {
    if (typeof body.token !== 'string' || typeof body.password !== 'string') return invalid();
    if (!isStrongPassword(body.password)) return Response.json({ detail: 'Use at least 8 characters with a number and a symbol.' }, { status: 400 });
    result = await resetPassword(institution, body.token, body.password);
  } else {
    if (typeof body.identifier !== 'string' || !body.identifier.trim()) return invalid();
    result = await sendResetLink(institution, body.audience === 'staff' ? 'staff' : 'student', body.identifier.trim());
  }
  return result.ok ? Response.json({ simulated: result.simulated }) : Response.json({ detail: result.detail, code: result.code }, { status: result.status });
}
