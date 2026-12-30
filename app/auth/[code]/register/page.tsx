import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { REGISTER_PREVIEWS } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import Register from '@/views/auth/register';

export const metadata: Metadata = { title: 'Create your account' };

interface Props {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RegisterPage({ params, searchParams }: Props) {
  const institution = getInstitutionByCode((await params).code);
  if (!institution) notFound();
  const { state } = await searchParams;
  const preview = TEMPORARY_PRESENTATION_DEMO_MODE ? REGISTER_PREVIEWS.find((name) => name === state) : undefined;
  return <Register institution={institution} preview={preview} />;
}
