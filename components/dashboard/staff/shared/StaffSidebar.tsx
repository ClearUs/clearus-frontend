'use client';

import React from 'react';
import {
  ActivityIcon,
  AuditIcon,
  BuilderIcon,
  CollapseIcon,
  DashboardIcon,
  HelpIcon,
  Lock16Icon,
  LogoIcon,
  LogoutIcon,
  ProcessesIcon,
  QueueIcon,
  SettingsIcon,
  StudentsIcon,
  UnitsIcon,
} from '@/components/dashboard/staff/shared/StaffIcons';
import { Avatar } from '@/components/dashboard/staff/shared/StaffUI';
import type { StaffProfile } from '@/types';

export type StaffSection =
  | 'dashboard'
  | 'queue'
  | 'processes'
  | 'students'
  | 'activity'
  | 'settings'
  | 'builder'
  | 'units'
  | 'audit';

interface StaffSidebarProps {
  profile: StaffProfile;
  /** Admins see every tool, with nothing locked. */
  admin?: boolean;
  activeSection: StaffSection;
  queueCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: (section: StaffSection) => void;
  onContactRegistry: () => void;
  onLogOut: () => void;
}

const NAV: { id: StaffSection; label: string; Icon: React.ComponentType<{ className?: string }>; gap: string }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon, gap: 'gap-3' },
  { id: 'queue', label: 'Clearance Queue', Icon: QueueIcon, gap: 'gap-2.5' },
  { id: 'processes', label: 'Clearance Processes', Icon: ProcessesIcon, gap: 'gap-2.5' },
  { id: 'students', label: 'Students', Icon: StudentsIcon, gap: 'gap-3' },
  { id: 'activity', label: 'My Activity', Icon: ActivityIcon, gap: 'gap-3' },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon, gap: 'gap-3' },
];

const ADMIN_NAV: typeof NAV = [
  { id: 'builder', label: 'Clearance Builder', Icon: BuilderIcon, gap: 'gap-3' },
  { id: 'units', label: 'Units & Officers', Icon: UnitsIcon, gap: 'gap-3' },
  { id: 'audit', label: 'Audit Log', Icon: AuditIcon, gap: 'gap-3' },
];

const byId = (id: StaffSection) => [...NAV, ...ADMIN_NAV].find((item) => item.id === id)!;
const FULL_NAV = (['dashboard', 'queue', 'builder', 'units', 'students', 'audit', 'settings'] as const).map(byId);

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]';

/** Soft green light behind the help card, drawn from the shapes in the design. */
export function HelpCardGlow() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 245 158" preserveAspectRatio="none">
      <defs>
        <linearGradient id="staff-help-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.46" stopColor="#DCFCE7" />
          <stop offset="1" stopColor="#C4F4D5" />
        </linearGradient>
        <linearGradient id="staff-help-a" x1="1" y1="-0.1" x2="0.29" y2="0.64">
          <stop stopColor="#B6EEC9" />
          <stop offset="1" stopColor="#B6EEC9" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="staff-help-b" x1="1" y1="-0.1" x2="0.29" y2="0.64">
          <stop stopColor="#76DD99" />
          <stop offset="1" stopColor="#76DD99" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="staff-help-c" x1="1" y1="-0.1" x2="0.29" y2="0.64">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#76DD99" stopOpacity="0.1" />
        </linearGradient>
        <filter id="staff-help-blur" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="22.5" />
        </filter>
        <filter id="staff-help-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect width="245" height="158" fill="url(#staff-help-base)" />
      <circle cx="226.5" cy="34.5" r="42.5" fill="url(#staff-help-a)" />
      <circle cx="1.5" cy="135.5" r="58.5" fill="url(#staff-help-b)" filter="url(#staff-help-soft)" />
      <circle cx="35" cy="-21" r="46" fill="#76DD99" filter="url(#staff-help-blur)" />
      <circle cx="134.5" cy="84.5" r="36.5" fill="#76DD99" filter="url(#staff-help-blur)" />
      <circle cx="222.5" cy="128.5" r="42.5" fill="url(#staff-help-c)" />
    </svg>
  );
}

