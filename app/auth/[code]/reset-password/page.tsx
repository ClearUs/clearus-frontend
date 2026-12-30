import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { isResetLinkOpen } from '@/lib/passwordReset';
import ResetPassword from '@/views/auth/reset-password';

// The link carries a private token: keep it out of search results and referrers.
export const metadata: Metadata = { title: 'Create a new password', robots: { index: false, follow: false }, referrer: 'no-referrer' };

interface Props {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();
  const { token, state } = await searchParams;
  const value = typeof token === 'string' ? token : '';
  const open = await isResetLinkOpen(institution, value, typeof state === 'string' ? state : undefined);
  return <ResetPassword institution={institution} audience="student" token={value} open={open} />;
}
