import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { getInvite } from '@/lib/invites';
import InviteView from '@/views/auth/invite';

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

/** Where the welcome email leads students. No session is needed; the token is the proof. */
export default async function SetPasswordPage({ params, searchParams }: SetPasswordPageProps) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();

  const { uid, token, state } = await searchParams;
  const link = { uid: typeof uid === 'string' ? uid : '', token: typeof token === 'string' ? token : '' };
  const invite = await getInvite(institution, 'student', link, typeof state === 'string' ? state : undefined);

  return <InviteView audience="student" institution={institution} link={link} invite={invite} />;
}
