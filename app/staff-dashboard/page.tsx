'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RegistrySidebar from '@/views/Landing/registry-steps/RegistrySidebar';
import RegistryTopBar from '@/views/Landing/registry-steps/RegistryTopBar';
import Step1BuilderView from '@/views/Landing/registry-steps/Step1BuilderView';
import Step2OfficersView from '@/views/Landing/registry-steps/Step2OfficersView';
import Step3ReviewView from '@/views/Landing/registry-steps/Step3ReviewView';
import Step4DashboardView from '@/views/Landing/registry-steps/Step4DashboardView';

type NavTab = 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings';

/* ─── Polished Additional View: Students Registry ─── */
function StudentsRegistryView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const [filter, setFilter] = useState<'All' | 'In Progress' | 'Cleared' | 'Action Needed'>('All');
  const [search, setSearch] = useState('');

  const students = [
    {
      name: 'Chinedu Okafor Johnpaul',
      matric: 'FUTO/2020/123456',
      dept: 'Computer Science',
      progress: '3 of 4 units',
      percent: 75,
      currentUnit: 'Bursary & Student Accounts',
      status: 'In Progress',
      updated: '14 mins ago',
    },
    {
      name: 'Amina Bello Farouk',
      matric: 'FUTO/2020/109822',
      dept: 'Electrical Engineering',
      progress: '4 of 4 units',
      percent: 100,
      currentUnit: 'Final Registry Sign-off',
      status: 'Cleared',
      updated: '1 hour ago',
    },
    {
      name: 'Emeka Divine Okonkwo',
      matric: 'FUTO/2020/118471',
      dept: 'Mechanical Engineering',
      progress: '2 of 4 units',
      percent: 50,
      currentUnit: 'University Library',
      status: 'Action Needed',
      updated: '3 hours ago',
    },
    {
      name: 'Fatima Zahra Mohammed',
      matric: 'FUTO/2020/122049',
      dept: 'Information Technology',
      progress: '1 of 4 units',
      percent: 25,
      currentUnit: 'Department Clearance',
      status: 'In Progress',
      updated: 'Yesterday',
    },
    {
      name: 'Kelechi Samuel Nnadi',
      matric: 'FUTO/2020/104882',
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
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-4 gap-3.5 min-w-[830px]">
      <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              REGISTRY DIRECTORY · 2025/2026
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[9.5px] font-bold">
              1,284 Enrolled Students
            </span>
          </div>
          <h2 className="text-[16px] font-bold text-[#13241A] font-jakarta leading-tight mt-0.5">
            Student Clearance Records
          </h2>
          <p className="text-[10.5px] text-[#5E7165] mt-0.5 leading-snug">
            Real-time track of all graduating students progressing through institutional clearance units.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Exported CSV of student records')}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#E2EBE5] text-[10.5px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Initiating bulk reminder email')}
            className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[10.5px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            Send Reminders
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex items-center justify-between gap-3 bg-white p-2 rounded-xl border border-[#E2EBE5] shadow-2xs">
        <div className="flex items-center gap-1.5">
          {(['All', 'In Progress', 'Cleared', 'Action Needed'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                filter === t ? 'bg-[#15803D] text-white shadow-2xs' : 'text-[#5E7165] hover:bg-[#F0F5F2]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="w-64">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or matric number..."
            className="w-full h-7 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[10px] text-[#13241A] placeholder-[#8A9A90] focus:outline-none focus:border-[#16A34A]"
          />
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-[#E2EBE5] shadow-2xs overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-[#F7FAF8] border-b border-[#E2EBE5] text-[9.5px] font-bold text-[#5E7165] uppercase tracking-wider">
          <div className="col-span-4">Student & Matric</div>
          <div className="col-span-3">Department</div>
          <div className="col-span-2">Progress</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        <div className="divide-y divide-[#E2EBE5]">
          {filtered.map((s) => (
            <div key={s.matric} className="grid grid-cols-12 gap-2 px-3 py-2.5 items-center hover:bg-[#F9FCFA] transition-colors">
              <div className="col-span-4 flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-[#13241A] font-jakarta truncate">{s.name}</span>
                <span className="text-[9px] font-mono text-[#8A9A90]">{s.matric}</span>
              </div>
              <div className="col-span-3 text-[10px] text-[#5E7165] truncate">{s.dept}</div>
              <div className="col-span-2 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-bold text-[#13241A]">{s.progress}</span>
                  <span className="text-[#15803D] font-bold">{s.percent}%</span>
                </div>
                <div className="w-full h-1 bg-[#E2EBE5] rounded-full overflow-hidden">
                  <div className="h-full bg-[#16A34A] rounded-full" style={{ width: `${s.percent}%` }} />
                </div>
              </div>
              <div className="col-span-2">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[8.5px] font-bold ${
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
                  className="px-2 py-1 rounded text-[9.5px] font-bold text-[#15803D] hover:bg-[#EAF7EE] transition-colors cursor-pointer"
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

/* ─── Polished Additional View: Audit Trail ─── */
function AuditLogView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  const events = [
    {
      id: 'AUD-9042',
      time: '14:28:10 Today',
      officer: 'Mrs. Ngozi Eze',
      role: 'Senior Bursar',
      action: 'Approved Document',
      step: 'Faculty dues receipt',
      student: 'Chinedu Okafor Johnpaul (FUTO/2020/123456)',
      hash: 'sha256:8f2a...c014',
    },
    {
      id: 'AUD-9041',
      time: '12:05:44 Today',
      officer: 'Mr. Jude Alvan',
      role: 'University Librarian',
      action: 'Signed Off',
      step: 'Library Clearance Book Return',
      student: 'Amina Bello Farouk (FUTO/2020/109822)',
      hash: 'sha256:3e17...49b2',
    },
    {
      id: 'AUD-9040',
      time: '10:42:19 Today',
      officer: 'Dr. (Mrs.) Blessing Okoro',
      role: 'Head of Department',
      action: 'Returned with Note',
      step: 'Project Hardcover Sign-off',
      student: 'Emeka Divine Okonkwo (FUTO/2020/118471)',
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
      student: 'Kelechi Samuel Nnadi (FUTO/2020/104882)',
      hash: 'sha256:7b55...11a9',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-4 gap-3.5 min-w-[830px]">
      <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              IMMUTABLE AUDIT TRAIL
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[9.5px] font-bold">
              428 Cryptographically Verified Events
            </span>
          </div>
          <h2 className="text-[16px] font-bold text-[#13241A] font-jakarta leading-tight mt-0.5">
            Audit & Decision Ledger
          </h2>
          <p className="text-[10.5px] text-[#5E7165] mt-0.5 leading-snug">
            Every review, document upload, approval, and rejection is signed and permanently preserved.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onShowToast('Audit log signature integrity verified 100%')}
          className="px-3 py-1.5 rounded-lg bg-white border border-[#E2EBE5] text-[10.5px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
        >
          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
          Verify Ledger Integrity
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E2EBE5] shadow-2xs overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-[#F7FAF8] border-b border-[#E2EBE5] text-[9.5px] font-bold text-[#5E7165] uppercase tracking-wider">
          <div className="col-span-2">Event & Time</div>
          <div className="col-span-3">Reviewing Officer</div>
          <div className="col-span-4">Decision & Student</div>
          <div className="col-span-2">Cryptographic Hash</div>
          <div className="col-span-1 text-right">Status</div>
        </div>

        <div className="divide-y divide-[#E2EBE5]">
          {events.map((e) => (
            <div key={e.id} className="grid grid-cols-12 gap-2 px-3 py-2.5 items-center hover:bg-[#F9FCFA] transition-colors">
              <div className="col-span-2 flex flex-col min-w-0">
                <span className="text-[10.5px] font-bold font-mono text-[#13241A]">{e.id}</span>
                <span className="text-[8.5px] text-[#8A9A90]">{e.time}</span>
              </div>
              <div className="col-span-3 flex flex-col min-w-0">
                <span className="text-[10.5px] font-bold text-[#13241A] truncate">{e.officer}</span>
                <span className="text-[8.5px] text-[#5E7165]">{e.role}</span>
              </div>
              <div className="col-span-4 flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#15803D]">{e.action}:</span>
                  <span className="text-[10px] text-[#13241A] truncate">{e.step}</span>
                </div>
                <span className="text-[8.5px] text-[#8A9A90] truncate">{e.student}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[9px] font-mono text-[#5E7165] bg-[#F7FAF8] px-1.5 py-0.5 rounded border border-[#E2EBE5]">
                  {e.hash}
                </span>
              </div>
              <div className="col-span-1 text-right">
                <span className="inline-block px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[8px] font-bold uppercase">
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

/* ─── Polished Additional View: Settings ─── */
function SettingsView({ onShowToast }: { onShowToast: (msg: string) => void }) {
  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-4 gap-3.5 min-w-[830px]">
      <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2EBE5]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[9.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              REGISTRY CONFIGURATION
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[9.5px] font-bold">
              FUTO Clearance Engine
            </span>
          </div>
          <h2 className="text-[16px] font-bold text-[#13241A] font-jakarta leading-tight mt-0.5">
            Institutional Settings & Clearance Windows
          </h2>
          <p className="text-[10.5px] text-[#5E7165] mt-0.5 leading-snug">
            Configure institutional parameters, clearance session dates, document vault retention, and notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onShowToast('All configuration settings saved')}
          className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[10.5px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
        >
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-white rounded-xl border border-[#E2EBE5] p-3.5 flex flex-col gap-3 shadow-2xs">
          <h3 className="text-[12px] font-bold text-[#13241A] font-jakarta">Academic Clearance Window</h3>
          <div className="flex flex-col gap-1">
            <label className="text-[9.5px] font-bold text-[#5E7165]">Active Academic Session</label>
            <input
              type="text"
              defaultValue="2025/2026 Academic Session"
              className="w-full h-8 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[10.5px] font-medium text-[#13241A]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[9.5px] font-bold text-[#5E7165]">Start Date</label>
              <input
                type="text"
                defaultValue="Nov 01, 2026"
                className="w-full h-8 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[10.5px] font-medium text-[#13241A]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[9.5px] font-bold text-[#5E7165]">Final Deadline</label>
              <input
                type="text"
                defaultValue="Dec 20, 2026"
                className="w-full h-8 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[10.5px] font-medium text-[#13241A]"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2EBE5] p-3.5 flex flex-col gap-3 shadow-2xs">
          <h3 className="text-[12px] font-bold text-[#13241A] font-jakarta">Security & Document Vault</h3>
          <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5]">
            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold text-[#13241A]">Automated Student Reminders</span>
              <span className="text-[9px] text-[#5E7165]">Send notification if submission is pending 3+ days</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[9px] font-bold">Enabled</span>
          </div>

          <div className="flex items-center justify-between p-2 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5]">
            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold text-[#13241A]">Permanent Vault Archival</span>
              <span className="text-[9px] text-[#5E7165]">Preserve signed PDF receipts in tamper-evident storage</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[9px] font-bold">Active</span>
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
    // If user clicks queue while in admin mode, offer seamless inspection of officer view
    if (nav === 'queue') {
      setIsOfficerMode(true);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#F7FBF8] flex flex-row overflow-hidden font-sans select-none antialiased">
      {/* 1. Left Sidebar: Interactive RegistrySidebar with exact Figma AST styling */}
      <RegistrySidebar
        activeNav={activeNav}
        onNavClick={handleNavClick}
        isOfficerMode={isOfficerMode}
        onShowToast={showToast}
      />

      {/* 2. Main Workspace Center Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-white">
        {/* Top Control Header with Role Switcher Pill & RegistryTopBar */}
        <div className="shrink-0 flex flex-col border-b border-[#E2EBE5] bg-white">
          {/* Quick Demo Navigation & Persona Switcher Banner */}
          <div className="h-9 px-3.5 bg-[#F0FDF4] border-b border-[#BBF7D0]/60 flex items-center justify-between gap-3 text-xs">
            {/* Persona Switcher Toggle Pill for Video Presentation */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#15803D] uppercase tracking-wider">
                Demo Persona:
              </span>
              <div className="inline-flex rounded-lg bg-white border border-[#BBF7D0] p-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    setIsOfficerMode(false);
                    if (activeNav === 'queue') setActiveNav('dashboard');
                    showToast('Switched to Registry Admin mode (Prof. Ibrahim Musa)');
                  }}
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    !isOfficerMode
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'text-[#5E7165] hover:text-[#13241A]'
                  }`}
                >
                  Prof. Musa (Registry Admin)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOfficerMode(true);
                    setActiveNav('queue');
                    showToast('Switched to Reviewing Officer mode (Mrs. Ngozi Eze - Bursar)');
                  }}
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                    isOfficerMode
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'text-[#5E7165] hover:text-[#13241A]'
                  }`}
                >
                  Mrs. Eze (Senior Bursar)
                </button>
              </div>
            </div>

            {/* Quick View Navigation Tabs */}
            <div className="hidden md:flex items-center gap-1">
              {[
                { id: 'dashboard', label: 'Overview' },
                { id: 'queue', label: 'Clearance Queue (14)' },
                { id: 'builder', label: 'Clearance Builder' },
                { id: 'units', label: 'Units & Officers' },
                { id: 'students', label: 'Students' },
                { id: 'audit', label: 'Audit Trail' },
              ].map((tab) => {
                const isActive = activeNav === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'queue') setIsOfficerMode(true);
                      setActiveNav(tab.id as NavTab);
                      showToast(`Navigated to ${tab.label}`);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#15803D] text-white font-bold'
                        : 'text-[#5E7165] hover:bg-white hover:text-[#13241A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Status indicator */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-[#15803D]">
                PRESENTATION DEMO ACTIVE
              </span>
            </div>
          </div>

          {/* Standard RegistryTopBar with Search and School Branding */}
          <RegistryTopBar
            placeholder={
              activeNav === 'builder'
                ? 'Search clearances, steps or instructions'
                : activeNav === 'units'
                ? 'Search units or officers'
                : activeNav === 'queue'
                ? 'Search queue submissions by student or matric'
                : 'Search clearances, units or students'
            }
            onShowToast={showToast}
          />
        </div>

        {/* 3. Interactive Main Views Area with Horizontal & Vertical Scrolling */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-x-auto overflow-y-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeNav}-${isOfficerMode}`}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="flex-1 flex flex-col min-w-0 h-full"
            >
              {activeNav === 'dashboard' && <Step4DashboardView onShowToast={showToast} />}
              {activeNav === 'queue' && <Step3ReviewView onShowToast={showToast} />}
              {activeNav === 'builder' && <Step1BuilderView onShowToast={showToast} />}
              {activeNav === 'units' && <Step2OfficersView onShowToast={showToast} />}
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
            className="fixed bottom-4 right-4 z-50 bg-[#13241A]/95 text-white text-[11px] font-medium py-2 px-3.5 rounded-xl shadow-xl flex items-center gap-2.5 backdrop-blur-md border border-white/10"
          >
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
