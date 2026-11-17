import React from 'react';
import type { Metadata } from 'next';
import LegalPageShell from '@/components/legal/LegalPageShell';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service governing your access to and use of the ClearUs academic clearance platform and institutional portals.',
  openGraph: {
    title: 'Terms of Service | ClearUs',
    description:
      'Terms of Service governing your access to and use of the ClearUs academic clearance platform and institutional portals.',
  },
};

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      eyebrow="LEGAL & COMPLIANCE"
      title="Terms of Service"
      effectiveDate="Effective Date: November 17, 2026 • Last Updated: November 17, 2026"
      activePage="terms"
    >
      <div className="space-y-8 text-gray-600 text-sm sm:text-base leading-relaxed">
        {/* Intro */}
        <p>
          Welcome to ClearUs (
          <a
            href="https://clearus.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
          >
            https://clearus.tech
          </a>
          ). These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the ClearUs web application,
          institutional portals, and related services (the &ldquo;Service&rdquo;) operated by{' '}
          <strong className="font-semibold text-gray-900">ClearUs Digital Infrastructure Limited</strong> (&ldquo;ClearUs,&rdquo;
          &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). By accessing or using the Service, you agree to be bound by these
          Terms.
        </p>

        {/* Section 1 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            1. Eligibility &amp; Account Registration
          </h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Students &amp; Staff:</strong> You must be an authorized student,
                alumnus, or administrative staff member of a participating academic institution to access institutional clearance
                portals.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Account Security:</strong> You are responsible for maintaining the
                confidentiality of your login credentials and for all activities conducted under your account. You must notify us
                immediately at{' '}
                <a
                  href="mailto:support@clearus.tech"
                  className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
                >
                  support@clearus.tech
                </a>{' '}
                if you suspect unauthorized access.
              </span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            2. Acceptable Use
          </h2>
          <p className="mb-4">You agree not to:</p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Submit falsified, altered, or fraudulent receipts, clearance forms, or academic credentials.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Impersonate another student, university official, or administrator.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                Attempt to bypass authentication controls, scrape data, reverse-engineer the platform, or disrupt system availability.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Upload malicious code, viruses, or unlawful content.</span>
            </li>
          </ul>
          <p className="mt-4">
            Violation of these rules may result in immediate account suspension and notification to your institution&rsquo;s
            administrative authorities.
          </p>
        </section>

        {/* Section 3 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            3. Institutional Verification &amp; Decisions
          </h2>
          <p>
            ClearUs provides the digital workflow infrastructure for academic clearance. Final approval or rejection of
            departmental, library, bursary, or administrative clearance rests solely with your academic institution. ClearUs
            Digital Infrastructure Limited is not liable for institutional delays, academic holds, or administrative decisions made
            by university personnel.
          </p>
        </section>

        {/* Section 4 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            4. Intellectual Property
          </h2>
          <p>
            All software, user interface designs, branding, logos, and underlying code comprising the ClearUs platform are the
            exclusive property of ClearUs Digital Infrastructure Limited and are protected by applicable intellectual property
            laws. You retain ownership of the personal documents you upload, while granting ClearUs a limited license to host,
            process, and display those documents solely to deliver the Service.
          </p>
        </section>

        {/* Section 5 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            5. Service Availability &amp; Disclaimer
          </h2>
          <p>
            The Service is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis. While we strive for continuous
            uptime, we do not guarantee uninterrupted access during scheduled maintenance or third-party infrastructure outages. To
            the maximum extent permitted by law, ClearUs disclaims all implied warranties of merchantability or fitness for a
            particular purpose.
          </p>
        </section>

        {/* Section 6 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            6. Limitation of Liability
          </h2>
          <p>
            To the fullest extent permitted under Nigerian law, ClearUs Digital Infrastructure Limited shall not be liable for any
            indirect, incidental, consequential, or punitive damages arising from your use of, or inability to use, the Service.
          </p>
        </section>

        {/* Section 7 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            7. Changes to These Terms
          </h2>
          <p>
            We may update these Terms periodically to reflect platform updates or legal requirements. Continued use of the Service
            after updated Terms are posted constitutes acceptance of the revised Terms.
          </p>
        </section>

        {/* Section 8 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            8. Governing Law &amp; Contact
          </h2>
          <p className="mb-4">
            These Terms are governed by and construed in accordance with the laws of the{' '}
            <strong className="font-semibold text-gray-900">Federal Republic of Nigeria</strong>. For questions or support,
            contact:
          </p>
          <ul className="space-y-2.5">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Company:</strong> ClearUs Digital Infrastructure Limited
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Email:</strong>{' '}
                <a
                  href="mailto:support@clearus.tech"
                  className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
                >
                  support@clearus.tech
                </a>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Website:</strong>{' '}
                <a
                  href="https://clearus.tech"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
                >
                  https://clearus.tech
                </a>
              </span>
            </li>
          </ul>
        </section>
      </div>
    </LegalPageShell>
  );
}
