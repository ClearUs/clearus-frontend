import 'server-only';
import { ApiResponseError } from './client';

/** Passes the API's own message to the browser, or says that it could not be reached. */
export function apiFailure(error: unknown, unavailable: string) {
  if (error instanceof ApiResponseError && error.status < 500) return Response.json({ detail: error.message }, { status: error.status });
  console.error('[API]', error instanceof Error ? error.message : error);
  return Response.json({ detail: unavailable }, { status: 503 });
}
