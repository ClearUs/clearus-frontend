import { getInstitutionByCode } from '@/data/institution';

/** A school's portal address. Text from the address bar is only repeated when it could be a real subdomain. */
export function schoolAddress(code?: string) {
  if (!code || !/^[a-z0-9-]{1,63}$/i.test(code)) return 'this address';
  return getInstitutionByCode(code)?.domain ?? `${code.toLowerCase()}.clearus.tech`;
}
