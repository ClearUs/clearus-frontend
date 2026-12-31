import type { Metadata } from 'next';
import { INSTITUTIONS } from '@/data/institution';
import { getSchools } from '@/lib/schools';
import SelectUniversity, { type SchoolChoice } from '@/views/auth/select-university';

export const metadata: Metadata = { title: 'Select your university' };

export default async function SelectUniversityPage() {
  const schools = await getSchools();
  const order = (name: string) => {
    const index = INSTITUTIONS.findIndex((item) => name.startsWith(item.name));
    return index < 0 ? INSTITUTIONS.length : index;
  };
  const choices = schools
    .toSorted((a, b) => order(a.name) - order(b.name))
    .map((school): SchoolChoice => {
      const known = INSTITUTIONS[order(school.name)];
      const name = known?.name ?? school.name;
      const city = school.city && !name.includes(school.city) ? `${school.city}, ` : '';
      return { code: known?.code ?? school.code, name, place: school.state ? `${city}${school.state} State, Nigeria`.replace('Abuja State', 'Abuja') : 'Nigeria', crest: school.crest };
    });
  return <SelectUniversity schools={choices} />;
}
