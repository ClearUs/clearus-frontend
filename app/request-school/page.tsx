import RequestSchoolView from '@/views/RequestSchool/RequestSchoolView';

export default async function RequestSchoolPage({ searchParams }: { searchParams: Promise<{ school?: string | string[] }> }) {
  // The directory passes on the school that was searched for.
  const { school } = await searchParams;
  return <RequestSchoolView school={typeof school === 'string' ? school.slice(0, 120) : ''} />;
}
