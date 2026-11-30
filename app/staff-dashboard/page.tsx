'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import RegistrySidebar from '@/views/Landing/registry-steps/RegistrySidebar';
import Step1BuilderView from '@/views/Landing/registry-steps/Step1BuilderView';
import Step2OfficersView from '@/views/Landing/registry-steps/Step2OfficersView';
import Step3ReviewView from '@/views/Landing/registry-steps/Step3ReviewView';
import Step4DashboardView from '@/views/Landing/registry-steps/Step4DashboardView';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

type NavTab = 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings';

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="5" stroke="#9CA3AF" strokeWidth="1.5" />
      <path d="M11 11L14 14" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 2.5C7.23858 2.5 5 4.73858 5 7.5V10.5L3.5 13.5H16.5L15 10.5V7.5C15 4.73858 12.7614 2.5 10 2.5Z"
        stroke="#5F6D64"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M8 14.5C8 15.6046 8.89543 16.5 10 16.5C11.1046 16.5 12 15.6046 12 14.5"
        stroke="#5F6D64"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function ClearUsLogo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="url(#staff_header_clearus_linear)" />
      <path
        d="M29.15 18.1514V23.6514M14.4834 20.4431V23.6514C14.4834 25.2098 16.9584 26.4014 19.9834 26.4014C23.0084 26.4014 25.4834 25.2098 25.4834 23.6514V20.4431M11.3667 17.3264L19.25 13.7514C19.4813 13.6505 19.731 13.5984 19.9834 13.5984C20.2358 13.5984 20.4854 13.6505 20.7167 13.7514L28.6 17.3264C28.755 17.4015 28.8857 17.5187 28.9772 17.6646C29.0686 17.8105 29.1171 17.9792 29.1171 18.1514C29.1171 18.3236 29.0686 18.4924 28.9772 18.6383C28.8857 18.7842 28.755 18.9014 28.6 18.9764L20.7167 22.5514C20.4854 22.6524 20.2358 22.7045 19.9834 22.7045C19.731 22.7045 19.4813 22.6524 19.25 22.5514L11.3667 18.9764C11.2117 18.9014 11.081 18.7842 10.9896 18.6383C10.8496 18.4924 10.8496 18.3236 10.8496 18.1514C10.8496 17.9792 10.8981 17.8105 10.9896 17.6646C11.081 17.5187 11.2117 17.4015 11.3667 17.3264Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#DCFCE7"
      />
      <defs>
        <linearGradient id="staff_header_clearus_linear" x1="0" y1="0" x2="28.2885" y2="28.2885" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A34A" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ─── Polished Additional View: Students Registry (Full Scale) ─── */
