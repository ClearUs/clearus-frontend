'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ClearanceHeader, StepRow } from '@/components/dashboard/student/shared/ClearanceParts';
import { Icon, type IconName } from '@/components/dashboard/student/shared/StudentIcons';
import { useStudentPortal } from '@/components/dashboard/student/shared/StudentPortal';
import { ActionButton, cx, FOCUS, LinkButton, Panel, PanelTitle, StatusBadge, StudentPage, TwoColumns } from '@/components/dashboard/student/shared/StudentUI';
import type { ClearanceItem } from '@/data/studentClearances';
import type { OverviewBanner, OverviewContentData } from '@/data/studentOverview';

/** The soft green waves behind the greeting, exported from the design. */
function HeroGlow() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute -left-[130px] top-[5px]" width="922" height="228" viewBox="0 0 922 228" fill="none">
      <path d="M476.458 159.824C284.42 210.002 104.263 192.246 38.1894 177.096L0 228H828.345L922 216.183V140.735C853.502 126.191 668.495 109.647 476.458 159.824Z" fill="url(#student-hero-a)" />
      <path d="M474.776 137.773C290.721 83.0287 104.058 106.447 33.7341 124.999L11 0H914V137.773C844.282 160.583 658.832 192.517 474.776 137.773Z" fill="url(#student-hero-b)" />
      <defs>
        <linearGradient id="student-hero-a" x1="461" y1="57.5" x2="461" y2="207" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BBF7D0" />
          <stop offset="1" stopColor="#F0FDF4" />
        </linearGradient>
        <linearGradient id="student-hero-b" x1="462" y1="84" x2="491" y2="271" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F0FDF4" />
          <stop offset="1" stopColor="#BBF7D0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const RADIUS = 54.9;
const LENGTH = 2 * Math.PI * RADIUS;

function ProgressRing({ percent, soft }: { percent: number | null; soft: boolean }) {
  const reduce = useReducedMotion();
  const share = (percent ?? 0) / 100;
  return (
    <div className="relative h-[122px] w-[122px] shrink-0" role="img" aria-label={percent === null ? 'Progress not available' : `${percent}% cleared`}>
      <svg aria-hidden="true" width="122" height="122" viewBox="0 0 122 122" fill="none" className="-rotate-90">
        <circle cx="61" cy="61" r={RADIUS} stroke={soft ? '#BBF7D0' : '#FFFFFF'} strokeWidth="12.2" />
        {share > 0 && (
          <motion.circle
            cx="61"
            cy="61"
            r={RADIUS}
            stroke="#16A34A"
            strokeWidth="12.2"
            strokeLinecap={share < 1 ? 'round' : 'butt'}
            strokeDasharray={LENGTH}
            initial={reduce ? false : { strokeDashoffset: LENGTH }}
            animate={{ strokeDashoffset: LENGTH * (1 - share) }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-[5px]">
        <span className="font-jakarta text-[22px] font-bold leading-[22px] text-[#13241A]">{percent === null ? '--' : `${percent}%`}</span>
        {percent !== null && <span className="text-[14px] leading-[14px] text-[#5E7165]">cleared</span>}
      </span>
    </div>
  );
}

const BANNER = {
  red: 'border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]',
  orange: 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]',
  amber: 'border-[#F5D98C] bg-[#FFF8E6] text-[#9E5900]',
};

function Banner({ banner }: { banner: OverviewBanner }) {
  const { run } = useStudentPortal();
  const { tone, title, body, button } = banner;
  if (tone === 'returned') {
    return (
      <div role="alert" className="flex min-h-[74px] items-center gap-3 rounded-[14px] border border-[#B42318] bg-[#FEE4E2] px-[18px] py-3 text-[#B42318] max-sm:flex-wrap">
        <Icon name="alert" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 max-sm:basis-[calc(100%-40px)]">
          <p className="text-[14px] font-medium leading-[22px]">{title}</p>
          <p className="text-[13px] leading-5">{body}</p>
        </div>
        {button && (
          <ActionButton variant="outline" className="h-[38px] max-sm:ml-8" onClick={() => run(button.action)}>
            {button.label}
          </ActionButton>
        )}
      </div>
    );
  }
  return (
    <div role="alert" className={cx('flex items-center gap-3 rounded-xl border px-4 py-3.5 max-sm:flex-wrap', BANNER[tone])}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 max-sm:basis-full">
        <p className="text-[14px] font-semibold leading-[17px]">{title}</p>
        <p className="text-[13px] leading-4">{body}</p>
      </div>
      {button && <RetryButton onClick={() => run(button.action)}>{button.label}</RetryButton>}
    </div>
  );
}

function RetryButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cx('h-9 w-fit shrink-0 cursor-pointer rounded-[10px] border border-[#B42318] bg-white px-4 text-[13px] font-semibold leading-4 text-[#B42318] transition-colors hover:bg-[#FEF3F2]', FOCUS)}>
      {children}
    </button>
  );
}

