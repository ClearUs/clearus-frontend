import { registerStudent } from '@/lib/api/units';
import { apiFailure } from '@/lib/api/failure';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { isStrongPassword } from '@/lib/password';
import { getRequestTenant } from '@/lib/tenant';

/** Creates the account. The API then emails a code to confirm the address. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = (key: string) => (typeof body?.[key] === 'string' ? body[key].trim() : '');
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!isStrongPassword(password)) return Response.json({ detail: 'Use at least 8 characters with a number and a symbol.' }, { status: 400 });
  if (TEMPORARY_PRESENTATION_DEMO_MODE) return Response.json({ registered: true, simulated: true });

  const [first_name, ...rest] = text('full_name').split(/\s+/);
  const student = {
    email: text('email'),
    password,
    first_name,
    last_name: rest.join(' '),
    matric_number: text('matric'),
    academic_unit_id: text('academic_unit_id'),
    level: Number(text('level')),
  };
  if (Object.values(student).some((value) => !value)) return Response.json({ detail: 'Some of your details are missing. Go back and check them.' }, { status: 400 });

  try {
    await registerStudent(student, getRequestTenant(request, body.institution));
    return Response.json({ registered: true });
  } catch (error) {
    return apiFailure(error, 'Registration is unavailable right now. Please try again.');
  }
}
