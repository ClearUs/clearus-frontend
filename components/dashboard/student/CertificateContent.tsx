'use client';

import React from 'react';
import UniversityCrest, { hasUniversityCrest } from '@/components/landing/UniversityCrest';
import { LogoIcon } from '@/components/dashboard/staff/shared/StaffIcons';
import { certificateDetails, downloadCertificate, QR_MODULES, SESSION } from '@/components/dashboard/student/shared/certificate';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, Breadcrumb, cx, FOCUS, PageHeading, Panel, PanelTitle, StudentPage, TwoColumns } from '@/components/dashboard/student/shared/StudentUI';
import type { ClearanceItem } from '@/data/studentClearances';

export default function CertificateContent({ clearance }: { clearance: ClearanceItem }) {
  const { institution, user, goTo, openClearance, showToast } = useStudentPortal();
  const details = certificateDetails(clearance, institution, user);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${details.link}`);
      showToast({ tone: 'success', title: 'Link copied', body: details.link });
    } catch {
      showToast({ tone: 'error', title: 'The link was not copied', body: 'Select the link and copy it yourself.' });
    }
  };

  return (
    <StudentPage>
      <TwoColumns
        railGap={16}
        rail={
          <>
            <Panel tone="green" className="flex flex-col gap-3">
              <Icon name="shield" size={24} className="text-[#15803D]" />
              <PanelTitle>Anyone can verify this</PanelTitle>
              <p className="text-[13px] leading-5 text-[#33463A]">Employers or other schools can confirm this certificate is genuine using the link below.</p>
              <button
                type="button"
                aria-label="Copy the link"
                onClick={copyLink}
                className={cx('flex h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#E2EBE5] bg-white px-3.5 text-left transition-colors hover:border-[#C9D8CE]', FOCUS)}
              >
                <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-[#13241A]">{details.link}</span>
                <Icon name="copy" size={16} className="text-[#15803D]" />
              </button>
              <ActionButton className="w-full" onClick={copyLink}>
                <Icon name="link" size={18} />
                Copy verification link
              </ActionButton>
            </Panel>
            <Panel className="flex flex-col gap-3.5">
              <PanelTitle>Certificate details</PanelTitle>
              {[
                ['Issued', details.issued],
                ['Clearance', clearance.title],
                ['Issued by', clearance.officer],
                ['Status', 'Valid'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 text-[14px] leading-[22px]">
                  <span className="text-[#33463A]">{label}</span>
                  <span className="text-right font-medium text-[#13241A]">{value}</span>
                </div>
              ))}
            </Panel>
            <Panel className="flex flex-col gap-2">
              <PanelTitle>What happens next</PanelTitle>
              <p className="text-[13px] leading-5 text-[#5E7165]">Present a printed copy at the Academic Registry when you request your transcript or convocation documents.</p>
            </Panel>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Breadcrumb items={[{ label: 'My Clearances', onClick: () => goTo('clearances') }, { label: clearance.title, onClick: () => openClearance(clearance.id), plain: true }, { label: 'Certificate' }]} />
          <PageHeading
            title={`${clearance.title} certificate`}
            subtitle={`Signed proof of completion for ${SESSION}.`}
            action={
              <div className="flex shrink-0 gap-3">
                <ActionButton variant="outline" onClick={() => window.print()}>
                  <Icon name="print" size={18} />
                  Print
                </ActionButton>
                <ActionButton onClick={() => downloadCertificate(clearance, institution, user)}>
                  <Icon name="download" size={18} />
                  Download PDF
                </ActionButton>
              </div>
            }
          />

          <section aria-label="Certificate" className="print-sheet rounded-[20px] border border-[#E2EBE5] bg-white p-8 max-sm:p-3">
            <div className="flex flex-col items-center gap-3.5 rounded-[14px] border-2 border-[#16A34A] p-10 text-center max-sm:px-4 max-sm:py-7">
              {hasUniversityCrest(institution.code) ? <UniversityCrest code={institution.code} width={83} height={80} className="h-20 w-[83px] object-contain" /> : <LogoIcon className="h-20 w-20" />}
              <p className="text-[12px] font-semibold uppercase leading-4 tracking-[0.72px] text-[#15803D]">{institution.name}</p>
              <h2 className="font-jakarta text-[30px] font-extrabold leading-[38px] text-[#13241A] max-sm:text-[24px] max-sm:leading-8">Certificate of Clearance</h2>
              <p className="text-[14px] leading-[22px] text-[#5E7165]">This is to certify that</p>
              <p className="font-jakarta text-[30px] font-extrabold leading-[38px] text-[#15803D] max-sm:text-[24px] max-sm:leading-8">{user.name}</p>
              <p className="text-[14px] font-medium leading-[22px] text-[#33463A]">{details.student}</p>
              <p className="max-w-[440px] text-[14px] leading-[22px] text-[#5E7165]">{details.statement}</p>
              <ul className="flex flex-wrap justify-center gap-2.5">
                {clearance.steps.map((step) => (
                  <li key={step.id} className="flex h-[34px] items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 text-[12px] font-semibold leading-4 text-[#15803D]">
                    <Icon name="check" size={14} />
                    {step.shortTitle}
                  </li>
                ))}
              </ul>
              <span className="h-2" />
              <span className="h-px w-full bg-[#E2EBE5]" />
              <div className="flex w-full items-center justify-between gap-6 py-2 max-sm:flex-col">
                <div className="flex flex-1 flex-col gap-1.5 text-left max-sm:text-center">
                  <span className="h-px w-40 bg-[#8A9A90]" />
                  <span className="text-[14px] font-medium leading-[22px] text-[#13241A]">{clearance.officer}</span>
                  <span className="text-[13px] leading-5 text-[#5E7165]">Issued {details.issued}</span>
                </div>
                <svg aria-hidden="true" width="88" height="88" viewBox="0 0 88 88" className="shrink-0">
                  <rect x="0.5" y="0.5" width="87" height="87" rx="7.5" fill="#FFFFFF" stroke="#C9D8CE" />
                  <path transform="translate(6.5 6.5) scale(5)" fill="#13241A" fillRule="evenodd" d={QR_MODULES} />
                </svg>
                <div className="flex flex-1 flex-col gap-0.5 text-right max-sm:text-center">
                  <span className="text-[13px] leading-5 text-[#5E7165]">Certificate ref.</span>
                  <span className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">{details.ref}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </TwoColumns>
    </StudentPage>
  );
}