function Hero({ content, name, soft }: { content: OverviewContentData; name: string; soft: boolean }) {
  const { run } = useStudentPortal();
  const { primary, secondary } = content;
  return (
    <section className="relative flex min-h-[230px] items-center justify-between gap-5 overflow-hidden rounded-[20px] border border-[#E2EBE5] bg-[#F0FDF4] pl-6 pr-[19px] max-sm:flex-col max-sm:items-start max-sm:p-5">
      <HeroGlow />
      <div className="relative flex w-full min-w-0 max-w-[530px] flex-col self-start sm:pt-6 sm:pb-6">
        <p className="text-[12px] font-medium uppercase leading-3 tracking-[0.72px] text-[#15803D]">{content.eyebrow}</p>
        <h1 className="mt-[21px] font-jakarta text-[30px] font-extrabold leading-[30px] text-[#13241A] max-sm:text-[26px]">{content.title.replace('{name}', name)}</h1>
        <p className="mt-2.5 max-w-[479px] text-[16px] leading-6 text-[#33463A]">{content.body}</p>
        <div className="mt-[15px] flex flex-wrap items-center gap-x-4 gap-y-3">
          <ActionButton onClick={() => run(primary.action)} disabled={primary.disabled} className={cx('max-sm:h-auto! max-sm:min-h-11 max-sm:shrink! max-sm:whitespace-normal! max-sm:py-2 max-sm:text-left', primary.disabled && 'disabled:text-[#5E7165]!')}>
            {primary.label}
            {primary.icon !== 'none' && <Icon name={primary.icon ?? 'arrow'} size={18} />}
          </ActionButton>
          <LinkButton className={content.banner?.tone === 'returned' ? '' : 'font-semibold leading-5'} onClick={() => run(secondary.action)}>
            {secondary.label}
          </LinkButton>
        </div>
      </div>
      <div className="relative sm:mt-[41px]">
        <ProgressRing percent={content.percent} soft={soft} />
      </div>
    </section>
  );
}

function ClearanceCard({ clearance }: { clearance: ClearanceItem }) {
  const { openCertificate, openClearance, state } = useStudentPortal();
  const active = ['action_required', 'ready', 'in_review', 'returned', 'paused'].includes(clearance.status);
  return (
    <li
      className={cx(
        'flex flex-col gap-3.5 rounded-2xl border bg-white p-5 max-sm:p-4',
        clearance.status === 'hold' ? 'border-[#FECDCA]' : active && clearance.status !== 'paused' && clearance.status !== 'in_review' ? 'border-[#16A34A]' : 'border-[#E2EBE5]'
      )}
    >
      <ClearanceHeader clearance={clearance}>
        {state === 'cleared' && clearance.certificate ? (
          <LinkButton className="text-[13px]! font-normal!" onClick={() => openCertificate(clearance.id)}>View certificate</LinkButton>
        ) : undefined}
      </ClearanceHeader>
      {clearance.hold && (
        <button type="button" onClick={() => openClearance(clearance.id)} className={cx('flex cursor-pointer flex-col gap-0.5 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3.5 text-left text-[#B42318]', FOCUS)}>
          <span className="text-[14px] font-semibold leading-[17px]">{clearance.hold.title}</span>
          <span className="text-[13px] leading-4">{clearance.hold.body}</span>
        </button>
      )}
      {active && clearance.steps.length > 0 && (
        <ul className="flex flex-col gap-2">
          {clearance.steps.map((step) => (
            <StepRow key={step.id} clearance={clearance} step={step} overview />
          ))}
        </ul>
      )}
    </li>
  );
}

function EmptyNote({ title, body, icon }: { title: string; body: string; icon?: IconName }) {
  return (
    <div className={cx('flex flex-col items-center gap-1.5 text-center', icon ? 'py-3.5' : 'p-3')}>
      {icon && (
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
          <Icon name={icon} />
        </span>
      )}
      <p className={cx('text-[14px] font-medium text-[#13241A]', icon ? 'leading-[22px]' : 'leading-[17px]')}>{title}</p>
      <p className={cx('text-[13px] text-[#5E7165]', icon ? 'max-w-[240px] leading-5' : 'leading-4')}>{body}</p>
    </div>
  );
}

