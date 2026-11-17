import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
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
