import { cookies } from 'next/headers';
import { loginVerify2fa } from '@/lib/api/auth';
import { ApiResponseError, getBackendUrl } from '@/lib/api/client';
import { markReturning } from '@/lib/sessionCookies';
import { getTenantFromHost } from '@/lib/tenant';

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const base64 = token.split('.')[1];
    const json = Buffer.from(base64, 'base64url').toString('utf-8');
    return JSON.parse(json);
  } catch {
    return {};
  }
}

export async function POST(request: Request) {
  let email: string;
  let code: string;
  let remember: boolean;

  try {
    const body = await request.json();
    email = body.email;
    code = body.code;
    remember = body.remember === true;
  } catch {
    return Response.json(
      { detail: 'Invalid request body.' },
      { status: 400 },
    );
  }

  if (!email || !code) {
    return Response.json(
      { detail: 'Email and verification code are required.' },
      { status: 400 },
    );
  }

  const tenant = getTenantFromHost(request.headers.get('host'));

  try {
    const data = await loginVerify2fa(email, code, tenant);
    const claims = decodeJwtPayload(data.access);
    const userId = typeof claims.user_id === 'string' ? claims.user_id : '';

    let role = 'student';
    if (typeof claims.role === 'string') {
      role = claims.role.toLowerCase();
    } else if (claims.is_staff === true) {
      role = 'staff';
    } else {
      try {
        const backend = getBackendUrl(tenant);
        const meRes = await fetch(`${backend}/api/v1/iam/students/me/`, {
          headers: {
            Authorization: `Bearer ${data.access}`,
            Accept: 'application/json',
            ...(tenant ? { 'x-tenant': tenant } : {}),
          },
        });
        if (meRes.ok) {
          role = 'student';
        } else if (meRes.status === 404) {
          role = 'staff';
        }
      } catch {
        role = 'student';
      }
    }

    const store = await cookies();
    const isProduction = process.env.NODE_ENV === 'production';
    const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN; // e.g. "clearus.tech"

    const cookieBase = {
      secure: isProduction,
      sameSite: 'lax' as const,
      path: '/',
      ...(isProduction && appDomain ? { domain: `.${appDomain}` } : {}),
    };

    // "Keep me signed in on this device"
    const keep = 60 * 60 * 24 * (remember ? 30 : 1);

    store.set('cu_access', data.access, { ...cookieBase, httpOnly: false, maxAge: 60 * 60 });
    store.set('cu_refresh', data.refresh, { ...cookieBase, httpOnly: true, maxAge: keep });
    store.set('cu_role', role, { ...cookieBase, httpOnly: false, maxAge: keep });
    store.set('cu_email', email, { ...cookieBase, httpOnly: false, maxAge: keep });
    store.set('cu_user_id', userId, { ...cookieBase, httpOnly: false, maxAge: keep });
    if (tenant) {
      store.set('cu_tenant', tenant, { ...cookieBase, httpOnly: false, maxAge: keep });
    }

    markReturning(store);

    return Response.json({ user_id: userId, role });
  } catch (err) {
    if (err instanceof ApiResponseError) {
      return Response.json(
        { detail: err.message },
        { status: err.status },
      );
    }
    return Response.json(
      { detail: 'Verification service unavailable. Please try again.' },
      { status: 503 },
    );
  }
}
