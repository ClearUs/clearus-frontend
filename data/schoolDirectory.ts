export type SchoolType = 'federal' | 'state' | 'private';

export interface DirectorySchool {
  /** Also the school's subdomain. */
  code: string;
  name: string;
  /** Name on the portal button, when it differs from the code. */
  shortName?: string;
  city?: string;
  /** Not known for every school the API lists. */
  state?: string;
  type?: SchoolType;
  students?: number;
  crest?: string;
}

const crest = (code: string) => `/images/schools/${code}.webp`;

/**
 * Sample schools from the design. None of them has joined ClearUs and the
 * student numbers are made up, so they must never be shown to real visitors.
 */
export const SAMPLE_SCHOOLS: DirectorySchool[] = [
  { code: 'futo', name: 'Federal University of Technology, Owerri', city: 'Owerri', state: 'Imo', type: 'federal', students: 18400, crest: crest('futo') },
  { code: 'unilag', name: 'University of Lagos', state: 'Lagos', type: 'federal', students: 41200, crest: crest('unilag') },
  { code: 'unn', name: 'University of Nigeria, Nsukka', city: 'Nsukka', state: 'Enugu', type: 'federal', students: 32900, crest: crest('unn') },
  { code: 'oau', name: 'Obafemi Awolowo University', city: 'Ile-Ife', state: 'Osun', type: 'federal', students: 29700, crest: crest('oau') },
  { code: 'ui', name: 'University of Ibadan', city: 'Ibadan', state: 'Oyo', type: 'federal', students: 27500, crest: crest('ui') },
  { code: 'abu', name: 'Ahmadu Bello University', city: 'Zaria', state: 'Kaduna', type: 'federal', students: 38100, crest: crest('abu') },
  { code: 'uniben', name: 'University of Benin', city: 'Benin City', state: 'Edo', type: 'federal', students: 35600, crest: crest('uniben') },
  { code: 'uniport', name: 'University of Port Harcourt', city: 'Port Harcourt', state: 'Rivers', type: 'federal', students: 24300, crest: crest('uniport') },
  { code: 'futa', name: 'Federal University of Technology, Akure', city: 'Akure', state: 'Ondo', type: 'federal', students: 16800, crest: crest('futa') },
  { code: 'covenant', name: 'Covenant University', city: 'Ota', state: 'Ogun', type: 'private', students: 27050, crest: crest('covenant') },
  { code: 'babcock', name: 'Babcock University', city: 'Ilishan Remo', state: 'Ogun', type: 'private', students: 11000, crest: crest('babcock') },
  { code: 'nnamdizik', name: 'Nnamdi Azikiwe University', shortName: 'NNAMDI AZIKIWE', city: 'Awka', state: 'Anambra', type: 'federal', students: 27050, crest: crest('nnamdizik') },
  { code: 'unilorin', name: 'University of Ilorin', city: 'Ilorin', state: 'Kwara', type: 'federal', students: 22234, crest: crest('unilorin') },
  { code: 'unijos', name: 'University of Jos', city: 'Jos', state: 'Plateau', type: 'federal', students: 4000, crest: crest('unijos') },
  { code: 'uniuyo', name: 'University of Uyo', city: 'Uyo', state: 'Akwa Ibom', type: 'federal', students: 27050, crest: crest('uniuyo') },
  // The design counts 24 schools but draws 15. These fill "Load more".
  { code: 'udusok', name: 'Usmanu Danfodiyo University', city: 'Sokoto', state: 'Sokoto', type: 'federal' },
  { code: 'veritas', name: 'Veritas University', city: 'Bwari', state: 'Abuja', type: 'private' },
  { code: 'wellspring', name: 'Wellspring University', city: 'Benin City', state: 'Edo', type: 'private' },
  { code: 'wesley', name: 'Wesley University', city: 'Ondo', state: 'Ondo', type: 'private' },
  { code: 'wdu', name: 'Western Delta University', city: 'Oghara', state: 'Delta', type: 'private' },
  { code: 'wigwe', name: 'Wigwe University', city: 'Isiokpo', state: 'Rivers', type: 'private' },
  { code: 'ysu', name: 'Yobe State University', city: 'Damaturu', state: 'Yobe', type: 'state' },
  { code: 'yumsuk', name: 'Yusuf Maitama Sule University', city: 'Kano', state: 'Kano', type: 'state' },
  { code: 'zamsu', name: 'Zamfara State University', city: 'Talata Mafara', state: 'Zamfara', type: 'state' }
];
