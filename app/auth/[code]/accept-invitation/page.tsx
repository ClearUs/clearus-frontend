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

interface AcceptInvitationPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Where every invitation email leads. The link does not say whether it is for staff or a student. */
export default async function AcceptInvitationPage({ params, searchParams }: AcceptInvitationPageProps) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();

  const { uid, token } = await searchParams;
  const link = { uid: typeof uid === 'string' ? uid : '', token: typeof token === 'string' ? token : '' };
  return <InviteView institution={institution} link={link} invite={await getInvite(institution, 'staff', link)} />;
}
