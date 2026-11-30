'use client';

import React, { useState } from 'react';

interface Step2OfficersViewProps {
  onShowToast: (msg: string) => void;
}

interface UnitRecord {
  id: string;
  name: string;
  clearance: string;
  officers: string;
  officerCount: number;
  status: 'Active' | 'Needs officer';
}

export default function Step2OfficersView({ onShowToast }: Step2OfficersViewProps) {
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Needs officer'>('All');
  const [isModalOpen, setIsModalOpen] = useState(true); // Open by default as in Figma
  const [officerCount, setOfficerCount] = useState(9);
  const [pendingCount, setPendingCount] = useState(2);

  // Modal form state
  const [nameInput, setNameInput] = useState('Mrs. Ngozi Eze');
  const [emailInput, setEmailInput] = useState('ngozi.eze@youruniversity.clearus.tech');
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
      officers: '3 officers',
      officerCount: 3,
      status: 'Active',
    },
    {
      id: 'library',
      name: 'Library Services',
      clearance: 'Library Clearance',
      officers: 'Dr. Sani Bello',
      officerCount: 1,
      status: 'Active',
    },
    {
      id: 'dept',
      name: 'Department (Computer Science)',
      clearance: 'Department Clearance',
      officers: 'Dr. A. Okoro',
      officerCount: 1,
      status: 'Active',
    },
    {
      id: 'student-affairs',
      name: 'Student Affairs',
      clearance: 'Student Affairs Clearance',
      officers: 'Mr. Tunde Bakare',
      officerCount: 1,
      status: 'Active',
    },
    {
      id: 'sports',
      name: 'Sports Unit',
      clearance: 'Not used yet',
      officers: 'No officer',
      officerCount: 0,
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
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-2.5 sm:p-3 gap-2 relative">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[6.5px] font-bold text-[#15803D] tracking-wider uppercase">
            DEMO · OFFICES AND STAFF
          </span>
          <h2 className="text-[12px] sm:text-[13px] font-bold text-[#13241A] font-jakarta leading-none mt-0.5">
            Units & Officers
          </h2>
          <p className="text-[6.5px] text-[#5E7165] mt-0.5">
            Units are the offices that clear students. Officers are the staff who review each step.
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('New unit created')}
            className="px-2 py-1 rounded bg-white border border-[#E2EBE5] text-[7px] font-semibold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            + New unit
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-2 py-1 rounded bg-[#16A34A] text-white text-[7px] font-semibold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            + Add officer
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              5
            </span>
            <span className="text-[6px] text-[#B45309] font-medium bg-[#FEF3C7] px-1 py-0.2 rounded">
              1 needs officer
            </span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Units</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              {officerCount}
            </span>
            <span className="text-[6px] text-[#15803D] font-medium">all units</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Officers</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              {pendingCount}
            </span>
            <span className="text-[6px] text-[#8A9A90] truncate max-w-16">awaiting password</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Pending invites</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              2
            </span>
            <span className="text-[6px] text-[#15803D]">Locked</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Approved</span>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1">
          {(['All', 'Active', 'Needs officer'] as const).map((tab) => {
            const isTabActive = activeTab === tab;
            const count =
              tab === 'All' ? 5 : tab === 'Active' ? 4 : 1;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-0.5 rounded-md text-[7px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                  isTabActive
                    ? 'bg-[#EAF7EE] text-[#15803D] border border-[#BBF7D0]'
                    : 'bg-white text-[#5E7165] border border-[#E2EBE5] hover:text-[#13241A]'
                }`}
              >
                <span>{tab}</span>
                <span className="text-[6px] px-1 py-0.1 rounded-full bg-black/5">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <span className="text-[6.5px] text-[#8A9A90]">
          Showing {filteredUnits.length} of 5 units
        </span>
      </div>

      {/* Units Table */}
      <div className="rounded-xl bg-white border border-[#E2EBE5] overflow-hidden shadow-2xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2EBE5] bg-[#F7FAF8] text-[6.5px] font-bold text-[#8A9A90] uppercase tracking-wider">
              <th className="py-1 px-2.5">UNIT</th>
              <th className="py-1 px-2.5">CLEARANCE</th>
              <th className="py-1 px-2.5">OFFICERS</th>
              <th className="py-1 px-2.5 text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2EBE5] text-[7px]">
            {filteredUnits.map((u) => (
              <tr key={u.id} className="hover:bg-[#FDFEFE] transition-colors">
                <td className="py-1.5 px-2.5 font-bold text-[#13241A]">
                  {u.name}
                </td>
                <td className="py-1.5 px-2.5 text-[#5E7165]">{u.clearance}</td>
                <td className="py-1.5 px-2.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[6px] font-bold flex items-center justify-center shrink-0">
                      {u.name.charAt(0)}
                    </div>
                    <span className="text-[#33463A] font-medium truncate">
                      {u.officers}
                    </span>
                  </div>
                </td>
                <td className="py-1.5 px-2.5 text-right">
                  <span
                    className={`inline-block px-1.5 py-0.2 rounded-full text-[6px] font-bold ${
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
        <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px] flex items-center justify-center p-3 z-30 animate-in fade-in duration-200">
          <div className="w-full max-w-72 bg-white rounded-xl border border-[#E2EBE5] shadow-xl p-3 flex flex-col gap-2 relative">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[6px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
                  NEW OFFICER
                </span>
                <h3 className="text-[11px] font-bold text-[#13241A] font-jakarta leading-tight">
                  Add an officer
                </h3>
                <p className="text-[6.5px] text-[#5E7165]">
                  Invite a staff member to review submissions for a unit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-4 h-4 rounded-full text-[#8A9A90] hover:text-[#13241A] hover:bg-[#F7FAF8] flex items-center justify-center text-[10px] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleSendInvite} className="flex flex-col gap-1.5">
              <div>
                <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                  Full name
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Mrs. Ngozi Eze"
                  className="w-full h-6 px-2 rounded-md bg-[#F7FAF8] border border-[#E2EBE5] text-[7.5px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                  Staff email
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@youruniversity.clearus.tech"
                  className="w-full h-6 px-2 rounded-md bg-[#F7FAF8] border border-[#E2EBE5] text-[7.5px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white"
                />
                <span className="text-[5.5px] text-[#8A9A90] mt-0.5 block">
                  Use the officer’s school email address.
                </span>
              </div>

              <div className="relative">
                <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                  Unit
                </label>
                {/* Headless Custom Dropdown Button */}
                <button
                  type="button"
                  onClick={() => setIsUnitDropdownOpen((prev) => !prev)}
                  className={`w-full h-6 px-2 rounded-md bg-[#F7FAF8] border flex items-center justify-between text-[7px] font-medium text-[#13241A] transition-all cursor-pointer ${
                    isUnitDropdownOpen
                      ? 'border-[#16A34A] ring-1 ring-[#16A34A]/30 bg-white'
                      : 'border-[#E2EBE5] hover:bg-white hover:border-[#BBF7D0]'
                  }`}
                >
                  <span className="truncate">{unitInput}</span>
                  <svg
                    className={`w-2.5 h-2.5 text-[#5E7165] transition-transform duration-200 shrink-0 ${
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
                    <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white rounded-lg border border-[#E2EBE5] shadow-lg py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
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
                            className={`w-full px-2 py-1.5 text-[6.5px] text-left flex items-center justify-between transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#EAF7EE] text-[#15803D] font-bold'
                                : 'text-[#33463A] hover:bg-[#F7FAF8] hover:text-[#13241A]'
                            }`}
                          >
                            <span className="truncate">{unit}</span>
                            {isSelected && (
                              <svg
                                className="w-2.5 h-2.5 text-[#16A34A] shrink-0"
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

              <div>
                <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                  Role in this unit
                </label>
                <div className="grid grid-cols-2 gap-1 bg-[#F7FAF8] p-0.5 rounded-md border border-[#E2EBE5]">
                  {(['Reviewer', 'Lead reviewer'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRoleInput(r)}
                      className={`py-0.5 rounded text-[6.5px] font-semibold transition-all cursor-pointer ${
                        roleInput === r
                          ? 'bg-white text-[#15803D] shadow-2xs font-bold'
                          : 'text-[#5E7165]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <span className="text-[5.5px] text-[#8A9A90] mt-0.5 block">
                  Lead reviewers can also reassign steps within the unit.
                </span>
              </div>

              {/* Callout Notice */}
              <div className="rounded-md bg-[#F0FDF4] border border-[#BBF7D0] p-1.5 flex items-start gap-1">
                <span className="text-[#15803D] text-[8px] leading-none mt-0.5">✉</span>
                <p className="text-[6px] text-[#5E7165] leading-tight">
                  They get an email with a link to set their own password. No password is sent.
                </p>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[#E2EBE5]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-2.5 py-1 rounded-md text-[7px] font-semibold text-[#5E7165] hover:bg-[#F7FAF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded-md bg-[#16A34A] text-white text-[7px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
                >
                  Send invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
