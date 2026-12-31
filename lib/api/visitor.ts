import 'server-only';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

const SECRET = process.env.VISITOR_ADDRESS_SECRET;

/**
 * Tells the API who a request is for, so its audit log and limits do not count
 * every visitor as this server. The API shares the secret and checks the
 * signature: HMAC-SHA256 of `{timestamp}.{address}`, in hex. The secret itself is
 * never sent. Without one, nothing is sent.
 *
 * `x-real-ip` is written by Vercel, over anything the visitor put there. A host
 * that passes it on unchanged must not be given the secret.
 */
export function visitorHeaders(incoming: Headers): Record<string, string> {
  const address = incoming.get('x-real-ip')?.trim() ?? '';
  if (!SECRET || !isIP(address)) return {};
  const timestamp = String(Math.floor(Date.now() / 1000));
  return {
    'X-Visitor-Address': address,
    'X-Visitor-Timestamp': timestamp,
    'X-Visitor-Signature': createHmac('sha256', SECRET).update(`${timestamp}.${address}`).digest('hex'),
  };
}
