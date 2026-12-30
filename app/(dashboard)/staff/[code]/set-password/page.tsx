import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { getStaffInvite } from '@/lib/staffInvite';
import StaffInviteView from '@/views/auth/staff-invite';

// The link carries a private token: keep it out of search results and referrers.
export const metadata: Metadata = {
  title: 'Set your password',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

interface SetPasswordPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Where a staff invite email leads. No session is needed; the token is the proof. */
export default async function SetPasswordPage({ params, searchParams }: SetPasswordPageProps) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();

  const { token, state } = await searchParams;
  const value = typeof token === 'string' ? token : '';
  const invite = await getStaffInvite(institution, value, typeof state === 'string' ? state : undefined);

  return <StaffInviteView institution={institution} token={value} invite={invite} />;
}
