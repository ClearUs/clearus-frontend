import React from 'react';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://clearus.tech/#organization',
      name: 'ClearUs',
      legalName: 'ClearUs Digital Infrastructure Limited',
      url: 'https://clearus.tech',
      email: 'support@clearus.tech',
      description:
        'Unified institutional gateway to complete departmental, library, and bursary university clearances online with digital verification.',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://clearus.tech/#website',
      url: 'https://clearus.tech',
      name: 'ClearUs',
      publisher: {
        '@id': 'https://clearus.tech/#organization',
      },
    },
  ],
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full min-h-screen bg-white text-[#13241A] font-sans antialiased selection:bg-[#DCFCE7] selection:text-[#15803D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </div>
  );
}
