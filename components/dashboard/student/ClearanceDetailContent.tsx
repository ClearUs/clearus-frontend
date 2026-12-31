'use client';

import React from 'react';
import { AboutClearance, ClearanceBadge, ClearanceHelp, ClearanceMark, StepRow } from '@/components/dashboard/student/shared/ClearanceParts';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, Breadcrumb, cx, Notice, Panel, StatusMark, StudentPage, TwoColumns } from '@/components/dashboard/student/shared/StudentUI';
import { downloadCertificate } from '@/components/dashboard/student/shared/certificate';
import type { ClearanceItem } from '@/data/studentClearances';

const NOTE = { green: 'text-[#15803D]', grey: 'text-[#8A9A90]', red: 'text-[#B42318]', amber: 'text-[#B54708]' };

function CertificateCard({ clearance }: { clearance: ClearanceItem }) {
  const { institution, user, openCertificate } = useStudentPortal();
  if (!clearance.certificate) return null;
  return (
    <Panel tone="green" className="flex flex-col gap-3">
      <StatusMark kind="done" size={36} />
      <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#14532D]">Clearance certificate</h2>
      <p className="text-[13px] leading-4 text-[#14532D]">
        Your {clearance.title} certificate is ready. Issued {clearance.certificate.readyOn} · Ref {clearance.certificate.ref}.
      </p>
      <ActionButton className="w-full" onClick={() => openCertificate(clearance.id)}>
        View certificate
        <Icon name="arrow" size={18} />
      </ActionButton>
      <ActionButton variant="outline" className="h-[43px] w-full" onClick={() => downloadCertificate(clearance, institution, user)}>
        Download PDF
      </ActionButton>
    </Panel>
  );
}

export default function ClearanceDetailContent({ clearance }: { clearance: ClearanceItem }) {
  const { clearances, goTo } = useStudentPortal();
  const before = clearances[clearance.number - 2];
  const notice =
    clearance.notice ??
    (clearance.status === 'locked'
      ? {
          tone: 'plain' as const,
          lead: 'Not open yet.',
          body: before ? `This clearance opens once your ${before.title} is approved. Nothing is needed from you yet.` : 'This clearance opens on 1 Nov 2026. Nothing is needed from you yet.',
        }
      : clearance.hold
        ? { tone: 'red' as const, lead: clearance.hold.title, body: clearance.hold.body }
        : null);

  return (
    <StudentPage>
      <TwoColumns
        rail={
          <>
            <CertificateCard clearance={clearance} />
            <AboutClearance clearance={clearance} />
            {clearance.status !== 'approved' && clearance.status !== 'locked' && <ClearanceHelp clearance={clearance} />}
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Breadcrumb items={[{ label: 'My Clearances', onClick: () => goTo('clearances') }, { label: clearance.title }]} />

          <section className="flex flex-col gap-[18px] rounded-2xl border border-[#E2EBE5] bg-white p-6 max-sm:p-4">
            <div className="flex items-center gap-4 max-sm:gap-3">
              <ClearanceMark clearance={clearance} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h1 className={cx('font-jakarta text-[22px] font-bold leading-7 max-sm:text-[20px]', clearance.status === 'locked' ? 'text-[#5E7165]' : 'text-[#13241A]')}>{clearance.title}</h1>
                  <ClearanceBadge status={clearance.status} />
                </div>
                <p className="text-[13px] leading-4 text-[#5E7165]">
                  {[clearance.department, clearance.officer].filter(Boolean).join(' · ')}
                </p>
              </div>
              <span className={cx('shrink-0 text-[13px] leading-4 max-sm:hidden', NOTE[clearance.progressTone])}>{clearance.progressNote}</span>
            </div>
            <div role="progressbar" aria-label="Clearance progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={clearance.progress * 100} className="h-2 overflow-hidden rounded-full bg-[#E2EBE5]">
              <div style={{ width: clearance.progress ? `${clearance.progress * 100}%` : 1 }} className="h-full rounded-full bg-[#16A34A] transition-[width] duration-500" />
            </div>
          </section>

          {notice && (
            <Notice tone={notice.tone} lead={notice.lead}>
              {notice.body}
            </Notice>
          )}

          <div className={cx('flex flex-col gap-1', clearance.steps.length === 0 && 'hidden')}>
            <h2 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#13241A]">Steps</h2>
            <p className="text-[13px] leading-4 text-[#5E7165]">
              {clearance.status === 'closed' ? 'Select a step to see what was needed and what you handed in.' : 'Select a step to see what is needed, download a sample and complete it.'}
            </p>
          </div>
          <ul className="flex flex-col gap-2.5">
            {clearance.steps.map((step) => (
              <StepRow key={step.id} clearance={clearance} step={step} />
            ))}
          </ul>

          {clearance.remark && (
            <Panel className="flex flex-col gap-1.5">
              <p className="text-[12px] font-semibold leading-[15px] text-[#8A9A90]">OFFICER REMARK</p>
              <p className="text-[15px] leading-[18px] text-[#13241A]">“{clearance.remark.quote}”</p>
              <p className="text-[13px] leading-4 text-[#5E7165]">{clearance.remark.by}</p>
            </Panel>
          )}
        </div>
      </TwoColumns>
    </StudentPage>
  );
}
