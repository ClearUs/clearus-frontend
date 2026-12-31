const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN;

export function getTenantFromHost(host: string | null): string | undefined {
  if (!APP_DOMAIN || !host) return undefined;

  const bareHost = host.split(':')[0].toLowerCase();

  if (
    bareHost === APP_DOMAIN ||
    bareHost === `www.${APP_DOMAIN}` ||
    !bareHost.endsWith(`.${APP_DOMAIN}`)
  ) {
    return undefined;
  }

  return bareHost.replace(`.${APP_DOMAIN}`, '');
}

/** The school a request is for: its subdomain, or the code the page sent when there is none. */
export function getRequestTenant(request: Request, code?: unknown): string | undefined {
  const tenant = getTenantFromHost(request.headers.get('host')) ?? (typeof code === 'string' ? code.toLowerCase().trim() : undefined);
  // The demo school has no API of its own.
  return tenant && tenant !== 'demo' ? tenant : undefined;
}
