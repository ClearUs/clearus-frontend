import { getInstitutionByCode } from '@/data/institution';
import { lookupStudent } from '@/lib/api/auth';
import { apiFailure } from '@/lib/api/failure';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { getRequestTenant } from '@/lib/tenant';

/** The sample student from the design. Demo mode only. */
const SAMPLE_MATRIC = '2021/104928';
const SAMPLE_STUDENT = { full_name: 'Chinedu Okonkwo', department: 'Computer Science', level: '500 Level' };

export async function POST(request: Request) {
  let identifier: string;
  let method: string;
  let institution: string | undefined;

  try {
    const body = await request.json();
    identifier = body.identifier;
    method = body.method;
    institution = body.institution;
  } catch {
    return Response.json({ detail: 'Invalid request body.' }, { status: 400 });
  }

  if (!identifier || !method) {
    return Response.json(
      { detail: 'Identifier and method are required.' },
      { status: 400 },
    );
  }

  // Server-side email domain validation safeguard
  if (method === 'school-email' && identifier.includes('@')) {
    const domain = identifier.split('@')[1]?.toLowerCase().trim();
    if (institution) {
      const inst = getInstitutionByCode(institution);
      if (inst && inst.allowedDomains && inst.allowedDomains.length > 0) {
        const isAllowed = inst.allowedDomains.some((d) => {
          const norm = d.toLowerCase().trim().replace(/^@/, '');
          return domain === norm || domain.endsWith('.' + norm);
        });
        if (!isAllowed) {
          const allowedList = inst.allowedDomains.map((d) => `@${d.replace(/^@/, '')}`).join(', ');
          return Response.json(
            {
              code: 'not_school_email',
              detail: `Email domain @${domain} is not permitted for ${inst.name}. Accepted domains: ${allowedList}`,
            },
            { status: 400 },
          );
        }
      }
    }
  }

  if (!TEMPORARY_PRESENTATION_DEMO_MODE) {
    const byEmail = method === 'school-email';
    try {
      const found = await lookupStudent(byEmail ? { email: identifier.trim() } : { matric_number: identifier.trim() }, getRequestTenant(request, institution));
      if (found.status === 'already_registered') return Response.json({ code: 'already_registered', detail: 'This student already has an account.' }, { status: 400 });
      // Some schools let students who are not on the list register too, so the status alone does not decide.
      if (!found.can_register) return Response.json({ code: 'not_on_list', detail: 'We could not find this student.' }, { status: 400 });
      return Response.json({ valid: true, masked_email: found.masked_email });
    } catch (error) {
      return apiFailure(error, 'We could not check this right now. Please try again.');
    }
  }

  // Placeholder validation: simulate error states for testing
  // Prefix identifier with "err:" to trigger error states in dev
  if (identifier.startsWith('err:')) {
    const errCode = identifier.replace('err:', '');
    const errorMap: Record<string, { code: string; detail: string }> = {
      'matric_not_found': { code: 'matric_not_found', detail: 'Matric number not found in institution records.' },
      'already_registered': { code: 'already_registered', detail: 'This credential is already registered.' },
      'not_school_email': { code: 'not_school_email', detail: 'Not a valid school email address.' },
      'email_exists': { code: 'email_exists', detail: 'An account with this email already exists.' },
    };
    const err = errorMap[errCode];
    if (err) {
      return Response.json(err, { status: 400 });
    }
  }

  if (method === 'matric') {
    const matric = identifier.trim();
    if (matric === SAMPLE_MATRIC) return Response.json({ valid: true, student: SAMPLE_STUDENT });
    if (SAMPLE_MATRIC.startsWith(matric)) return Response.json({ code: 'matric_not_found', detail: 'Matric number not found.' }, { status: 400 });
  }

  return Response.json({ valid: true });
}
