'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Step4DashboardViewProps {
  onShowToast: (msg: string) => void;
  isFullPage?: boolean;
}

export default function Step4DashboardView({ onShowToast, isFullPage = false }: Step4DashboardViewProps) {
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
    <div
      className={`flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none ${
        isFullPage
          ? 'px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto'
          : 'p-4 gap-3.5 min-w-[830px]'
      }`}
    >
      {/* Header with Prof. Ibrahim Musa */}
      <div
        className={`flex items-start justify-between gap-3 border-b border-[#E2EBE5] ${
          isFullPage ? 'pb-4' : 'pb-2.5'
        }`}
      >
        <div className={`flex items-center ${isFullPage ? 'gap-4' : 'gap-3'}`}>
          <div
            className={`relative rounded-full overflow-hidden border-2 border-[#BBF7D0] shrink-0 bg-[#EAF7EE] shadow-2xs ${
              isFullPage ? 'w-14 h-14' : 'w-9 h-9'
            }`}
          >
            <Image
              src="/images/prof_ibrahim_musa.jpg"
              alt="Prof. Ibrahim Musa"
              fill
              className="object-cover"
              sizes={isFullPage ? '56px' : '36px'}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`font-bold text-[#15803D] tracking-wider uppercase font-inter ${
                  isFullPage ? 'text-[12px]' : 'text-[9.5px]'
                }`}
              >
                REGISTRY ADMIN · 2025/2026
              </span>
              <span
                className={`rounded-full bg-[#EAF7EE] text-[#15803D] font-bold ${
                  isFullPage ? 'px-2.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[9.5px]'
                }`}
              >
                Live Overview
              </span>
            </div>
            <h2
              className={`font-bold text-[#13241A] font-jakarta leading-tight ${
                isFullPage ? 'text-[26px] sm:text-[28px] mt-1' : 'text-[16px] mt-0.5'
              }`}
            >
              Good afternoon, Prof. Musa
            </h2>
            <p
              className={`text-[#5E7165] leading-snug ${
                isFullPage ? 'text-[13.5px] mt-1 max-w-2xl' : 'text-[10.5px] mt-0.5'
              }`}
            >
              Clearance across all units at Federal University of Technology, Owerri. 14 submissions have been waiting more than 3 days.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Audit log: 428 total verified events')}
            className={`font-bold text-[#13241A] hover:bg-[#F0FDF4] bg-white border border-[#E2EBE5] transition-colors cursor-pointer shadow-2xs ${
              isFullPage ? 'px-4 py-2.5 rounded-xl text-[13px]' : 'px-3 py-1.5 rounded-lg text-[10.5px]'
            }`}
          >
            Open audit log
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Clearance Builder opened')}
            className={`font-bold bg-[#16A34A] text-white hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs ${
              isFullPage ? 'px-4 py-2.5 rounded-xl text-[13px]' : 'px-3 py-1.5 rounded-lg text-[10.5px]'
            }`}
          >
            Clearance builder
          </button>
        </div>
      </div>

      {/* 4 Stat Cards in generous 4 columns */}
      <div className={`grid ${isFullPage ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5' : 'grid-cols-4 gap-3'}`}>
        <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-2 rounded-2xl' : 'p-2.5 gap-1'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[28px]' : 'text-[16px]'}`}>
              1,284
            </span>
            <span className={`text-[#15803D] font-bold ${isFullPage ? 'text-[11px] px-2 py-0.5 rounded-full bg-[#EAF7EE]' : 'text-[9px]'}`}>
              +38 this week
            </span>
          </div>
          <span className={`font-semibold text-[#5E7165] ${isFullPage ? 'text-[13px]' : 'text-[10px]'}`}>Total students</span>
        </div>

        <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-2 rounded-2xl' : 'p-2.5 gap-1'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[28px]' : 'text-[16px]'}`}>
              61
            </span>
            <span className={`text-[#B45309] font-bold bg-[#FEF3C7] rounded ${isFullPage ? 'text-[11px] px-2 py-0.5 rounded-full' : 'text-[9px] px-1.5 py-0.2'}`}>
              14 overdue
            </span>
          </div>
          <span className={`font-semibold text-[#5E7165] ${isFullPage ? 'text-[13px]' : 'text-[10px]'}`}>Waiting review</span>
        </div>

        <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-2 rounded-2xl' : 'p-2.5 gap-1'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[28px]' : 'text-[16px]'}`}>
              1.8 d
            </span>
            <span className={`text-[#15803D] font-bold ${isFullPage ? 'text-[11px] px-2 py-0.5 rounded-full bg-[#EAF7EE]' : 'text-[9px]'}`}>
              within SLA
            </span>
          </div>
          <span className={`font-semibold text-[#5E7165] ${isFullPage ? 'text-[13px]' : 'text-[10px]'}`}>Avg turnaround</span>
        </div>

        <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-2 rounded-2xl' : 'p-2.5 gap-1'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[28px]' : 'text-[16px]'}`}>
              64%
            </span>
            <span className={`text-[#15803D] font-bold ${isFullPage ? 'text-[11px] px-2 py-0.5 rounded-full bg-[#EAF7EE]' : 'text-[9px]'}`}>
              822 cleared
            </span>
          </div>
          <span className={`font-semibold text-[#5E7165] ${isFullPage ? 'text-[13px]' : 'text-[10px]'}`}>Overall progress</span>
        </div>
      </div>

      {/* Main Two Column: Unit Performance (left) & Clearances Overview (right) */}
      <div className={`${isFullPage ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start flex-1 min-h-0' : 'flex flex-row gap-4 items-start flex-1 min-h-0'}`}>
        {/* Left: Unit Performance Table */}
        <div className={`${isFullPage ? 'xl:col-span-7 2xl:col-span-8 rounded-2xl bg-white border border-[#E2EBE5] p-5 flex flex-col gap-3.5 shadow-2xs' : 'w-[470px] shrink-0 rounded-xl bg-white border border-[#E2EBE5] p-3.5 flex flex-col gap-2.5 shadow-2xs'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[16px]' : 'text-[12px]'}`}>
                Unit performance & queues
              </h3>
              <p className={`text-[#5E7165] ${isFullPage ? 'text-[12px] mt-1' : 'text-[9.5px] mt-0.5'}`}>
                Waiting count and turnaround by office
              </p>
            </div>
            <button
              type="button"
              onClick={() => onShowToast('Notifying officers with overdue items...')}
              className={`text-[#15803D] font-bold hover:underline cursor-pointer ${isFullPage ? 'text-[12px]' : 'text-[9.5px]'}`}
            >
              Nudge overdue units →
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className={`w-full text-left border-collapse ${isFullPage ? 'text-[13px]' : 'text-[10.5px]'}`}>
              <thead>
                <tr className={`bg-[#F7FAF8] border-b border-[#E2EBE5] text-[#8A9A90] uppercase font-bold ${isFullPage ? 'text-[11px]' : 'text-[9.5px]'}`}>
                  <th className={isFullPage ? "py-3 px-3.5" : "py-2 px-2.5"}>Unit</th>
                  <th className={isFullPage ? "py-3 px-3.5" : "py-2 px-2.5"}>Reviewer</th>
                  <th className={isFullPage ? "py-3 px-3.5 text-center" : "py-2 px-2.5 text-center"}>Waiting</th>
                  <th className={isFullPage ? "py-3 px-3.5 text-center" : "py-2 px-2.5 text-center"}>Avg time</th>
                  <th className={isFullPage ? "py-3 px-3.5 text-right" : "py-2 px-2.5 text-right"}>Cleared</th>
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
                      <td className={`font-bold text-[#13241A] leading-tight ${isFullPage ? 'py-3.5 px-3.5' : 'py-2 px-2.5'}`}>
                        {u.name}
                      </td>
                      <td className={isFullPage ? "py-3.5 px-3.5" : "py-2 px-2.5"}>
                        <div className="flex items-center gap-2">
                          {u.officerImg ? (
                            <div className={`relative rounded-full overflow-hidden border border-[#BBF7D0] shrink-0 bg-[#EAF7EE] ${isFullPage ? 'w-6 h-6' : 'w-4.5 h-4.5'}`}>
                              <Image
                                src={u.officerImg}
                                alt={u.officer}
                                fill
                                className="object-cover"
                                sizes={isFullPage ? '24px' : '18px'}
                              />
                            </div>
                          ) : (
                            <div className={`rounded-full bg-[#EAF7EE] text-[#15803D] font-bold flex items-center justify-center shrink-0 ${isFullPage ? 'w-6 h-6 text-[10px]' : 'w-4.5 h-4.5 text-[8px]'}`}>
                              {u.officer.charAt(0)}
                            </div>
                          )}
                          <span
                            className={`truncate ${
                              u.noOfficer ? 'text-[#B45309] italic' : 'text-[#5E7165]'
                            } ${isFullPage ? 'text-[12.5px]' : 'text-[10px]'}`}
                          >
                            {u.officer}
                          </span>
                        </div>
                      </td>
                      <td className={`text-center ${isFullPage ? 'py-3.5 px-3.5' : 'py-2 px-2.5'}`}>
                        <span
                          className={`inline-block rounded-full font-bold ${
                            u.waiting > 15
                              ? 'bg-[#FEE2E2] text-[#DC2626]'
                              : u.waiting > 0
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#DCFCE7] text-[#15803D]'
                          } ${isFullPage ? 'px-2.5 py-0.5 text-[11px]' : 'px-1.5 py-0.2 text-[9px]'}`}
                        >
                          {u.waiting}
                        </span>
                      </td>
                      <td className={`text-center text-[#5E7165] font-mono ${isFullPage ? 'py-3.5 px-3.5 text-[12px]' : 'py-2 px-2.5 text-[9.5px]'}`}>
                        {u.avg}
                      </td>
                      <td className={`text-right font-bold text-[#13241A] font-mono ${isFullPage ? 'py-3.5 px-3.5 text-[12px]' : 'py-2 px-2.5 text-[9.5px]'}`}>
                        {u.cleared}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Clearance Progress Rail */}
        <div className={`${isFullPage ? 'xl:col-span-5 2xl:col-span-4 flex flex-col gap-6' : 'w-[350px] shrink-0 flex flex-col gap-2.5'}`}>
          <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-3 rounded-2xl' : 'p-3 gap-2'}`}>
            <h3 className={`font-bold text-[#13241A] font-jakarta leading-none ${isFullPage ? 'text-[14px]' : 'text-[11px]'}`}>
              Clearances in progress
            </h3>
            <p className={`text-[#5E7165] leading-tight ${isFullPage ? 'text-[12px]' : 'text-[9.5px]'}`}>
              Class of 2026 graduation clearance
            </p>

            <div className={`flex flex-col ${isFullPage ? 'gap-3.5 mt-2' : 'gap-2.5 mt-1'}`}>
              {clearancesProgress.map((item) => (
                <div key={item.name} className="flex flex-col gap-1">
                  <div className={`flex items-center justify-between ${isFullPage ? 'text-[13px]' : 'text-[10px]'}`}>
                    <span className="font-semibold text-[#13241A] truncate">{item.name}</span>
                    <span className="font-bold text-[#15803D] font-mono shrink-0">
                      {item.percent}%
                    </span>
                  </div>
                  <div className={`w-full rounded-full bg-[#E2EBE5] overflow-hidden ${isFullPage ? 'h-2' : 'h-1.5'}`}>
                    <div
                      className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <span className={`text-[#8A9A90] font-mono ${isFullPage ? 'text-[10.5px]' : 'text-[8.5px]'}`}>{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Decision Feed */}
          <div className={`rounded-xl bg-white border border-[#E2EBE5] flex flex-col shadow-2xs ${isFullPage ? 'p-5 gap-3 rounded-2xl' : 'p-3 gap-2'}`}>
            <div className="flex items-center justify-between">
              <span className={`font-bold text-[#13241A] font-jakarta ${isFullPage ? 'text-[14px]' : 'text-[11px]'}`}>
                Recent decisions
              </span>
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            </div>
            <div className={`flex flex-col ${isFullPage ? 'gap-3 text-[12.5px]' : 'gap-2 text-[9.5px]'}`}>
              <div className={`flex items-start gap-2.5 rounded-xl bg-[#F7FAF8] ${isFullPage ? 'p-3' : 'p-1.5'}`}>
                <span className="text-[#15803D] font-bold">✓</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-[#13241A] truncate">
                    Library · Chinedu Okonkwo
                  </span>
                  <span className={`text-[#8A9A90] ${isFullPage ? 'text-[11px]' : 'text-[8.5px]'}`}>Cleared by Dr. Sani Bello · 12m ago</span>
                </div>
              </div>
              <div className={`flex items-start gap-2.5 rounded-xl bg-[#FFFBFB] border border-[#FEE2E2] ${isFullPage ? 'p-3' : 'p-1.5'}`}>
                <span className="text-[#DC2626] font-bold">↩</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-[#13241A] truncate">
                    Bursary · Fatima Aliyu
                  </span>
                  <span className={`text-[#8A9A90] ${isFullPage ? 'text-[11px]' : 'text-[8.5px]'}`}>Returned with note · 24m ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
