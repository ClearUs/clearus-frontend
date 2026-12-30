import type { Institution } from '@/types';

export type Audience = 'student' | 'staff';

/** Later sign-in screens that demo mode can open with `?state=`. */
export const PREVIEW_STATES = ['wrong', 'locked', 'code', 'code-wrong', 'code-expired', 'sent'] as const;
export type PreviewState = (typeof PREVIEW_STATES)[number];

/** The same for registration. */
export const REGISTER_PREVIEWS = ['complete', 'email-taken', 'matric-taken'] as const;
export type RegisterPreview = (typeof REGISTER_PREVIEWS)[number];

/** Sign-in pages of a school. On its own subdomain the proxy drops the school code again. */
export const authPath = (code: string, audience: Audience = 'student', page?: 'register' | 'reset-password' | 'signed-out') =>
  ['/auth', code.toLowerCase(), audience === 'staff' && 'staff', page].filter(Boolean).join('/');

const PERSONAL = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com']);

/** The email ending students are told to use: the student one when the school has it, never a personal one. */
export function studentDomain(domains: string[]) {
  const school = domains.map((domain) => domain.toLowerCase().trim().replace(/^@/, '')).filter((domain) => !PERSONAL.has(domain));
  return school.find((domain) => /^(students?|stu|live)\./.test(domain)) ?? school[0] ?? 'school.edu.ng';
}

export const staffDomain = (institution: Institution) => institution.allowedDomains[0] ?? 'school.edu.ng';
