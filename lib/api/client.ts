const API_DOMAIN = process.env.NEXT_PUBLIC_API_DOMAIN; // e.g. "clearus.tech"
const API_LABEL = process.env.NEXT_PUBLIC_API_LABEL || 'api'; // "staging-api" on the staging site
const DEFAULT_API_URL = API_DOMAIN ? `https://${API_LABEL}.${API_DOMAIN}` : 'https://api.clearus.tech';
const FALLBACK_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_URL;

export function getBackendUrl(tenant?: string): string {
  const cleanTenant = tenant?.toLowerCase().replace(/_schema$/, '').trim();
  // The tenant can come from the browser, so it must not be able to change the host.
  if (API_DOMAIN && cleanTenant && /^[a-z0-9-]+$/.test(cleanTenant)) {
    return `https://${cleanTenant}-${API_LABEL}.${API_DOMAIN}`;
  }
  return FALLBACK_URL;
}

/** The API's message. For fields it rejects, it sends a list instead of a sentence. */
export function detailOf(body: unknown): string | undefined {
  const detail = typeof body === 'object' && body && 'detail' in body ? body.detail : undefined;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((item) => item?.msg).filter(Boolean).join('. ') || undefined;
}

export class ApiResponseError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    super(detailOf(body) ?? `Request failed with status ${status}`);
    this.name = 'ApiResponseError';
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  token?: string;
  tenant?: string;
};

export async function apiRequest<T>(
  path: string,
  { body, token, tenant, headers: extraHeaders, ...init }: RequestOptions = {},
): Promise<T> {
  const baseUrl = getBackendUrl(tenant);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders as Record<string, string>,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let errorBody: unknown;
    try {
      errorBody = await res.json();
    } catch {
      errorBody = { detail: res.statusText };
    }
    throw new ApiResponseError(res.status, errorBody);
  }

  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}
