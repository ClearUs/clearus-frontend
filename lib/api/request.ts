import 'server-only';
import { headers as incomingHeaders } from 'next/headers';
import { ApiResponseError, getBackendUrl } from './client';
import { visitorHeaders } from './visitor';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  token?: string;
  tenant?: string;
  /** The answer is the same for everyone and kept, so no visitor is named. */
  shared?: boolean;
};

export async function apiRequest<T>(
  path: string,
  { body, token, tenant, shared, headers: extraHeaders, ...init }: RequestOptions = {},
): Promise<T> {
  const baseUrl = getBackendUrl(tenant);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(shared ? {} : visitorHeaders(await incomingHeaders())),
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
