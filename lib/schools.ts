import 'server-only';
import { SAMPLE_SCHOOLS, type DirectorySchool } from '@/data/schoolDirectory';

/**
 * Schools shown in the public directory.
 *
 * PLACEHOLDER: the backend has no endpoint for this yet, so visitors to the live
 * site see an empty directory. The sample schools only appear in development.
 * Replace the return value with the API call; the page already handles waiting.
 */
export async function getSchools(): Promise<DirectorySchool[]> {
  const schools = process.env.NODE_ENV === 'development' ? SAMPLE_SCHOOLS : [];
  return [...schools].sort((a, b) => a.name.localeCompare(b.name));
}
