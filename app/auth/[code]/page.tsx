import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { PREVIEW_STATES } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { portalQuery } from '@/lib/returnTo';
import PortalSignIn from '@/views/auth/portal-sign-in';

export const metadata: Metadata = { title: 'Sign in' };

interface Props {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StudentSignInPage({ params, searchParams }: Props) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();
  const { view, state, next } = await searchParams;
  const preview = TEMPORARY_PRESENTATION_DEMO_MODE ? PREVIEW_STATES.find((name) => name === state) : undefined;
  return <PortalSignIn institution={institution} audience="student" startWithReset={view === 'forgot'} preview={preview} next={portalQuery('student', typeof next === 'string' ? next : undefined)} />;
}
