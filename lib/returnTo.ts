import { authPath, type Audience } from '@/lib/authPaths';

/** What a link into a portal may ask for. Everything else in it is dropped. */
const KEPT: Record<Audience, string[]> = {
  student: ['clearance', 'step'],
  staff: ['view', 'id', 'step', 'tab', 'q'],
};

type Query = Record<string, string | string[] | undefined>;

/**
 * The part of a portal link that has to survive signing in, as a query string.
 * It never holds an address, so a made-up link cannot send anyone to another site.
 */
export function portalQuery(audience: Audience, asked: Query | string | undefined): string {
  const given = typeof asked === 'object' ? new URLSearchParams(Object.entries(asked).flatMap(([key, value]) => (typeof value === 'string' ? [[key, value]] : []))) : new URLSearchParams(asked ?? '');
  const kept = new URLSearchParams();
  for (const key of KEPT[audience]) {
    const value = given.get(key);
    if (value && value.length <= 100) kept.set(key, value);
  }
  return kept.toString();
}

/** The sign-in page that opens the asked-for part of the portal afterwards. */
export function signInPath(code: string, audience: Audience, asked: Query | string | undefined): string {
  const query = portalQuery(audience, asked);
  return `${authPath(code, audience)}${query ? `?next=${encodeURIComponent(query)}` : ''}`;
}