function StudentsRegistryView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const [filter, setFilter] = useState<'All' | 'In Progress' | 'Cleared' | 'Action Needed'>('All');
  const [search, setSearch] = useState('');
  const matricPrefix = TEMPORARY_PRESENTATION_DEMO_MODE ? 'DEMO' : 'FUTO';

  const students = [
    {
      name: 'Chinedu Okafor Johnpaul',
      matric: `${matricPrefix}/2020/123456`,
      dept: 'Computer Science',
      progress: '3 of 4 units',
      percent: 75,
      currentUnit: 'Bursary & Student Accounts',
      status: 'In Progress',
      updated: '14 mins ago',
    },
    {
      name: 'Amina Bello Farouk',
      matric: `${matricPrefix}/2020/109822`,
      dept: 'Electrical Engineering',
      progress: '4 of 4 units',
      percent: 100,
      currentUnit: 'Final Registry Sign-off',
      status: 'Cleared',
      updated: '1 hour ago',
    },
    {
      name: 'Emeka Divine Okonkwo',
      matric: `${matricPrefix}/2020/118471`,
      dept: 'Mechanical Engineering',
      progress: '2 of 4 units',
      percent: 50,
      currentUnit: 'University Library',
      status: 'Action Needed',
      updated: '3 hours ago',
    },
    {
      name: 'Fatima Zahra Mohammed',
      matric: `${matricPrefix}/2020/122049`,
      dept: 'Information Technology',
      progress: '1 of 4 units',
      percent: 25,
      currentUnit: 'Department Clearance',
      status: 'In Progress',
      updated: 'Yesterday',
    },
    {
      name: 'Kelechi Samuel Nnadi',
      matric: `${matricPrefix}/2020/104882`,
      dept: 'Civil Engineering',
      progress: '4 of 4 units',
      percent: 100,
      currentUnit: 'Final Registry Sign-off',
      status: 'Cleared',
      updated: 'Yesterday',
    },
  ];

  const filtered = students.filter((s) => {
    if (filter === 'In Progress' && s.status !== 'In Progress') return false;
    if (filter === 'Cleared' && s.status !== 'Cleared') return false;
    if (filter === 'Action Needed' && s.status !== 'Action Needed') return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.matric.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              REGISTRY DIRECTORY · 2025/2026
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[11px] font-bold">
              1,284 Enrolled Students
            </span>
          </div>
          <h2 className="text-[26px] sm:text-[28px] font-extrabold text-[#13241A] font-jakarta leading-tight mt-1">
            Student Clearance Records
          </h2>
          <p className="text-[14px] text-[#5E7165] mt-1.5 leading-relaxed max-w-2xl">
            Real-time track of all graduating students progressing through institutional clearance units.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Exported CSV of student records')}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#E2EBE5] text-[13px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Initiating bulk reminder email')}
            className="px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-[13px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            Send Reminders
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#E2EBE5] shadow-2xs">
        <div className="flex items-center gap-2">
          {(['All', 'In Progress', 'Cleared', 'Action Needed'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-bold transition-all cursor-pointer ${
                filter === t ? 'bg-[#15803D] text-white shadow-2xs' : 'text-[#5E7165] hover:bg-[#F0F5F2]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or matric number..."
            className="w-full h-9 px-3 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5] text-[13px] text-[#13241A] placeholder-[#8A9A90] focus:outline-none focus:border-[#16A34A]"
          />
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-2xs overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-2 px-5 py-3.5 bg-[#F7FAF8] border-b border-[#E2EBE5] text-[11px] font-bold text-[#5E7165] uppercase tracking-wider">
          <div className="col-span-4">Student & Matric</div>
          <div className="col-span-3">Department</div>
          <div className="col-span-2">Progress</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        <div className="divide-y divide-[#E2EBE5]">
          {filtered.map((s) => (
            <div key={s.matric} className="grid grid-cols-12 gap-2 px-5 py-4 items-center hover:bg-[#F9FCFA] transition-colors">
              <div className="col-span-4 flex flex-col min-w-0">
                <span className="text-[13.5px] font-bold text-[#13241A] font-jakarta truncate">{s.name}</span>
                <span className="text-[11px] font-mono text-[#8A9A90]">{s.matric}</span>
              </div>
              <div className="col-span-3 text-[13px] text-[#5E7165] truncate">{s.dept}</div>
              <div className="col-span-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#13241A]">{s.progress}</span>
                  <span className="text-[#15803D] font-bold">{s.percent}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#E2EBE5] rounded-full overflow-hidden">
                  <div className="h-full bg-[#16A34A] rounded-full" style={{ width: `${s.percent}%` }} />
                </div>
              </div>
              <div className="col-span-2">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                    s.status === 'Cleared'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : s.status === 'Action Needed'
                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                      : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {s.status}
                </span>
              </div>
              <div className="col-span-1 text-right">
                <button
                  type="button"
                  onClick={() => onShowToast(`Opened details for ${s.name}`)}
                  className="px-3 py-1.5 rounded-lg text-[12px] font-bold text-[#15803D] hover:bg-[#EAF7EE] transition-colors cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Polished Additional View: Audit Trail (Full Scale) ─── */
function AuditLogView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const matricPrefix = TEMPORARY_PRESENTATION_DEMO_MODE ? 'DEMO' : 'FUTO';
  const events = [
    {
      id: 'AUD-9042',
      time: '14:28:10 Today',
      officer: 'Mrs. Ngozi Eze',
      role: 'Senior Bursar',
      action: 'Approved Document',
      step: 'Faculty dues receipt',
      student: `Chinedu Okafor Johnpaul (${matricPrefix}/2020/123456)`,
      hash: 'sha256:8f2a...c014',
    },
    {
      id: 'AUD-9041',
      time: '12:05:44 Today',
      officer: 'Mr. Jude Alvan',
      role: 'University Librarian',
      action: 'Signed Off',
      step: 'Library Clearance Book Return',
      student: `Amina Bello Farouk (${matricPrefix}/2020/109822)`,
      hash: 'sha256:3e17...49b2',
    },
    {
      id: 'AUD-9040',
      time: '10:42:19 Today',
      officer: 'Dr. (Mrs.) Blessing Okoro',
      role: 'Head of Department',
      action: 'Returned with Note',
      step: 'Project Hardcover Sign-off',
      student: `Emeka Divine Okonkwo (${matricPrefix}/2020/118471)`,
      hash: 'sha256:91da...ef03',
    },
    {
      id: 'AUD-9039',
      time: '09:15:00 Today',
      officer: 'Prof. Ibrahim Musa',
      role: 'Registry Admin',
      action: 'Published Workflow',
      step: 'Final Graduation Clearance 2025/2026',
      student: 'All Enrolled Departments',
      hash: 'sha256:4a02...bb71',
    },
    {
      id: 'AUD-9038',
      time: 'Yesterday 16:50',
      officer: 'Mrs. Ngozi Eze',
      role: 'Senior Bursar',
      action: 'Approved Document',
      step: 'Convocation fee receipt',
      student: `Kelechi Samuel Nnadi (${matricPrefix}/2020/104882)`,
      hash: 'sha256:7b55...11a9',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              IMMUTABLE AUDIT TRAIL
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[11px] font-bold">
              428 Cryptographically Verified Events
            </span>
          </div>
          <h2 className="text-[26px] sm:text-[28px] font-extrabold text-[#13241A] font-jakarta leading-tight mt-1">
            Audit & Decision Ledger
          </h2>
          <p className="text-[14px] text-[#5E7165] mt-1.5 leading-relaxed max-w-2xl">
            Every review, document upload, approval, and rejection is signed and permanently preserved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onShowToast('Audit log signature integrity verified 100%')}
          className="px-4 py-2.5 rounded-xl bg-white border border-[#E2EBE5] text-[13px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs flex items-center gap-2"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
          Verify Ledger Integrity
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E2EBE5] shadow-2xs overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-2 px-5 py-3.5 bg-[#F7FAF8] border-b border-[#E2EBE5] text-[11px] font-bold text-[#5E7165] uppercase tracking-wider">
          <div className="col-span-2">Event & Time</div>
          <div className="col-span-3">Reviewing Officer</div>
          <div className="col-span-4">Decision & Student</div>
          <div className="col-span-2">Cryptographic Hash</div>
          <div className="col-span-1 text-right">Status</div>
        </div>

        <div className="divide-y divide-[#E2EBE5]">
          {events.map((e) => (
            <div key={e.id} className="grid grid-cols-12 gap-2 px-5 py-4 items-center hover:bg-[#F9FCFA] transition-colors">
              <div className="col-span-2 flex flex-col min-w-0">
                <span className="text-[12px] font-bold font-mono text-[#13241A]">{e.id}</span>
                <span className="text-[11px] text-[#8A9A90]">{e.time}</span>
              </div>
              <div className="col-span-3 flex flex-col min-w-0">
                <span className="text-[13px] font-bold text-[#13241A] truncate">{e.officer}</span>
                <span className="text-[11.5px] text-[#5E7165]">{e.role}</span>
              </div>
              <div className="col-span-4 flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12.5px] font-bold text-[#15803D]">{e.action}:</span>
                  <span className="text-[12.5px] text-[#13241A] truncate">{e.step}</span>
                </div>
                <span className="text-[11px] text-[#8A9A90] truncate">{e.student}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[11px] font-mono text-[#5E7165] bg-[#F7FAF8] px-2 py-1 rounded-lg border border-[#E2EBE5]">
                  {e.hash}
                </span>
              </div>
              <div className="col-span-1 text-right">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold uppercase">
                  Verified
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Polished Additional View: Settings (Full Scale) ─── */
function SettingsView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              REGISTRY CONFIGURATION
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[11px] font-bold">
              {TEMPORARY_PRESENTATION_DEMO_MODE ? 'Demo University Clearance Engine' : 'FUTO Clearance Engine'}
            </span>
          </div>
          <h2 className="text-[26px] sm:text-[28px] font-extrabold text-[#13241A] font-jakarta leading-tight mt-1">
            Institutional Settings & Clearance Windows
          </h2>
          <p className="text-[14px] text-[#5E7165] mt-1.5 leading-relaxed max-w-2xl">
            Configure institutional parameters, clearance session dates, document vault retention, and notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onShowToast('All configuration settings saved')}
          className="px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-[13px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
        >
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2EBE5] p-6 flex flex-col gap-4 shadow-2xs">
          <h3 className="text-[15px] font-bold text-[#13241A] font-jakarta">Academic Clearance Window</h3>
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-[#5E7165]">Active Academic Session</label>
            <input
              type="text"
              defaultValue="2025/2026 Academic Session"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5] text-[13.5px] font-medium text-[#13241A]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#5E7165]">Start Date</label>
              <input
                type="text"
                defaultValue="Nov 01, 2026"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5] text-[13.5px] font-medium text-[#13241A]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#5E7165]">Final Deadline</label>
              <input
                type="text"
                defaultValue="Dec 20, 2026"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5] text-[13.5px] font-medium text-[#13241A]"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2EBE5] p-6 flex flex-col gap-4 shadow-2xs">
          <h3 className="text-[15px] font-bold text-[#13241A] font-jakarta">Security & Document Vault</h3>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5]">
            <div className="flex flex-col">
              <span className="text-[13.5px] font-bold text-[#13241A]">Automated Student Reminders</span>
              <span className="text-[11.5px] text-[#5E7165]">Send notification if submission is pending 3+ days</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold">Enabled</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F7FAF8] border border-[#E2EBE5]">
            <div className="flex flex-col">
              <span className="text-[13.5px] font-bold text-[#13241A]">Permanent Vault Archival</span>
              <span className="text-[11.5px] text-[#5E7165]">Preserve signed PDF receipts in tamper-evident storage</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Staff Demo Dashboard Coordinator Page ─── */
export default function StaffDemoDashboardPage() {
  const [activeNav, setActiveNav] = useState<NavTab>('dashboard');
  const [isOfficerMode, setIsOfficerMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleNavClick = (nav: NavTab) => {
    setActiveNav(nav);
    // If user clicks queue while in admin mode, auto-switch to officer perspective
    if (nav === 'queue') {
      setIsOfficerMode(true);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F7FBF8] flex flex-row overflow-hidden font-sans select-none antialiased">
      {/* 1. Left Sidebar: Interactive Full-Scale RegistrySidebar matching student sidebar width & spacing */}
      <RegistrySidebar
        activeNav={activeNav}
        onNavClick={handleNavClick}
        isOfficerMode={isOfficerMode}
        onShowToast={showToast}
        isFullPage={true}
      />

      {/* 2. Main Workspace Center Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-white">
        {/* Top Header Bar matching student dashboard HeaderBar (h-16 px-6, clean & uncrowded) */}
        <header className="h-16 bg-white border-b border-[#E2EBE5] flex items-center justify-between px-6 shrink-0 gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder={
                activeNav === 'builder'
                  ? 'Search clearances, steps or instructions...'
                  : activeNav === 'units'
                  ? 'Search units or officers...'
                  : activeNav === 'queue'
                  ? 'Search queue submissions by student or matric...'
                  : 'Search clearances, units or students...'
              }
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] text-[13.5px] text-[#13241A] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#15803D]/30 focus:border-[#15803D]/50 transition-colors"
            />
          </div>

          {/* Center: Demo Persona Switcher (Clean, prominent, non-redundant) */}
          <div className="flex items-center gap-2.5 bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-1.5 rounded-xl shadow-2xs">
            <span className="text-[11px] font-bold text-[#15803D] uppercase tracking-wider font-inter">
              Demo Persona:
            </span>
            <div className="inline-flex rounded-lg bg-white border border-[#BBF7D0] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setIsOfficerMode(false);
                  if (activeNav === 'queue') setActiveNav('dashboard');
                  showToast('Switched to Registry Admin (Prof. Ibrahim Musa)');
                }}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                  !isOfficerMode
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'text-[#5E7165] hover:text-[#13241A]'
                }`}
              >
                Prof. Musa (Admin)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOfficerMode(true);
                  setActiveNav('queue');
                  showToast('Switched to Reviewing Officer (Mrs. Ngozi Eze - Bursar)');
                }}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                  isOfficerMode
                    ? 'bg-[#15803D] text-white shadow-xs'
                    : 'text-[#5E7165] hover:text-[#13241A]'
                }`}
              >
                Mrs. Eze (Officer)
              </button>
            </div>
          </div>

          {/* Right: Notifications & School Domain Pill matching Student HeaderBar */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => showToast('3 pending submissions awaiting review')}
              className="w-10 h-10 rounded-xl border border-[#E2EBE5] bg-white flex items-center justify-center hover:bg-[#F9FAFB] transition-colors relative cursor-pointer shadow-2xs"
              title="Notifications"
            >
              <BellIcon />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#16A34A]" />
            </button>

            {/* School Pill with ClearUs Logo matching HeaderBar */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-[#E2EBE5]">
              <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 bg-white flex items-center justify-center shadow-2xs border border-[#E2EBE5]">
                <ClearUsLogo size={24} />
              </div>
              <div className="hidden lg:flex flex-col text-left leading-tight">
                <span className="text-[12.5px] font-semibold text-[#13241A] font-jakarta truncate max-w-52">
                  {TEMPORARY_PRESENTATION_DEMO_MODE ? 'Demo University' : 'Federal University of Tech, Owerri'}
                </span>
                <span className="text-[10.5px] text-[#15803D] font-mono mt-0.5">
                  {TEMPORARY_PRESENTATION_DEMO_MODE ? 'youruniversity.clearus.tech' : 'futo.clearus.tech'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* 3. Spacious Content Workspace with Full-Scale Spacing */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto bg-[#F7FAF8]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeNav}-${isOfficerMode}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="flex-1 flex flex-col min-w-0 h-full"
            >
              {activeNav === 'dashboard' && <Step4DashboardView onShowToast={showToast} isFullPage={true} />}
              {activeNav === 'queue' && <Step3ReviewView onShowToast={showToast} isFullPage={true} />}
              {activeNav === 'builder' && <Step1BuilderView onShowToast={showToast} isFullPage={true} />}
              {activeNav === 'units' && <Step2OfficersView onShowToast={showToast} isFullPage={true} />}
              {activeNav === 'students' && <StudentsRegistryView onShowToast={showToast} />}
              {activeNav === 'audit' && <AuditLogView onShowToast={showToast} />}
              {activeNav === 'settings' && <SettingsView onShowToast={showToast} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 bg-[#13241A]/95 text-white text-[12px] font-medium py-2.5 px-4 rounded-xl shadow-2xl flex items-center gap-2.5 backdrop-blur-md border border-white/10"
          >
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