export default function StaffSidebar({
  profile,
  admin = false,
  activeSection,
  queueCount,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onContactRegistry,
  onLogOut,
}: StaffSidebarProps) {
  const renderItem = ({ id, label, Icon, gap }: (typeof NAV)[number], locked: boolean) => {
    const active = activeSection === id;
    const count = id === 'queue' ? queueCount : 0;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onNavigate(id)}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? label : undefined}
        className={`relative flex w-full cursor-pointer items-center rounded-xl text-left text-[14px] font-medium leading-[14px] transition-colors duration-150 ${FOCUS} ${
          active
            ? `border-x-[0.5px] border-b-[1.5px] border-[#E2EBE5] bg-white text-[#15803D] ${count ? 'h-[53.5px]' : 'h-[45.5px]'}`
            : 'h-11 text-[#33463A] hover:bg-[#EDF5EF]'
        } ${collapsed ? 'justify-center' : `px-3.5 ${gap}`}`}
      >
        <span className={`flex min-w-4 shrink-0 ${active ? '' : locked ? 'opacity-35' : 'opacity-50'}`}>
          <Icon />
        </span>
        {!collapsed && (
          <>
            <span className={`flex-1 whitespace-nowrap ${active ? '' : locked ? 'opacity-50' : 'opacity-70'}`}>{label}</span>
            {count > 0 && (
              <span className="-mr-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#16A34A] px-1 text-[12px] font-semibold leading-3 text-white">
                {count}
              </span>
            )}
            {locked && <Lock16Icon className={active ? '' : 'opacity-50'} />}
          </>
        )}
        {locked && <span className="sr-only">(admins only)</span>}
      </button>
    );
  };

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r-[1.2px] border-[#E2EBE5] bg-[#F7FBF8] transition-[width] duration-200 motion-reduce:transition-none ${collapsed ? 'w-18' : 'w-[277px]'}`}
    >
      <div className={`flex h-[75px] shrink-0 items-center border-b-[1.2px] border-[#E2EBE5] ${collapsed ? 'justify-center' : 'justify-between pl-4 pr-[15px]'}`}>
        {!collapsed && (
          <div className="flex items-center gap-2">
            <LogoIcon />
            <div className="flex flex-col gap-[5px]">
              <span className="font-jakarta text-[16px] font-bold leading-4 text-[#13241A]">
                Clear<span className="text-[#16A34A]">Us</span>
              </span>
              <span className="text-[8px] font-medium leading-2 tracking-[-0.16px] text-[#8A9A90]">Academic Network</span>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className={`cursor-pointer rounded-md ${FOCUS}`}
        >
          <CollapseIcon className={`transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-width:thin]">
        <div className={`shrink-0 border-b-[1.2px] border-[#E2EBE5] py-5 ${collapsed ? 'flex justify-center' : 'pl-4 pr-[15px]'}`}>
          {collapsed ? (
            <Avatar name={profile.name} src={profile.avatar} size={40} />
          ) : (
            <div className="flex flex-col gap-3 rounded-2xl border border-[#E2EBE5] bg-white p-4">
              <div className="flex items-center gap-3">
                <Avatar name={profile.name} src={profile.avatar} size={44} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[15px] font-semibold leading-[18px] text-[#13241A]">{profile.name}</span>
                  <span className="truncate text-[13px] leading-4 text-[#5E7165]">{profile.title}</span>
                </div>
              </div>
              <span className="truncate text-[12px] leading-[15px] text-[#8A9A90]">{admin ? (profile.live ? profile.email : `Staff ID: ${profile.staffId}`) : profile.unit}</span>
              <span className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase leading-[13px] tracking-[0.44px] ${admin ? 'bg-[#15803D] text-white' : 'bg-[#DCFCE7] text-[#15803D]'}`}>
                {admin ? 'Admin · All units' : profile.unitShort ? `Officer · ${profile.unitShort}${profile.unitShort.length > 14 ? '' : ' only'}` : 'Officer'}
              </span>
            </div>
          )}
        </div>

        <nav aria-label="Staff" className={`flex shrink-0 flex-col gap-1 py-5 ${collapsed ? 'px-3' : 'pl-4 pr-[15px]'}`}>
          {(admin ? FULL_NAV : NAV).map((item) => renderItem(item, false))}
          {!admin && !collapsed && (
            <span className="px-3.5 pb-1 pt-4 text-[11px] font-semibold leading-[13px] tracking-[0.88px] text-[#8A9A90]">ADMIN ONLY</span>
          )}
          {!admin && ADMIN_NAV.map((item) => renderItem(item, true))}
        </nav>

        <div className={`mt-auto flex shrink-0 flex-col gap-7 pb-10 ${collapsed ? 'items-center px-3' : 'pl-4 pr-[15px]'}`}>
          {collapsed ? (
            <button type="button" aria-label="Contact Registry" title="Contact Registry" onClick={onContactRegistry} className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] ${FOCUS}`}>
              <HelpIcon />
            </button>
          ) : (
            <div className="relative h-[158px] shrink-0 overflow-hidden rounded-2xl border border-[#BBF7D0] p-4">
              <HelpCardGlow />
              <div className="relative">
                <div className="flex items-center gap-2">
                  <HelpIcon />
                  <span className="font-jakarta text-[16px] font-bold leading-6 text-[#13241A]">Need help?</span>
                </div>
                <p className="mt-2.5 text-[13px] leading-5 text-[#13241A]">Question about a submission? Contact the Registry.</p>
                <button
                  type="button"
                  onClick={onContactRegistry}
                  className={`mt-2.5 h-10 w-full cursor-pointer rounded-xl bg-[#13241A] text-[14px] font-semibold leading-5 text-white transition-colors hover:bg-[#0B1610] ${FOCUS}`}
                >
                  Contact Registry
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onLogOut}
            title={collapsed ? 'Log out' : undefined}
            aria-label="Log out"
            className={`flex h-9 w-fit cursor-pointer items-center gap-3 rounded-xl text-[14px] font-medium leading-[14px] text-[#33463A] transition-colors hover:text-[#13241A] ${collapsed ? 'px-2' : 'pl-3.5 pr-3'} ${FOCUS}`}
          >
            <LogoutIcon />
            {!collapsed && 'Log out'}
          </button>
        </div>
      </div>
    </aside>
  );
}
