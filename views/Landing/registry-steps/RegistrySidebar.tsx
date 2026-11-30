'use client';

import React from 'react';

interface RegistrySidebarProps {
  activeNav: 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings';
  onNavClick?: (nav: 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings') => void;
  isOfficerMode?: boolean; // Step 3 uses Mrs. Ngozi Eze
  onShowToast?: (msg: string) => void;
}

function ClearUsLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="url(#sidebar_clearus_linear)" />
      <path
        d="M29.15 18.1514V23.6514M14.4834 20.4431V23.6514C14.4834 25.2098 16.9584 26.4014 19.9834 26.4014C23.0084 26.4014 25.4834 25.2098 25.4834 23.6514V20.4431M11.3667 17.3264L19.25 13.7514C19.4813 13.6505 19.731 13.5984 19.9834 13.5984C20.2358 13.5984 20.4854 13.6505 20.7167 13.7514L28.6 17.3264C28.755 17.4015 28.8857 17.5187 28.9772 17.6646C29.0686 17.8105 29.1171 17.9792 29.1171 18.1514C29.1171 18.3236 29.0686 18.4924 28.9772 18.6383C28.8857 18.7842 28.755 18.9014 28.6 18.9764L20.7167 22.5514C20.4854 22.6524 20.2358 22.7045 19.9834 22.7045C19.731 22.7045 19.4813 22.6524 19.25 22.5514L11.3667 18.9764C11.2117 18.9014 11.081 18.7842 10.9896 18.6383C10.8981 18.4924 10.8496 18.3236 10.8496 18.1514C10.8496 17.9792 10.8981 17.8105 10.9896 17.6646C11.081 17.5187 11.2117 17.4015 11.3667 17.3264Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#DCFCE7"
      />
      <defs>
        <linearGradient id="sidebar_clearus_linear" x1="0" y1="0" x2="28.2885" y2="28.2885" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A34A" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function RegistrySidebar({
  activeNav,
  onNavClick,
  isOfficerMode = false,
  onShowToast,
}: RegistrySidebarProps) {
  const staff = isOfficerMode
    ? {
        name: 'Mrs. Ngozi Eze',
        role: 'Senior Bursar',
        staffId: 'DEMO/STAFF/441',
        pill: 'OFFICER · BURSARY ONLY',
        queueCount: 14,
      }
    : {
        name: 'Prof. Ibrahim Musa',
        role: 'Registry Admin',
        staffId: 'DEMO/STAFF/992',
        pill: 'ADMIN · ALL UNITS',
        queueCount: 61,
      };

  const navItems = [
    {
      id: 'dashboard' as const,
      label: 'Dashboard',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'queue' as const,
      label: 'Clearance Queue',
      badge: staff.queueCount,
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      ),
    },
    {
      id: 'builder' as const,
      label: 'Clearance Builder',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      ),
    },
    {
      id: 'units' as const,
      label: 'Units & Officers',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 00-3-3.87" />
          <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
      ),
    },
    {
      id: 'students' as const,
      label: 'Students',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      ),
    },
    {
      id: 'audit' as const,
      label: 'Audit Log',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      id: 'settings' as const,
      label: 'Settings',
      icon: (
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="w-31 sm:w-34 shrink-0 bg-[#F7FAF8] border-r border-[#E2EBE5] flex flex-col justify-between p-2 sm:p-2.5 select-none text-[#13241A]">
      {/* Top: Logo & Staff Profile */}
      <div className="flex flex-col gap-2">
        {/* ClearUs Logo */}
        <div className="flex items-center gap-1.5 px-1 py-0.5">
          <ClearUsLogo size={20} />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold tracking-tight text-[#13241A] font-jakarta leading-none truncate">
              Clear<span className="text-[#15803D]">Us</span>
            </span>
            <span className="text-[6.5px] text-[#8A9A90] font-sans leading-none">Registry Desk</span>
          </div>
        </div>

        {/* Staff Profile Box */}
        <div className="rounded-lg bg-white border border-[#E2EBE5] p-1.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-5 h-5 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center text-[8px] font-bold shrink-0">
              {staff.name.charAt(0)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[8px] font-bold text-[#13241A] font-jakarta truncate leading-tight">
                {staff.name}
              </span>
              <span className="text-[6.5px] text-[#5E7165] truncate leading-none">
                {staff.role}
              </span>
            </div>
          </div>
          <div className="text-[6px] text-[#8A9A90] font-mono leading-none truncate">
            {staff.staffId}
          </div>
          <div className="w-fit px-1 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[6px] font-semibold tracking-wider uppercase leading-none">
            {staff.pill}
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-0.5 mt-0.5">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (onNavClick) onNavClick(item.id);
                  if (onShowToast) onShowToast(`Navigated to ${item.label}`);
                }}
                className={`w-full flex items-center justify-between px-1.5 py-1 rounded-md text-[8px] font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#EAF7EE] text-[#15803D] font-semibold'
                    : 'text-[#4A5D50] hover:bg-white hover:text-[#13241A]'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={isActive ? 'text-[#16A34A]' : 'text-[#8A9A90]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`px-1 py-0.2 rounded-full text-[6.5px] font-bold shrink-0 ${
                      isActive
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-[#DCFCE7] text-[#15803D]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Help & Logout */}
      <div className="flex flex-col gap-1 pt-1.5 border-t border-[#E2EBE5]">
        <div className="rounded-md bg-white border border-[#E2EBE5] p-1.5 flex flex-col gap-0.5 text-center shadow-2xs">
          <p className="text-[7.5px] font-bold text-[#13241A] leading-tight">Need help?</p>
          <p className="text-[6px] text-[#5E7165] leading-tight">Contact the Registry</p>
        </div>
        <button
          type="button"
          onClick={() => onShowToast && onShowToast('Admin session active')}
          className="flex items-center justify-center gap-1 py-0.5 text-[7px] text-[#8A9A90] hover:text-[#13241A] transition-colors cursor-pointer"
        >
          <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
