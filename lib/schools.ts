import 'server-only';
import { getInstitutionByCode } from '@/data/institution';
import { SAMPLE_SCHOOLS, type DirectorySchool } from '@/data/schoolDirectory';
import { listClientPortals } from '@/lib/api/portals';
import type { ClientNavigationResponse } from '@/lib/api/schema';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

/**
 * The API names a school but not where it is or who runs it, so those come from
 * our own list when the school is on it. The sample student numbers are made up
 * and never leave the demo.
 */
function toSchool(portal: ClientNavigationResponse): DirectorySchool {
  const code = (portal.code_name ?? '').toLowerCase();
  const known = SAMPLE_SCHOOLS.find((school) => school.code === code);
  return {
    code,
    name: portal.name,
    shortName: known?.shortName,
    city: known?.city,
    state: known?.state,
    type: known?.type,
    crest: portal.identity_assets?.logo_url || portal.logo || known?.crest,
  };
}

/** Schools shown in the public directory. In demo mode the sample ones appear, in development only. */
export async function getSchools(): Promise<DirectorySchool[]> {
  let schools: DirectorySchool[] = process.env.NODE_ENV === 'development' ? SAMPLE_SCHOOLS : [];
  if (!TEMPORARY_PRESENTATION_DEMO_MODE) {
    try {
      // A school needs an entry in data/institution.tsx before its pages can open.
      schools = (await listClientPortals()).map(toSchool).filter((school) => getInstitutionByCode(school.code));
    } catch (error) {
      // Once the site runs, failing keeps the last good list. A build has none to keep.
      if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
      console.error('[Schools] The list could not be read during the build:', error);
      schools = [];
    }
  }
  return [...schools].sort((a, b) => a.name.localeCompare(b.name));
}
