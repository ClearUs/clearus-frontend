'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Step4DashboardViewProps {
  onShowToast: (msg: string) => void;
}

export default function Step4DashboardView({ onShowToast }: Step4DashboardViewProps) {
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);

  const unitsData = [
    {
      name: 'Library',
      officer: 'Dr. Sani Bello',
      waiting: 9,
      avg: '1.2 days',
      cleared: 78,
    },
    {
      name: 'Department',
      officer: 'Dr. A. Okoro',
      waiting: 17,
      avg: '2.4 days',
      cleared: 61,
    },
    {
      name: 'Bursary & Student Accounts',
      officer: 'Mrs. Ngozi Eze',
      officerImg: '/images/mrs_ngozi_eze.jpg',
      waiting: 14,
      avg: '1.6 days',
      cleared: 63,
    },
    {
      name: 'Student Affairs',
      officer: 'Mr. Tunde Bakare',
      waiting: 21,
      avg: '3.1 days',
      cleared: 52,
    },
    {
      name: 'Sports Unit',
      officer: 'No officer assigned',
      waiting: 0,
      avg: '—',
      cleared: 40,
      noOfficer: true,
    },
  ];

  const clearancesProgress = [
    { name: 'Library Clearance', count: '1,041 of 1,284 cleared', percent: 81 },
    { name: 'Department Clearance', count: '906 of 1,284 cleared', percent: 71 },
    { name: 'Bursary Clearance', count: '812 of 1,284 cleared', percent: 63 },
    { name: 'Student Affairs Clearance', count: '744 of 1,284 cleared', percent: 58 },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-4 gap-3.5 min-w-[830px]">
      {/* Header with Prof. Ibrahim Musa */}
      <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E2EBE5]">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-[#BBF7D0] shrink-0 bg-[#EAF7EE] shadow-2xs">
            <Image
              src="/images/prof_ibrahim_musa.jpg"
              alt="Prof. Ibrahim Musa"
              fill
              className="object-cover"
              sizes="36px"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
                REGISTRY ADMIN · 2025/2026
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[9.5px] font-bold">
                Live Overview
              </span>
            </div>
            <h2 className="text-[16px] font-bold text-[#13241A] font-jakarta leading-tight mt-0.5">
              Good afternoon, Prof. Musa
            </h2>
            <p className="text-[10.5px] text-[#5E7165] mt-0.5 leading-snug">
              Clearance across all units at Federal University of Technology, Owerri. 14 submissions have been waiting more than 3 days.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Audit log: 428 total verified events')}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#E2EBE5] text-[10.5px] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            Open audit log
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Clearance Builder opened')}
            className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-[10.5px] font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            Clearance builder
          </button>
        </div>
      </div>

      {/* 4 Stat Cards in generous 4 columns */}
      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              1,284
            </span>
            <span className="text-[9px] text-[#15803D] font-bold">+38 this week</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Total students</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              61
            </span>
            <span className="text-[9px] text-[#B45309] font-bold bg-[#FEF3C7] px-1.5 py-0.2 rounded">
              14 overdue
            </span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Waiting review</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              1.8 d
            </span>
            <span className="text-[9px] text-[#15803D] font-bold">within SLA</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Avg turnaround</span>
        </div>

        <div className="rounded-xl bg-white border border-[#E2EBE5] p-2.5 flex flex-col gap-1 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-bold text-[#13241A] font-jakarta leading-none">
              64%
            </span>
            <span className="text-[9px] text-[#15803D] font-bold">822 cleared</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5E7165]">Overall progress</span>
        </div>
      </div>

      {/* Main Two Column: Unit Performance (left) & Clearances Overview (right) */}
      <div className="flex flex-row gap-4 items-start flex-1 min-h-0">
        {/* Left: Unit Performance Table (Width: 470px) */}
        <div className="w-[470px] shrink-0 rounded-xl bg-white border border-[#E2EBE5] p-3.5 flex flex-col gap-2.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[12px] font-bold text-[#13241A] font-jakarta leading-none">
                Unit performance & queues
              </h3>
              <p className="text-[9.5px] text-[#5E7165] mt-0.5">
                Waiting count and turnaround by office
              </p>
            </div>
            <button
              type="button"
              onClick={() => onShowToast('Notifying officers with overdue items...')}
              className="text-[9.5px] text-[#15803D] font-bold hover:underline cursor-pointer"
            >
              Nudge overdue units →
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-[10.5px]">
              <thead>
                <tr className="bg-[#F7FAF8] border-b border-[#E2EBE5] text-[9.5px] text-[#8A9A90] uppercase font-bold">
                  <th className="py-2 px-2.5">Unit</th>
                  <th className="py-2 px-2.5">Reviewer</th>
                  <th className="py-2 px-2.5 text-center">Waiting</th>
                  <th className="py-2 px-2.5 text-center">Avg time</th>
                  <th className="py-2 px-2.5 text-right">Cleared</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2EBE5]/70">
                {unitsData.map((u) => {
                  const isSelected = selectedUnit === u.name;
                  return (
                    <tr
                      key={u.name}
                      onClick={() => {
                        setSelectedUnit(isSelected ? null : u.name);
                        onShowToast(`${u.name}: ${u.waiting} students in queue`);
                      }}
                      className={`hover:bg-[#FBFDFB] transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#EAF7EE]/50' : ''
                      }`}
                    >
                      <td className="py-2 px-2.5 font-bold text-[#13241A] leading-tight">
                        {u.name}
                      </td>
                      <td className="py-2 px-2.5">
                        <div className="flex items-center gap-1.5">
                          {u.officerImg ? (
                            <div className="relative w-4.5 h-4.5 rounded-full overflow-hidden border border-[#BBF7D0] shrink-0 bg-[#EAF7EE]">
                              <Image
                                src={u.officerImg}
                                alt={u.officer}
                                fill
                                className="object-cover"
                                sizes="18px"
                              />
                            </div>
                          ) : (
                            <div className="w-4.5 h-4.5 rounded-full bg-[#EAF7EE] text-[#15803D] text-[8px] font-bold flex items-center justify-center shrink-0">
                              {u.officer.charAt(0)}
                            </div>
                          )}
                          <span
                            className={`truncate text-[10px] ${
                              u.noOfficer ? 'text-[#B45309] italic' : 'text-[#5E7165]'
                            }`}
                          >
                            {u.officer}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 text-center">
                        <span
                          className={`inline-block px-1.5 py-0.2 rounded-full font-bold text-[9px] ${
                            u.waiting > 15
                              ? 'bg-[#FEE2E2] text-[#DC2626]'
                              : u.waiting > 0
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {u.waiting}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-center text-[#5E7165] font-mono text-[9.5px]">
                        {u.avg}
                      </td>
                      <td className="py-2 px-2.5 text-right font-bold text-[#13241A] font-mono text-[9.5px]">
                        {u.cleared}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Clearance Progress Rail (Width: 350px) */}
        <div className="w-[350px] shrink-0 flex flex-col gap-2.5">
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-3 flex flex-col gap-2 shadow-2xs">
            <h3 className="text-[11px] font-bold text-[#13241A] font-jakarta leading-none">
              Clearances in progress
            </h3>
            <p className="text-[9.5px] text-[#5E7165] leading-tight">
              Class of 2026 graduation clearance
            </p>

            <div className="flex flex-col gap-2.5 mt-1">
              {clearancesProgress.map((item) => (
                <div key={item.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-[#13241A] truncate">{item.name}</span>
                    <span className="font-bold text-[#15803D] font-mono shrink-0">
                      {item.percent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#E2EBE5] overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <span className="text-[8.5px] text-[#8A9A90] font-mono">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Decision Feed */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-3 flex flex-col gap-2 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#13241A] font-jakarta">
                Recent decisions
              </span>
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            </div>
            <div className="flex flex-col gap-2 text-[9.5px]">
              <div className="flex items-start gap-1.5 p-1.5 rounded-lg bg-[#F7FAF8]">
                <span className="text-[#15803D] font-bold">✓</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-[#13241A] truncate">
                    Library · Chinedu Okonkwo
                  </span>
                  <span className="text-[8.5px] text-[#8A9A90]">Cleared by Dr. Sani Bello · 12m ago</span>
                </div>
              </div>
              <div className="flex items-start gap-1.5 p-1.5 rounded-lg bg-[#FFFBFB] border border-[#FEE2E2]">
                <span className="text-[#DC2626] font-bold">↩</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-[#13241A] truncate">
                    Bursary · Fatima Aliyu
                  </span>
                  <span className="text-[8.5px] text-[#8A9A90]">Returned with note · 24m ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
