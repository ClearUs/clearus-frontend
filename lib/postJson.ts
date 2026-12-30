export interface PostResult {
  ok: boolean;
  status: number;
  data: { detail?: string; code?: string; simulated?: boolean } & Record<string, unknown>;
}

/** Sends JSON to one of our own API routes. It never throws: a dropped connection comes back as `status: 0`. */
export async function postJson(url: string, body: Record<string, unknown>): Promise<PostResult> {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (!response) return { ok: false, status: 0, data: { detail: 'Network error. Please try again.' } };
  return { ok: response.ok, status: response.status, data: await response.json().catch(() => ({})) };
}
