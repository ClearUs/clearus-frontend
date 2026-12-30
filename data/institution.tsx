import { Institution } from '../types/index';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

export const DEMO_INSTITUTION: Institution = {
  code: 'DEMO',
  name: 'Demo University',
  shortName: 'Demo Uni',
  domain: 'youruniversity.clearus.tech',
  allowedDomains: ['youruniversity.edu.ng', 'youruniversity.clearus.tech', 'clearus.tech', 'gmail.com'],
  departments: [
    'Computer Science',
    'Civil Engineering',
    'Electrical & Electronic Engineering',
    'Mechanical Engineering',
  ],
};

export const INSTITUTIONS: Institution[] = [
  {
    code: 'FUTO',
    name: 'Federal University of Technology, Owerri',
    shortName: 'FUTO',
    allowedDomains: ['futo.edu.ng', 'gmail.com'],
    departments: [
      'Computer Engineering',
      'Civil Engineering',
      'Electrical & Electronic Engineering',
      'Mechanical Engineering',
    ],
  },
  {
    code: 'UNILAG',
    name: 'University of Lagos',
    shortName: 'UNILAG',
    allowedDomains: ['unilag.edu.ng', 'live.unilag.edu.ng'],
    departments: [
      'Law',
      'Systems Engineering',
      'Accounting',
      'Medicine & Surgery',
      'Mass Communication',
      'Economics'
    ],
  },
  {
    code: 'UNN',
    name: 'University of Nigeria',
    shortName: 'UNN',
    allowedDomains: ['unn.edu.ng', 'student.unn.edu.ng'],
    departments: [
      'Electronic Engineering',
      'Computer Science',
      'Pharmacy',
      'Microbiology',
      'Accountancy',
      'Mass Communication'
    ],
  },
  {
    code: 'UI',
    name: 'University of Ibadan',
    shortName: 'UI',
    allowedDomains: ['ui.edu.ng', 'stu.ui.edu.ng'],
    departments: [
      'Medicine',
      'Computer Science',
      'Political Science',
      'Theatre Arts',
      'Agronomy',
      'Civil Engineering'
    ],
  },
  {
    code: 'CU',
    name: 'Covenant University',
    shortName: 'CU',
    allowedDomains: ['covenantuniversity.edu.ng', 'student.covenantuniversity.edu.ng'],
    departments: [
      'Computer Science',
      'Electrical & Information Engineering',
      'Economics',
      'Architecture',
      'Accounting',
      'International Relations'
    ],
  },
  {
    code: 'BU',
    name: 'Babcock University',
    shortName: 'Babcock',
    allowedDomains: ['babcock.edu.ng', 'student.babcock.edu.ng'],
    departments: [
      'Software Engineering',
      'Public Health',
      'Nursing Science',
      'Business Administration',
      'Mass Communication',
      'Information Resources Management'
    ],
  },
  {
    code: 'OAU',
    name: 'Obafemi Awolowo University',
    shortName: 'OAU',
    allowedDomains: ['oauife.edu.ng', 'student.oauife.edu.ng'],
    departments: [
      'Computer Science and Engineering',
      'Law',
      'Pharmacy',
      'Medicine',
      'Economics',
      'Civil Engineering'
    ],
  }
];


export const getInstitutionByCode = (code: string): Institution | undefined => {
  const normalized = code?.toUpperCase();
  if (normalized === 'DEMO' || normalized === 'YOURUNIVERSITY') return DEMO_INSTITUTION;
  if (TEMPORARY_PRESENTATION_DEMO_MODE && normalized === 'FUTO') {
    return DEMO_INSTITUTION;
  }
  return INSTITUTIONS.find(inst => inst.code.toUpperCase() === normalized);
};
