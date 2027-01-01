import { NextRequest, NextResponse } from 'next/server';

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN;

/** Staff addresses about one thing, and the screen that shows it. */
const STAFF_PAGES: Record<string, string> = { clearances: 'queue', units: 'units' };

function extractTenant(hostname: string): string | null {
  if (!APP_DOMAIN) return null;

  const bareHost = hostname.split(':')[0].toLowerCase();

  if (
    bareHost === APP_DOMAIN ||
    bareHost === `www.${APP_DOMAIN}` ||
    !bareHost.endsWith(`.${APP_DOMAIN}`)
  ) {
    return null;
  }

  return bareHost.replace(`.${APP_DOMAIN}`, '');
}

export function proxy(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const bareHost = hostname.split(':')[0].toLowerCase();
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/staff-dashboard') ||
    pathname.startsWith('/student-dashboard') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // If visiting the apex/root domain (e.g. clearus.tech or www.clearus.tech)
  // with a tenant path (/auth/[code], /student/[code], /staff/[code]),
  // redirect immediately to the tenant subdomain (e.g. futo.clearus.tech/auth).
  if (APP_DOMAIN && (bareHost === APP_DOMAIN || bareHost === `www.${APP_DOMAIN}`)) {
    const authMatch = pathname.match(/^\/auth\/([a-zA-Z0-9_-]+)(.*)/);
    if (authMatch) {
      const tenantCode = authMatch[1].toLowerCase();
      const rest = authMatch[2] || '';
      return NextResponse.redirect(`https://${tenantCode}.${APP_DOMAIN}/auth${rest}${search}`);
    }

    const studentMatch = pathname.match(/^\/student\/([a-zA-Z0-9_-]+)(.*)/);
    if (studentMatch) {
      const tenantCode = studentMatch[1].toLowerCase();
      const rest = studentMatch[2] || '';
      return NextResponse.redirect(`https://${tenantCode}.${APP_DOMAIN}/student${rest}${search}`);
    }

    const staffMatch = pathname.match(/^\/staff\/([a-zA-Z0-9_-]+)(.*)/);
    if (staffMatch) {
      const tenantCode = staffMatch[1].toLowerCase();
      const rest = staffMatch[2] || '';
      return NextResponse.redirect(`https://${tenantCode}.${APP_DOMAIN}/staff${rest}${search}`);
    }

    return NextResponse.next();
  }

  const tenant = extractTenant(hostname);

  if (!tenant) return NextResponse.next();

  const segments = pathname.split('/').filter(Boolean);

  // If a request on a subdomain already includes the tenant segment in the path (e.g. futo.clearus.tech/auth/futo),
  // normalize and redirect to the clean subdomain path (e.g. futo.clearus.tech/auth).
  if (segments.length >= 2 && segments[1].toLowerCase() === tenant.toLowerCase()) {
    const cleanPath = `/${segments[0]}${segments.slice(2).length > 0 ? '/' + segments.slice(2).join('/') : ''}`;
    return NextResponse.redirect(new URL(`${cleanPath}${search}`, request.url));
  }

  const url = request.nextUrl.clone();

  if (pathname === '/' || pathname === '/auth') {
    url.pathname = `/auth/${tenant}`;
  } else if (pathname === '/set-password') {
    // The address in the student welcome email.
    url.pathname = `/student/${tenant}/set-password`;
  } else if (pathname === '/accept-invitation') {
    // The address in every invitation email, for staff and students.
    url.pathname = `/auth/${tenant}/accept-invitation`;
  } else if (pathname === '/support') {
    // Linked in every email. Help is on the public site.
    return NextResponse.redirect(`https://${APP_DOMAIN}/`);
  } else if (segments[0] === 'clearances') {
    // The address in emails about a clearance: /clearances/{id}/steps/{id}.
    url.pathname = '/student';
    if (segments[1]) url.searchParams.set('clearance', segments[1]);
    if (segments[2] === 'steps' && segments[3]) url.searchParams.set('step', segments[3]);
    return NextResponse.redirect(url);
  } else if (segments[0] === 'staff' && STAFF_PAGES[segments[1]] && segments[2]) {
    // The addresses for staff emails: /staff/clearances/{id}, with /steps/{id} for one step, and /staff/units/{id}.
    url.pathname = '/staff';
    url.searchParams.set('view', STAFF_PAGES[segments[1]]);
    url.searchParams.set('id', segments[2]);
    if (segments[1] === 'clearances' && segments[3] === 'steps' && segments[4]) url.searchParams.set('step', segments[4]);
    return NextResponse.redirect(url);
  } else if (!['auth', 'student', 'staff'].includes(segments[0])) {
    // Only these pages belong to a school. The rest (privacy, terms) are the same everywhere.
    return NextResponse.next();
  } else {
    const restOfPath = segments.slice(1).join('/');
    url.pathname = `/${segments[0]}/${tenant}${restOfPath ? `/${restOfPath}` : ''}`;
  }

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
