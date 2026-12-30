import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';
import { AuthButtonLink, AuthCard, AuthHeading, AuthMark } from '@/components/auth/AuthUI';
import { getInstitutionByCode } from '@/data/institution';
import { authPath } from '@/lib/authPaths';

export const metadata: Metadata = { title: 'Signed out' };

interface Props {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SignedOutPage({ params, searchParams }: Props) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();
  const audience = (await searchParams).as === 'staff' ? 'staff' : 'student';
  return (
    <AuthShell institution={institution} panel="signedOut">
      <AuthCard width={456} gap={22}>
        <AuthMark icon="shield" />
        <AuthHeading title="You have been signed out">Your session ended safely. Sign in again whenever you are ready to continue your clearance.</AuthHeading>
        <div className="flex flex-col gap-3">
          <AuthButtonLink href={authPath(institution.code, audience)}>Sign in again</AuthButtonLink>
          <AuthButtonLink variant="outline" href={authPath(institution.code)}>
            Back to school page
          </AuthButtonLink>
        </div>
      </AuthCard>
    </AuthShell>
  );
}
