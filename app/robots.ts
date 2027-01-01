import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN;
  // Keep every other deployment, such as staging, out of search results.
  if (appDomain && appDomain !== 'clearus.tech') return { rules: { userAgent: '*', disallow: '/' } };

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/staff/',
        '/student/',
        '/auth/',
        '/dashboard/',
        '/admin/',
      ],
    },
    sitemap: 'https://clearus.tech/sitemap.xml',
  };
}
