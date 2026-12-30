import React from 'react';
import Image from 'next/image';
import { ClearUsMark } from '@/components/auth/ClearUsMark';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';

const PANELS = {
  staff: {
    title: ['Review every clearance,', 'one approval at a time.'],
    features: ['Review submissions in one queue', 'Approve or return with a clear reason', 'Get notified when a student resubmits'],
    photo: 'staff',
  },
  signIn: {
    title: ['Clear every step,', 'one approval at a time.'],
    features: ['Track every approval in one place', 'Upload documents securely', 'Stay updated on your clearance.'],
    photo: 'student',
  },
  twoStep: {
    title: ['Clear every step,', 'one approval at a time.'],
    features: ['Track every approval in one place', 'Upload documents securely', 'Get notified when a staff responds'],
    photo: 'student',
  },
  reset: {
    title: ["Don't worry, you're", 'one step from getting back in.'],
    features: ['Reset your password securely.', 'Get back to your clearance progress.', 'Pick up right where you left off.'],
    photo: 'reset',
  },
  register: {
    title: ['Your journey to clearance,', 'starts right here.'],
    features: ['Set up your student account.', 'Keep your clearance details organized.', 'Take the first step towards getting cleared.'],
    photo: 'register',
  },
  select: {
    title: ['Your next chapter starts,', 'with the right campus.'],
    features: ['Find your university.', 'Access the right clearance process.', 'Keep your academic journey moving.'],
    photo: 'select',
  },
  signedOut: {
    title: ['Every step forward,', 'Your progress stays with you.'],
    text: "Your clearance journey is always here when you're ready to continue.",
    photo: 'signed-out',
  },
} satisfies Record<string, { title: [string, string]; features?: string[]; text?: string; photo: string }>;

export type BrandPanelKind = keyof typeof PANELS;

function Ring({ size, top, left, id }: { size: number; top: number; left: number; id: string }) {
  return (
    <svg aria-hidden="true" className="absolute" style={{ top, left }} width={size} height={size} viewBox="0 0 1 1" fill="none">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0.7355" y1="0.0759" x2="0.3454" y2="0.5376">
          <stop stopColor="#328252" stopOpacity="0.7" />
          <stop offset="1" stopColor="#328252" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <circle cx="0.5" cy="0.5" r={(size - 60) / 2 / size} stroke={`url(#${id})`} strokeWidth={60 / size} />
    </svg>
  );
}

/** The green half of the sign-in pages. */
export default function BrandPanel({ kind }: { kind: BrandPanelKind }) {
  const panel: { title: string[]; features?: string[]; text?: string; photo: string } = PANELS[kind];
  return (
    <div className="relative flex h-full flex-col overflow-hidden px-[10.06%] pb-[35px] pt-10 text-white">
      <div className="pointer-events-none absolute inset-0">
        <Ring id="ring-large" size={942} top={379} left={-333} />
        <Ring id="ring-middle" size={705} top={497.5} left={-214} />
        <Ring id="ring-small" size={469} top={615.5} left={-96} />
      </div>

      <ClearUsMark onDark />
      <p className={`relative mt-[35px] whitespace-nowrap font-jakarta text-[clamp(22px,2.43vw,35px)] font-bold leading-[1.2857]`}>
        {panel.title[0]}
        <br />
        <span className={kind === 'staff' ? undefined : 'text-[#BBF7D0]'}>{panel.title[1]}</span>
      </p>
      {panel.text && <p className="relative mt-5 text-[clamp(13px,1.111vw,16px)] xl:whitespace-nowrap leading-4 text-[#DCFCE7]">{panel.text}</p>}
      {panel.features && (
        <ul className="relative mt-[25px] flex flex-col gap-3.5">
          {panel.features.map((feature) => (
            <li key={feature} className="flex items-center gap-3 text-[14px] leading-[22px] text-[#DCFCE7]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
                <Icon name="check" size={13} />
              </span>
              {feature}
            </li>
          ))}
        </ul>
      )}

      <div className={`relative min-h-0 flex-1 ${panel.text ? 'mt-[60px]' : 'mt-[55px]'}`}>
        <div className={`relative max-h-full w-full overflow-hidden rounded-[15px] bg-[#E8E9EA] ${panel.text ? 'aspect-[516/783]' : 'aspect-[516/699]'}`}>
          <Image src={`/images/auth/${panel.photo}.webp`} alt="" fill sizes="45vw" className="object-cover object-top" priority />
        </div>
      </div>
    </div>
  );
}
