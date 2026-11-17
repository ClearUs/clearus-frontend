'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

function ClearUsLogo() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="12" fill="url(#legal_clearus_linear)" />
      <path
        d="M29.15 18.1514V23.6514M14.4834 20.4431V23.6514C14.4834 25.2098 16.9584 26.4014 19.9834 26.4014C23.0084 26.4014 25.4834 25.2098 25.4834 23.6514V20.4431M11.3667 17.3264L19.25 13.7514C19.4813 13.6505 19.731 13.5984 19.9834 13.5984C20.2358 13.5984 20.4854 13.6505 20.7167 13.7514L28.6 17.3264C28.755 17.4015 28.8857 17.5187 28.9772 17.6646C29.0686 17.8105 29.1171 17.9792 29.1171 18.1514C29.1171 18.3236 29.0686 18.4924 28.9772 18.6383C28.8857 18.7842 28.755 18.9014 28.6 18.9764L20.7167 22.5514C20.4854 22.6524 20.2358 22.7045 19.9834 22.7045C19.731 22.7045 19.4813 22.6524 19.25 22.5514L11.3667 18.9764C11.2117 18.9014 11.081 18.7842 10.9896 18.6383C10.8981 18.4924 10.8496 18.3236 10.8496 18.1514C10.8496 17.9792 10.8981 17.8105 10.9896 17.6646C11.081 17.5187 11.2117 17.4015 11.3667 17.3264Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#DCFCE7"
      />
      <defs>
        <linearGradient id="legal_clearus_linear" x1="0" y1="0" x2="28.2885" y2="28.2885" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A34A" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  effectiveDate?: string;
  activePage?: 'privacy' | 'terms';
  children: React.ReactNode;
}

export default function LegalPageShell({
  eyebrow,
  title,
  effectiveDate = 'Effective Date: November 17, 2026 • Last Updated: November 17, 2026',
  activePage,
  children,
}: LegalPageShellProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen w-full bg-white flex flex-col justify-between text-[#13241A] font-sans antialiased selection:bg-[#DCFCE7] selection:text-[#15803D]">
      {/* Top Navigation Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full px-4 sm:px-6 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/90 backdrop-blur-md border-b border-gray-200/70 shadow-xs py-2.5 sm:py-3'
            : 'bg-white/80 backdrop-blur-xs border-b border-transparent py-4 sm:py-5'
        }`}
      >
        <div className="w-full max-w-280 mx-auto h-16 sm:h-18 px-3 sm:px-6 flex items-center justify-between">
          {/* Logo Tile */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex items-center gap-2">
              <ClearUsLogo />
              <div className="flex flex-col">
                <span className="text-[16px] font-bold tracking-tight text-[#13241A] font-jakarta">
                  Clear<span className="text-[#15803D]">Us</span>
                </span>
                <span className="text-[8px] text-[#8A9A90] leading-none font-sans">Academic Network</span>
              </div>
            </div>
          </Link>

          {/* Right Links */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="text-[14px] sm:text-[15px] font-medium text-[#33463A] hover:text-[#15803D] transition-colors"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Back to home
            </Link>
            <a
              href="mailto:support@clearus.tech"
              className="text-[14px] sm:text-[15px] font-medium text-[#33463A] hover:text-[#15803D] transition-colors"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Help
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24">
        <div className="w-full max-w-3xl flex flex-col gap-8">
          {/* Centered Page Header (Above the Card) */}
          <div className="text-center max-w-2xl mx-auto flex flex-col items-center gap-2.5">
            <span
              className="text-xs font-semibold uppercase tracking-wider text-green-700"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {eyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight font-jakarta">
              {title}
            </h1>
            <p
              className="text-sm sm:text-base text-gray-500"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {effectiveDate}
            </p>
          </div>

          {/* Main Content Card */}
          <div className="w-full bg-white rounded-3xl border border-gray-200 p-6 sm:p-10 md:p-12 shadow-[0_4px_24px_rgba(0,0,0,0.03)] select-text">
            {children}
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full border-t border-gray-200 py-7 px-4 sm:px-8 lg:px-20 mt-auto">
        <div className="w-full max-w-280 mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#5E7165]">
          <span style={{ fontFamily: 'Inter, sans-serif' }}>
            © 2026 ClearUs Digital Infrastructure Limited
          </span>
          <div className="flex items-center gap-6" style={{ fontFamily: 'Inter, sans-serif' }}>
            <Link
              href="/privacy"
              className={`transition-colors ${
                activePage === 'privacy'
                  ? 'text-[#15803D] font-semibold'
                  : 'hover:text-[#13241A]'
              }`}
            >
              Privacy
            </Link>
            <span>·</span>
            <Link
              href="/terms"
              className={`transition-colors ${
                activePage === 'terms'
                  ? 'text-[#15803D] font-semibold'
                  : 'hover:text-[#13241A]'
              }`}
            >
              Terms
            </Link>
            <span>·</span>
            <a
              href="mailto:support@clearus.tech"
              className="hover:text-[#13241A] transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
