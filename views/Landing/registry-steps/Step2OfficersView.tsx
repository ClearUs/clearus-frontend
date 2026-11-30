'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Step2OfficersViewProps {
  onShowToast: (msg: string) => void;
}

interface UnitRecord {
  id: string;
  name: string;
  clearance: string;
  leadOfficer: string;
  leadOfficerImg?: string;
  officersCount: number;
  status: 'Active' | 'Needs officer';
}

export default function Step2OfficersView({ onShowToast }: Step2OfficersViewProps) {
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Needs officer'>('All');
  const [isModalOpen, setIsModalOpen] = useState(true); // Open by default as in Figma
  const [officerCount, setOfficerCount] = useState(9);
  const [pendingCount, setPendingCount] = useState(2);

  // Modal form state
  const [nameInput, setNameInput] = useState('Mrs. Ngozi Eze');
  const [emailInput, setEmailInput] = useState('ngozi.eze@futo.edu.ng');
  const [unitInput, setUnitInput] = useState('Bursary & Student Accounts');
  const [isUnitDropdownOpen, setIsUnitDropdownOpen] = useState(false);
  const [roleInput, setRoleInput] = useState<'Reviewer' | 'Lead reviewer'>('Lead reviewer');

  const UNIT_OPTIONS = [
    'Bursary & Student Accounts',
    'Library Services',
    'Department (Computer Science)',
    'Student Affairs',
    'Sports Unit',
  ];

  const units: UnitRecord[] = [
    {
      id: 'bursary',
      name: 'Bursary & Student Accounts',
      clearance: 'Bursary Clearance',
      leadOfficer: 'Mrs. Ngozi Eze',
      leadOfficerImg: '/images/mrs_ngozi_eze.jpg',
      officersCount: 3,
      status: 'Active',
    },
    {
      id: 'library',
      name: 'Library Services',
      clearance: 'Library Clearance',
      leadOfficer: 'Dr. Sani Bello',
      officersCount: 1,
      status: 'Active',
    },
    {
      id: 'dept',
      name: 'Department (Computer Science)',
      clearance: 'Department Clearance',
      leadOfficer: 'Dr. A. Okoro',
      officersCount: 1,
      status: 'Active',
    },
    {
      id: 'student-affairs',
      name: 'Student Affairs',
      clearance: 'Student Affairs Clearance',
      leadOfficer: 'Mr. Tunde Bakare',
      officersCount: 1,
      status: 'Active',
    },
    {
      id: 'sports',
      name: 'Sports Unit',
      clearance: 'Not used yet',
      leadOfficer: 'No officer assigned',
      officersCount: 0,
      status: 'Needs officer',
    },
  ];

  const filteredUnits = units.filter((u) => {
    if (activeTab === 'Active') return u.status === 'Active';
    if (activeTab === 'Needs officer') return u.status === 'Needs officer';
    return true;
  });

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) {
      onShowToast('Please fill in officer name and email');
      return;
    }
    setOfficerCount((prev) => prev + 1);
    setPendingCount((prev) => prev + 1);
    setIsModalOpen(false);
    onShowToast(`Invite link sent to ${emailInput}!`);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-4 gap-3.5 relative min-w-[830px]">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-3 pb-1 border-b border-[#E2EBE5]">
        <div>
          <span className="text-[9.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
            REGISTRY · OFFICES AND STAFF
          </span>
          <h2 className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none mt-1">
            Units & Officers
          </h2>
          <p className="text-[10.5px] text-[#5E7165] mt-1 leading-snug">
            Units are clearance offices. Officers are verified staff who review submissions.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('New unit created')}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#E2EBE5] text-[10.5px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            + New unit
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[10.5px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            + Add officer
          </button>
        </div>
      </div>

      {/* 4 Stat Cards in full 4 columns */}
      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              5
            </span>
            <span className="text-[9px] text-[#B45309] font-bold bg-[#FEF3C7] px-1.5 py-0.5 rounded">
              1 needs officer
            </span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Active units</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              {officerCount}
            </span>
            <span className="text-[9px] text-[#15803D] font-bold bg-[#DCFCE7] px-1.5 py-0.5 rounded">
              All units
            </span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Total officers</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              {pendingCount}
            </span>
            <span className="text-[9px] text-[#8A9A90] font-medium">awaiting setup</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Pending invites</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              2
            </span>
            <span className="text-[9px] text-[#15803D] font-bold">Published</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Clearances locked</span>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5">
          {(['All', 'Active', 'Needs officer'] as const).map((tab) => {
            const isTabActive = activeTab === tab;
            const count = tab === 'All' ? 5 : tab === 'Active' ? 4 : 1;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isTabActive
                    ? 'bg-[#EAF7EE] text-[#15803D] border border-[#BBF7D0]'
                    : 'bg-white text-[#5E7165] border border-[#E2EBE5] hover:text-[#13241A]'
                }`}
              >
                <span>{tab}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-black/5 font-mono">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Units Table */}
      <div className="rounded-xl bg-white border border-[#E2EBE5] overflow-hidden shadow-2xs flex-1">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#F7FAF8] border-b border-[#E2EBE5] text-[10px] text-[#8A9A90] uppercase font-bold">
              <th className="py-2.5 px-3">Unit</th>
              <th className="py-2.5 px-3">Linked Clearance</th>
              <th className="py-2.5 px-3">Assigned Lead Officer</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2EBE5]/70">
            {filteredUnits.map((u) => (
              <tr
                key={u.id}
                onClick={() => onShowToast(`Unit selected: ${u.name}`)}
                className="hover:bg-[#FBFDFB] transition-colors cursor-pointer"
              >
                <td className="py-2 px-3 font-semibold text-[#13241A]">
                  <div className="flex flex-col">
                    <span className="leading-tight">{u.name}</span>
                    <span className="text-[9.5px] text-[#8A9A90] font-normal font-mono">
                      /{u.id}
                    </span>
                  </div>
                </td>
                <td className="py-2 px-3 text-[#5E7165] font-medium text-[10.5px]">
                  {u.clearance}
                </td>
                <td className="py-2 px-3">
                  <div className="flex items-center gap-2">
                    {u.leadOfficerImg ? (
                      <div className="relative w-5 h-5 rounded-full overflow-hidden border border-[#BBF7D0] shrink-0 bg-[#EAF7EE]">
                        <Image
                          src={u.leadOfficerImg}
                          alt={u.leadOfficer}
                          fill
                          className="object-cover"
                          sizes="20px"
                        />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[9px] font-bold flex items-center justify-center shrink-0">
                        {u.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[#13241A] font-bold truncate text-[10.5px]">
                        {u.leadOfficer}
                      </span>
                      {u.officersCount > 1 && (
                        <span className="text-[9px] text-[#5E7165] leading-none">
                          +{u.officersCount - 1} other officers
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-2 px-3 text-right">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      u.status === 'Active'
                        ? 'bg-[#DCFCE7] text-[#15803D]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ACTIVE MODAL: Add an officer (matching Figma frame Modal 630:526) */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 z-30 animate-in fade-in duration-200">
          <div className="w-full max-w-84 bg-white rounded-2xl border border-[#E2EBE5] shadow-xl p-4 flex flex-col gap-3 relative">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[9px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
                  INVITE STAFF OFFICER
                </span>
                <h3 className="text-[13px] font-bold text-[#13241A] font-jakarta leading-tight mt-0.5">
                  Add an officer
                </h3>
                <p className="text-[10px] text-[#5E7165] leading-tight mt-0.5">
                  Invite staff to review and clear student submissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-5 h-5 rounded-full text-[#8A9A90] hover:text-[#13241A] hover:bg-[#F7FAF8] flex items-center justify-center text-[12px] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Officer Avatar Preview Banner */}
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#16A34A] shrink-0 bg-white shadow-2xs">
                <Image
                  src="/images/mrs_ngozi_eze.jpg"
                  alt="Mrs. Ngozi Eze"
                  fill
                  className="object-cover"
                  sizes="32px"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-[#13241A] font-jakarta leading-tight truncate">
                  Mrs. Ngozi Eze
                </span>
                <span className="text-[9.5px] text-[#15803D] font-mono leading-tight truncate">
                  Senior Bursar · Verified Staff
                </span>
              </div>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSendInvite} className="flex flex-col gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[#5E7165] mb-0.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Mrs. Ngozi Eze"
                  className="w-full h-7 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[11px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#5E7165] mb-0.5">
                  Staff university email
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@youruniversity.clearus.tech"
                  className="w-full h-7 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[11px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>

              <div className="relative">
                <label className="block text-[10px] font-semibold text-[#5E7165] mb-0.5">
                  Clearance unit
                </label>
                {/* Headless Custom Dropdown Button */}
                <button
                  type="button"
                  onClick={() => setIsUnitDropdownOpen((prev) => !prev)}
                  className={`w-full h-7 px-2.5 rounded-lg bg-[#F7FAF8] border flex items-center justify-between text-[11px] font-medium text-[#13241A] transition-all cursor-pointer ${
                    isUnitDropdownOpen
                      ? 'border-[#16A34A] ring-1 ring-[#16A34A]/30 bg-white'
                      : 'border-[#E2EBE5] hover:bg-white hover:border-[#BBF7D0]'
                  }`}
                >
                  <span className="truncate">{unitInput}</span>
                  <svg
                    className={`w-3 h-3 text-[#5E7165] transition-transform duration-200 shrink-0 ${
                      isUnitDropdownOpen ? 'rotate-180 text-[#16A34A]' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {/* Headless Popover Menu */}
                {isUnitDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsUnitDropdownOpen(false)}
                    />
                    <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white rounded-xl border border-[#E2EBE5] shadow-xl py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                      {UNIT_OPTIONS.map((unit) => {
                        const isSelected = unitInput === unit;
                        return (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => {
                              setUnitInput(unit);
                              setIsUnitDropdownOpen(false);
                              onShowToast(`Unit: ${unit}`);
                            }}
                            className={`w-full px-2.5 py-2 text-[10.5px] text-left flex items-center justify-between transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#EAF7EE] text-[#15803D] font-bold'
                                : 'text-[#33463A] hover:bg-[#F7FAF8] hover:text-[#13241A]'
                            }`}
                          >
                            <span className="truncate">{unit}</span>
                            {isSelected && (
                              <svg
                                className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Role Radio Pill selection */}
              <div>
                <label className="block text-[10px] font-semibold text-[#5E7165] mb-1">
                  Access level
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Lead reviewer', 'Reviewer'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setRoleInput(role)}
                      className={`h-7 px-2 rounded-lg text-[10px] font-bold transition-all border cursor-pointer ${
                        roleInput === role
                          ? 'bg-[#15803D] text-white border-[#15803D]'
                          : 'bg-white text-[#5E7165] border-[#E2EBE5] hover:bg-gray-50'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-[#E2EBE5]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-7 rounded-lg border border-[#E2EBE5] bg-white text-[10px] font-semibold text-[#5E7165] hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-7 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[10px] font-bold transition-colors cursor-pointer shadow-2xs"
                >
                  Send invite link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
