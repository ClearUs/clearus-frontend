'use client';

import { clientFetch, clientRequest, ClientApiError } from '@/lib/api/client-fetch';

const V1 = '/api/v1';

type Query = Record<string, string | number | boolean | null | undefined | string[]>;

function withQuery(path: string, query?: Query) {
  const search = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (Array.isArray(value)) value.forEach((item) => search.append(key, item));
    else if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const text = search.toString();
  return `${V1}${path}${text ? `?${text}` : ''}`;
}

/** Calls to the school's API as the signed-in person. */
export const api = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) => clientFetch<T>(withQuery(path, query), { signal }),
  post: <T>(path: string, body?: unknown, signal?: AbortSignal) => clientFetch<T>(withQuery(path), { method: 'POST', body, signal }),
  patch: <T>(path: string, body: unknown, signal?: AbortSignal) => clientFetch<T>(withQuery(path), { method: 'PATCH', body, signal }),
  remove: <T>(path: string, query?: Query) => clientFetch<T>(withQuery(path, query), { method: 'DELETE' }),
};

/** What went wrong, in the API's words when it gave a reason the person can act on. */
export function reasonOf(error: unknown, fallback = 'Check your connection and try again.'): string {
  if (error instanceof ClientApiError && error.status >= 400 && error.status < 500 && error.explained) return error.message;
  return fallback;
}

export const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError';

/** The answer keeps this browser signed in; every other one is signed out. */
export const changePassword = (current: string, next: string) => clientFetch('/api/auth/password', { method: 'POST', body: { current, next } });

/** The browser and system this page is open in, as "Chrome on Android". */
export function thisDevice(): string {
  const agent = navigator.userAgent;
  const browser = /Edg\//.test(agent) ? 'Edge' : /OPR\//.test(agent) ? 'Opera' : /Firefox\/|FxiOS/.test(agent) ? 'Firefox' : /Chrome\/|CriOS/.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : 'Browser';
  const system = /Android/.test(agent) ? 'Android' : /iPhone/.test(agent) ? 'iPhone' : /iPad/.test(agent) ? 'iPad' : /Windows/.test(agent) ? 'Windows' : /Mac/.test(agent) ? 'Mac' : /Linux/.test(agent) ? 'Linux' : '';
  return system ? `${browser} on ${system}` : browser;
}

/** Files are read through this site, so the sign-in goes with them. */
function filePath(assetId: string, url?: string | null) {
  if (url) {
    const { pathname, search } = new URL(url, 'https://files.invalid');
    if (pathname.startsWith(`${V1}/`)) return `${pathname}${search}`;
  }
  return `${V1}/vault/${assetId}/download/`;
}

export async function readFile(assetId: string, url?: string | null): Promise<Blob> {
  return (await clientRequest(filePath(assetId, url))).blob();
}

export async function saveFile(assetId: string, fileName: string, url?: string | null) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await readFile(assetId, url));
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** Where messages to the Registry go: the API has no address for a school's own registry. */
export const HELP_EMAIL = 'support@clearus.tech';

/** The API does not send messages, so they open in the person's own email app. */
export function openEmail(to: string, subject: string, body: string) {
  window.location.href = `mailto:${encodeURIComponent(to).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
