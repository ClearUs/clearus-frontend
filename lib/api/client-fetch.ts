'use client';

import { detailOf } from '@/lib/api/client';
import { isDevMode } from '@/lib/mode';

export class ClientApiError extends Error {
  /** True when the API said what was wrong. */
  readonly explained: boolean;
  constructor(
    public status: number,
    public body: unknown,
  ) {
    const detail = detailOf(body);
    super(detail ?? `Request failed with status ${status}`);
    this.name = 'ClientApiError';
    this.explained = !!detail;
  }
}

const renewedAt = () => /(?:^|; )cu_renewed=(\d+)/.exec(document.cookie)?.[1];

let renewal: Promise<boolean> | null = null;

/**
 * A refresh token works once, so only one renewal may run at a time: requests in
 * this tab share it, and other tabs wait for the lock and then see it is done.
 */
function renewSession(before: string | undefined): Promise<boolean> {
  if (renewedAt() !== before) return Promise.resolve(true);
  const run = async () => (renewedAt() !== before ? true : tryRefresh());
  if (renewal) return renewal;
  const current = (async () => (navigator.locks ? await navigator.locks.request('cu-refresh', run) : run()))().finally(() => {
    renewal = null;
  });
  renewal = current;
  return current;
}

async function tryRefresh(): Promise<boolean> {
  const signedIn = /(^|; )cu_role=/.test(document.cookie);
  const res = await fetch('/api/auth/refresh', { method: 'POST' });
  // The session has ended and its cookies are gone: the server now shows the expired page.
  if (res.status === 401 && signedIn && !isDevMode()) window.location.reload();
  return res.ok;
}

type FetchOptions = Omit<RequestInit, 'body'> & { body?: unknown };

/** Sends a request as the signed-in person, renewing the sign-in once if it ran out. */
export async function clientRequest(path: string, options: FetchOptions = {}): Promise<Response> {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const buildRequest = () => {
    const headers: Record<string, string> = {
      ...(!isFormData && options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers as Record<string, string>),
    };

    // The site's own sign-in routes hold the cookies; everything else goes to the school's API.
    return fetch(path.startsWith('/api/auth/') ? path : `/api/proxy${path}`, {
      ...options,
      headers,
      body: isFormData
        ? (options.body as FormData)
        : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
    });
  };

  const sessionAtStart = renewedAt();
  let res = await buildRequest();

  if (res.status === 401) {
    const refreshed = await renewSession(sessionAtStart);
    if (refreshed) {
      res = await buildRequest();
    }
  }

  if (!res.ok) {
    let errorBody: unknown;
    try {
      errorBody = await res.json();
    } catch {
      errorBody = { detail: res.statusText };
    }
    throw new ClientApiError(res.status, errorBody);
  }
  return res;
}

export async function clientFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const res = await clientRequest(path, options);
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}
