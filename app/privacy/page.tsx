import React from 'react';
import type { Metadata } from 'next';
import LegalPageShell from '@/components/legal/LegalPageShell';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how ClearUs Digital Infrastructure Limited collects, uses, stores, and protects personal data in compliance with the Nigeria Data Protection Act (NDPA) 2023.',
  openGraph: {
    title: 'Privacy Policy | ClearUs',
    description:
      'Learn how ClearUs Digital Infrastructure Limited collects, uses, stores, and protects personal data in compliance with the Nigeria Data Protection Act (NDPA) 2023.',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      eyebrow="LEGAL & DATA PROTECTION"
      title="Privacy Policy"
      effectiveDate="Effective Date: November 17, 2026 • Last Updated: November 17, 2026"
      activePage="privacy"
    >
      <div className="space-y-8 text-gray-600 text-sm sm:text-base leading-relaxed">
        {/* Intro */}
        <p>
          ClearUs Digital Infrastructure Limited (&ldquo;ClearUs,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;)
          operates the ClearUs academic clearance platform accessible at{' '}
          <a
            href="https://clearus.tech"
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
          >
            https://clearus.tech
          </a>{' '}
          and associated institutional portals (the &ldquo;Service&rdquo;). This Privacy Policy explains how we collect, use, store, and
          protect personal data in compliance with the{' '}
          <strong className="font-semibold text-gray-900">Nigeria Data Protection Act (NDPA) 2023</strong> and applicable data
          protection standards.
        </p>

        {/* Section 1 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            1. Information We Collect
          </h2>
          <p className="mb-4">
            When students, university administrators, or visitors interact with ClearUs, we may collect:
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Account &amp; Identification Data:</strong> Full name,
                institutional or personal email address, matriculation or staff ID number, department, faculty, and graduation cohort.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Clearance &amp; Verification Records:</strong> Uploaded clearance
                documents, departmental sign-off statuses, bursary and library clearance confirmations, and verification timestamps.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Technical &amp; Usage Data:</strong> IP address, browser type, device
                metadata, authentication tokens, and session logs necessary to maintain platform security and performance.
              </span>
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            2. How We Use Your Information
          </h2>
          <p className="mb-4">
            We process personal data strictly to operate and improve the Service, including to:
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Authenticate student and administrative accounts against authorized institutional domains.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Facilitate departmental, library, bursary, and faculty clearance workflows.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Generate verifiable digital clearance certificates and audit trails for participating institutions.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Prevent fraud, unauthorized access, and system abuse.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                Respond to support inquiries sent to{' '}
                <a
                  href="mailto:support@clearus.tech"
                  className="text-green-700 hover:text-green-800 font-medium underline underline-offset-2 transition-colors"
                >
                  support@clearus.tech
                </a>
                .
              </span>
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            3. Lawful Basis &amp; Institutional Relationship
          </h2>
          <p>
            ClearUs processes personal data under the lawful bases of{' '}
            <strong className="font-semibold text-gray-900">contractual necessity</strong> (delivering clearance services requested
            by users and partner institutions),{' '}
            <strong className="font-semibold text-gray-900">legitimate interest</strong> (securing platform infrastructure), and{' '}
            <strong className="font-semibold text-gray-900">user consent</strong>. For institutional deployments, the participating
            university acts as the Data Controller for official student records, and ClearUs acts as a Data Processor operating under
            institutional authorization.
          </p>
        </section>

        {/* Section 4 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            4. Data Sharing &amp; Third-Party Infrastructure
          </h2>
          <p className="mb-4">We do not sell or rent personal data. We share data only with:</p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Authorized University Personnel:</strong> Departmental officers,
                bursary staff, and administrators within your institution required to review and approve your clearance.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Cloud Infrastructure Providers:</strong> We host our servers,
                databases, and encrypted file storage on{' '}
                <strong className="font-semibold text-gray-900">Amazon Web Services (AWS)</strong>, which maintains enterprise-grade
                physical and network security controls.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                <strong className="font-semibold text-gray-900">Legal &amp; Regulatory Authorities:</strong> Where required by Nigerian
                law, court order, or regulatory mandate.
              </span>
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            5. Data Retention &amp; Security
          </h2>
          <p>
            We implement encryption in transit (HTTPS/TLS), encrypted storage, role-based access controls, and audit logging to
            protect user records. Personal data is retained only as long as necessary to fulfill institutional clearance
            requirements or comply with statutory record-keeping obligations.
          </p>
        </section>

        {/* Section 6 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            6. Your Rights Under the NDPA 2023
          </h2>
          <p className="mb-4">Subject to applicable law and institutional policies, you have the right to:</p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Request access to the personal data we hold about you.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Request correction of inaccurate or incomplete profile details.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>Request deletion or restriction of your data where retention is no longer legally required.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-600 mt-2.5 shrink-0" />
              <span>
                Withdraw consent where processing is based on consent, or lodge a complaint with the{' '}
                <strong className="font-semibold text-gray-900">Nigeria Data Protection Commission (NDPC)</strong>.
              </span>
            </li>
          </ul>
        </section>

        {/* Section 7 */}
        <section className="border-t border-gray-100 pt-7">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight font-jakarta mb-3">
            7. Contact Us
          </h2>
          <p className="mb-4">
            For privacy inquiries, data access requests, or support, contact our team at:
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
