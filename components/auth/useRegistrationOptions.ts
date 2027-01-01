'use client';

import { useEffect, useState } from 'react';
import type { OptionGroup } from '@/components/shared/CustomSelect';
import { getInstitutionByCode } from '@/data/institution';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

/* The API's answers vary by school, so every field is optional. */

interface PortalRecord {
  id?: string | number;
  code?: string;
  code_name?: string;
  schema_name?: string;
  subdomain?: string;
  slug?: string;
  name?: string;
  allowed_email_domains?: string[];
  allowed_domains?: string[];
  allowedDomains?: string[];
  email_domains?: string[];
  domains?: (string | { domain?: string })[];
}

interface UnitRecord {
  id?: string | number;
  pk?: string | number;
  name?: string;
  code_name?: string;
  depth?: number;
  parent_id?: string | number | null;
  children?: UnitRecord[];
  levels?: (string | number)[];
}

type LevelRecord = string | number | { name?: string; label?: string; value?: string | number };

interface UnitsPayload {
  units?: UnitRecord[];
  academic_units?: UnitRecord[];
  results?: UnitRecord[];
  levels?: LevelRecord[];
}

/** Demo mode only: these departments do not exist in every school's API. */
const FALLBACK_DEPARTMENTS: OptionGroup[] = !TEMPORARY_PRESENTATION_DEMO_MODE ? [] : [
  { groupName: 'School of Electrical Systems and Engineering Technology (SESET)', options: [{ value: 'fbf61b10-1ff4-4ca5-8be8-6e05d19a7699', label: 'Computer Engineering' }] },
  { groupName: 'School of Engineering and Engineering Technology (SEET)', options: [{ value: '31c6a084-542d-46f0-a740-1d04a9bd5474', label: 'Civil Engineering' }] },
];
const FALLBACK_LEVELS = [100, 200, 300, 400, 500, 600].map((level) => `${level} Level`);

const lower = (value: unknown) => String(value ?? '').toLowerCase();
const cleanDomain = (domain: unknown) => lower(domain).trim().replace(/^@/, '');
const toOption = (unit: UnitRecord) => ({ value: String(unit.id || unit.pk || unit.code_name || unit.name), label: String(unit.name || unit.code_name || 'Department') });

function isPortal(portal: PortalRecord, code: string, name: string) {
  const portalName = lower(portal.name);
  return (
    [portal.code_name, lower(portal.schema_name).replace(/_schema$/, ''), portal.code || portal.subdomain || portal.slug, portal.id].some((value) => lower(value) === code) ||
    (portalName !== '' && (portalName.includes(name) || name.includes(portalName))) ||
    Boolean(portal.domains?.some((domain) => lower(typeof domain === 'string' ? domain : domain?.domain).includes(code)))
  );
}

/** Departments under their faculty. The API sends a tree, a flat list with parents, or a plain list. */
function toGroups(units: UnitRecord[]): OptionGroup[] {
  const loose: UnitRecord[] = [];
  let groups: OptionGroup[] = [];
  if (units.some((unit) => unit.children?.length)) {
    for (const unit of units) {
      if (unit.children?.length) groups.push({ groupName: String(unit.name || unit.code_name || 'Faculty'), options: unit.children.map(toOption) });
      else if (!unit.parent_id && (unit.depth === 2 || unit.depth === undefined)) loose.push(unit);
    }
  } else if (units.some((unit) => unit.parent_id)) {
    const parents = new Map(units.filter((unit) => !unit.parent_id).map((unit) => [String(unit.id || unit.pk), { groupName: String(unit.name || unit.code_name || 'Faculty'), options: [] } as OptionGroup]));
    for (const unit of units.filter((item) => item.parent_id)) {
      const parent = parents.get(String(unit.parent_id));
      if (parent) parent.options.push(toOption(unit));
      else loose.push(unit);
    }
    groups = [...parents.values()].filter((group) => group.options.length);
  } else loose.push(...units);
  return loose.length ? [...groups, { groupName: 'Departments', options: loose.map(toOption) }] : groups;
}

function toLevels(payload: UnitsPayload, units: UnitRecord[]) {
  const levels: LevelRecord[] = payload.levels?.length ? payload.levels : units.flatMap((unit) => unit.levels ?? []);
  const labels = levels.map((level) => {
    const label = String(typeof level === 'object' && level ? (level.name || level.label || level.value) : level);
    return lower(label).includes('level') ? label : `${label} Level`;
  });
  return [...new Set(labels)].sort((a, b) => (parseInt(a, 10) || 0) - (parseInt(b, 10) || 0));
}

const getJson = (url: string, headers?: HeadersInit) => fetch(url, { headers }).then((response) => (response.ok ? response.json() : null));

/** What the registration form offers for a school: its email endings, departments and levels. */
export function useRegistrationOptions(code: string, name: string) {
  const [domains, setDomains] = useState<string[]>(() => (getInstitutionByCode(code)?.allowedDomains ?? []).map(cleanDomain));
  const [departments, setDepartments] = useState<OptionGroup[]>(FALLBACK_DEPARTMENTS);
  const [levels, setLevels] = useState<string[]>(FALLBACK_LEVELS);

  useEffect(() => {
    let open = true;
    const failed = (error: unknown) => console.warn('[Registration] Using the default options:', error);

    getJson('/api/proxy/api/v1/customers/portals/')
      .then((data) => {
        const list: PortalRecord[] = Array.isArray(data) ? data : (data?.results ?? data?.portals ?? []);
        const portal = list.find((item) => isPortal(item, code.toLowerCase(), name.toLowerCase()));
        const found = (portal?.allowed_email_domains || portal?.allowed_domains || portal?.allowedDomains || portal?.email_domains || []).map(cleanDomain).filter(Boolean);
        if (open && found.length) setDomains(found);
      })
      .catch(failed);

    getJson('/api/proxy/api/v1/iam/students/registration/units/', { 'x-tenant': code.toLowerCase(), Accept: 'application/json' })
      .then((data: UnitsPayload | UnitRecord[] | null) => {
        if (!open || !data) return;
        const payload: UnitsPayload = Array.isArray(data) ? { units: data } : data;
        const units = payload.academic_units ?? payload.units ?? payload.results ?? [];
        const groups = toGroups(units);
        const found = toLevels(payload, units);
        if (groups.length) setDepartments(groups);
        if (found.length) setLevels(found);
      })
      .catch(failed);

    return () => {
      open = false;
    };
  }, [code, name]);

  return { domains, departments, levels };
}

export const isSchoolEmail = (email: string, domains: string[]) => {
  const [, domain = ''] = email.trim().toLowerCase().split('@');
  return domains.some((allowed) => domain === allowed || domain.endsWith(`.${allowed}`));
};
