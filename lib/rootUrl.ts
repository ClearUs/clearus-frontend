'use client';

import { useSyncExternalStore } from 'react';

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN;

/** On a school's subdomain "/" is that school's sign-in, so main-site links need the full address. */
export function rootUrl(path: string) {
  const onSubdomain = APP_DOMAIN && window.location.hostname.endsWith(`.${APP_DOMAIN}`) && window.location.hostname !== `www.${APP_DOMAIN}`;
  return onSubdomain ? `https://${APP_DOMAIN}${path}` : path;
}

const never = () => () => {};

export const useRootUrl = (path: string) => useSyncExternalStore(never, () => rootUrl(path), () => path);

/** Sign-in page of a school: its own subdomain on the live site, a path anywhere else. */
export function portalUrl(code: string) {
  const live = APP_DOMAIN && (window.location.hostname === APP_DOMAIN || window.location.hostname.endsWith(`.${APP_DOMAIN}`));
  return live ? `https://${code}.${APP_DOMAIN}/auth` : `/auth/${code}`;
}

export const usePortalUrl = (code: string) => useSyncExternalStore(never, () => portalUrl(code), () => `/auth/${code}`);