function Rail({ content }: { content: OverviewContentData }) {
  const { goTo, openDocument, state } = useStudentPortal();
  return (
    <>
      <Panel className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <PanelTitle>Recent activity</PanelTitle>
          {content.activity.length > 0 && <LinkButton onClick={() => goTo('timeline')}>See timeline</LinkButton>}
        </div>
        {content.activity.length === 0 && <EmptyNote title="No activity yet" body="Approvals and uploads will show up here." icon="clock" />}
        {content.activity.map((item) => (
          <div key={item.title + item.meta} className="flex gap-3">
            <span aria-hidden="true" className={cx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', item.tone === 'red' ? 'bg-[#B42318]' : 'bg-[#16A34A]')} />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="break-words text-[14px] font-medium leading-[22px] text-[#13241A]">{item.title}</p>
              <p className="break-words text-[13px] leading-5 text-[#5E7165]">{item.meta}</p>
            </div>
          </div>
        ))}
      </Panel>
      <Panel className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <PanelTitle>Document vault</PanelTitle>
          {state !== 'not-started' && <LinkButton onClick={() => goTo('vault')}>Open vault</LinkButton>}
        </div>
        {content.files.length === 0 && <EmptyNote title="No documents yet" body="Files you upload will be stored here securely." icon={state === 'not-started' ? 'fileText' : undefined} />}
        {content.files.map((file) => (
          <button key={file.id ?? file.name} type="button" onClick={() => openDocument(file.id ?? file.name)} className={cx('group flex cursor-pointer items-center gap-3 rounded-lg text-left', FOCUS)}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F0FDF4] text-[#15803D]">
              <Icon name="file" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={cx('truncate text-[14px] font-medium leading-[22px] text-[#13241A] group-hover:text-[#15803D]', !file.badge && 'max-w-[154px]')}>{file.name}</span>
              <span className="text-[13px] leading-5 text-[#5E7165]">{file.meta}</span>
            </span>
            {file.badge && <StatusBadge tone={file.badge === 'Returned' ? 'danger' : 'outline'}>{file.badge}</StatusBadge>}
          </button>
        ))}
      </Panel>
    </>
  );
}

function PrepareRail({ items }: { items: NonNullable<OverviewContentData['prepare']> }) {
  return (
    <>
      <section id="documents-to-prepare" className="flex flex-col gap-3.5 rounded-2xl border border-[#E2EBE5] bg-white p-5">
        <h2 className="font-jakarta text-[16px] font-bold leading-5 text-[#13241A]">Documents to prepare</h2>
        {items.map((item) => (
          <div key={item.name} className="flex flex-col gap-0.5">
            <p className="text-[14px] font-medium leading-[17px] text-[#13241A]">{item.name}</p>
            <p className="text-[13px] leading-4 text-[#5E7165]">{item.clearance}</p>
          </div>
        ))}
      </section>
      <Panel tone="green" className="flex flex-col gap-1.5">
        <p className="text-[13px] leading-4 text-[#15803D]">Clearance opens</p>
        <p className="font-jakarta text-[22px] font-bold leading-7 text-[#14532D]">1 Nov 2026</p>
        <p className="text-[13px] leading-4 text-[#5E7165]">Closes 30 Nov 2026</p>
      </Panel>
    </>
  );
}

/* ─── Loading ─── */

const bar = 'block shrink-0 rounded-md bg-[#E4ECE7]';
const Bar = ({ w, h = 12, className }: { w: number; h?: number; className?: string }) => <span style={{ width: w, height: h }} className={cx(bar, 'max-w-full', className)} />;

function OverviewSkeleton() {
  const cards: { title: number; badge: number; sub: number; note: number; steps?: number[]; icon?: IconName }[] = [
    { title: 137, badge: 77, sub: 260, note: 73, icon: 'check' },
    { title: 178, badge: 77, sub: 250, note: 73, icon: 'check' },
    { title: 142, badge: 110, sub: 260, note: 74, steps: [185, 209] },
    { title: 200, badge: 63, sub: 260, note: 133, icon: 'lock' },
  ];
  return (
    <div role="status" className="flex animate-pulse flex-col gap-5 motion-reduce:animate-none xl:w-[748px]">
      <span className="sr-only">Loading your clearances</span>
      <div className="flex h-[230px] justify-between overflow-hidden rounded-[20px] border border-[#E0EBE5] bg-white pl-6 pr-[19px] pt-6">
        <div className="flex flex-col">
          <Bar w={170} />
          <Bar w={320} h={28} className="mt-[21px]" />
          <Bar w={260} className="mt-2.5" />
          <span className="mt-[15px] flex items-center gap-4">
            <Bar w={58} h={42} className="rounded-[10px]!" />
            <Bar w={131} />
          </span>
        </div>
        <span className="mt-[50px] flex h-[122px] w-[122px] flex-col items-center justify-center gap-[5px] rounded-full border-[12.2px] border-[#E4ECE7] max-sm:hidden">
          <Bar w={53} h={22} />
          <Bar w={49} />
        </span>
      </div>
      <div className="flex flex-col gap-3.5">
        <span className="flex flex-col gap-2.5">
          <Bar w={99} />
          <Bar w={260} />
        </span>
        {cards.map((card) => (
          <div key={card.title} className={cx('flex flex-col gap-3.5 rounded-2xl border bg-white p-5', card.steps ? 'border-[#D1DED6]' : 'border-[#E2EBE5]')}>
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4ECE7] text-[#C9D8CE]">
                {card.icon && <Icon name={card.icon} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-2.5">
                  <Bar w={card.title} />
                  <span style={{ width: card.badge }} className="flex h-5 items-center justify-center rounded-full bg-[#DCFCE7]">
                    <Bar w={card.badge - 20} />
                  </span>
                </span>
                <Bar w={card.sub} />
              </span>
              <Bar w={card.note} className="max-sm:hidden" />
            </div>
            {card.steps && (
              <div className="flex flex-col gap-2">
                {card.steps.map((width) => (
                  <div key={width} className="flex h-[62px] items-center gap-3 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] px-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#C9D8CE] bg-white text-[#C9D8CE]">
                      <Icon name="file" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <Bar w={width} />
                      <Bar w={216} />
                    </span>
                    <Bar w={107} h={34} className="rounded-xl! max-sm:hidden" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function RailSkeleton() {
  const pulse = 'flex animate-pulse flex-col gap-4 rounded-2xl border border-[#E2EBE5] bg-white p-5 motion-reduce:animate-none';
  return (
    <>
      <div aria-hidden="true" className={pulse}>
        <span className="flex justify-between"><Bar w={118} /><Bar w={82} /></span>
        {[[219, 177], [101, 229], [186, 135]].map(([title, note]) => (
          <span key={title} className="flex gap-3">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#E4ECE7]" />
            <span className="flex flex-col gap-0.5"><Bar w={title} /><Bar w={note} /></span>
          </span>
        ))}
      </div>
      <div aria-hidden="true" className={pulse}>
        <span className="flex justify-between"><Bar w={124} /><Bar w={73} /></span>
        {[77, 81, 121].map((note) => (
          <span key={note} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F0FDF4] text-[#15803D]"><Icon name="file" /></span>
            <span className="flex flex-1 flex-col"><Bar w={150} /><Bar w={note} /></span>
            {note === 121 && <span className="flex h-[22px] items-center rounded-full border border-[#C9D8CE] bg-white px-2.5"><Bar w={46} /></span>}
          </span>
        ))}
      </div>
    </>
  );
}

/* ─── Page ─── */

export default function OverviewContent() {
  const { user, state, overview, clearances, run } = useStudentPortal();

  if (!overview) {
    return (
      <StudentPage>
        <TwoColumns rail={<RailSkeleton />}>
          <OverviewSkeleton />
        </TwoColumns>
      </StudentPage>
    );
  }

  const failed = state === 'offline';
  const main = (
    <div className="flex flex-col gap-5">
      <Hero content={overview} name={user.name.split(' ')[0]} soft={state === 'not-started'} />
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-2.5">
          <h2 className="font-jakarta text-[18px] font-bold leading-[18px] text-[#13241A]">Clearances</h2>
          <p className="text-[14px] leading-[14px] text-[#5E7165] max-sm:leading-5">Each clearance has its own steps. Upload the required documents to complete it.</p>
        </div>
        {failed ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-[#E0EBE5] bg-white p-7">
            <h3 className="font-jakarta text-[18px] font-bold leading-[23px] text-[#0F1714]">We could not load your clearances</h3>
            <p className="text-[14px] leading-[17px] text-[#5C6B63]">Your uploads and approvals are safe. Check your connection, then try again.</p>
            <RetryButton onClick={() => run({ type: 'refresh' })}>Try again</RetryButton>
          </div>
        ) : (
          <ul className="flex flex-col gap-3.5">
            {clearances.map((clearance) => (
              <ClearanceCard key={clearance.id} clearance={clearance} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  return (
    <StudentPage className={overview.banner?.tone === 'returned' ? 'gap-2.5' : 'gap-4'}>
      {overview.banner && <Banner banner={overview.banner} />}
      <TwoColumns railWidth={overview.prepare ? 236 : 355} rail={failed ? null : overview.prepare ? <PrepareRail items={overview.prepare} /> : <Rail content={overview} />}>
        {main}
      </TwoColumns>
    </StudentPage>
  );
}
