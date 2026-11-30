'use client';

import React, { useState } from 'react';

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
      officer: 'No officer',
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
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-2.5 sm:p-3 gap-2">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[6.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
            REGISTRY · 2025/2026
          </span>
          <h2 className="text-[12px] sm:text-[13px] font-bold text-[#13241A] font-jakarta leading-none mt-0.5">
            Good afternoon, Ibrahim
          </h2>
          <p className="text-[6.5px] text-[#5E7165] mt-0.5 max-w-sm">
            Clearance across all units at Demo University. 14 submissions have been waiting more than 3 days.
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Audit log: 428 total verified events')}
            className="px-2 py-1 rounded bg-white border border-[#E2EBE5] text-[7px] font-semibold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            Open audit log
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Clearance Builder opened')}
            className="px-2 py-1 rounded bg-[#16A34A] text-white text-[7px] font-semibold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            Open clearance builder
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              1,284
            </span>
            <span className="text-[6px] text-[#15803D] font-medium">+38 this week</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Students registered</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              812
            </span>
            <span className="text-[6px] text-[#15803D] font-medium">63% of students</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Fully cleared</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none">
              61
            </span>
            <span className="text-[6px] text-[#5E7165]">Across 5 units</span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Waiting review</span>
        </div>

        <div className="rounded-lg bg-white border border-[#E2EBE5] p-2 flex flex-col gap-0.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#B42318] font-jakarta leading-none">
              14
            </span>
            <span className="text-[6px] text-[#B42318] font-semibold bg-[#FEE2E2] px-1 py-0.2 rounded">
              Needs attention
            </span>
          </div>
          <span className="text-[6.5px] font-semibold text-[#5E7165]">Waiting &gt; 3 days</span>
        </div>
      </div>

      {/* Main Grid: Left (Units & Progress) + Right (Attention & Activity) */}
      <div className="flex flex-col sm:flex-row gap-2 flex-1 min-h-0">
        {/* Left Column */}
        <div className="flex-1 flex flex-col gap-2">
          {/* Units Table */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[7.5px] font-bold text-[#13241A] font-jakarta">
                Units at a glance
              </span>
              <button
                type="button"
                onClick={() => onShowToast('Managing all 5 units')}
                className="text-[6.5px] text-[#15803D] hover:underline cursor-pointer"
              >
                Manage units
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[6.5px]">
                <thead>
                  <tr className="border-b border-[#E2EBE5] text-[6px] text-[#8A9A90] uppercase">
                    <th className="py-1">UNIT</th>
                    <th className="py-1">OFFICER</th>
                    <th className="py-1 text-center">WAITING</th>
                    <th className="py-1 text-center">AVG. REVIEW</th>
                    <th className="py-1 text-right">CLEARED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EBE5]">
                  {unitsData.map((u) => (
                    <tr
                      key={u.name}
                      onClick={() => {
                        setSelectedUnit(u.name);
                        onShowToast(`Selected unit: ${u.name}`);
                      }}
                      className={`hover:bg-[#F7FAF8] cursor-pointer transition-colors ${
                        selectedUnit === u.name ? 'bg-[#EAF7EE]/50' : ''
                      }`}
                    >
                      <td className="py-1 font-bold text-[#13241A] truncate max-w-28">
                        {u.name}
                      </td>
                      <td className="py-1 text-[#5E7165]">
                        {u.noOfficer ? (
                          <span className="text-[#B45309] font-medium bg-[#FEF3C7] px-1 py-0.2 rounded">
                            No officer
                          </span>
                        ) : (
                          u.officer
                        )}
                      </td>
                      <td className="py-1 text-center font-bold text-[#13241A]">
                        {u.waiting}
                      </td>
                      <td className="py-1 text-center text-[#5E7165]">{u.avg}</td>
                      <td className="py-1 text-right">
                        <div className="inline-flex items-center gap-1">
                          <div className="w-8 h-1 rounded-full bg-[#E2EBE5] overflow-hidden">
                            <div
                              className="h-full bg-[#16A34A]"
                              style={{ width: `${u.cleared}%` }}
                            />
                          </div>
                          <span className="font-bold text-[#13241A]">{u.cleared}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Progress by Clearance */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1.5 shadow-2xs">
            <span className="text-[7.5px] font-bold text-[#13241A] font-jakarta">
              Progress by clearance
            </span>
            <div className="flex flex-col gap-1">
              {clearancesProgress.map((cp) => (
                <div key={cp.name} className="flex flex-col gap-0.5 text-[6.5px]">
                  <div className="flex justify-between">
                    <span className="font-medium text-[#13241A]">{cp.name}</span>
                    <span className="text-[#5E7165] font-mono">{cp.count} · {cp.percent}%</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#E2EBE5] overflow-hidden">
                    <div
                      className="h-full bg-[#16A34A] rounded-full transition-all duration-500"
                      style={{ width: `${cp.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Needs attention & Recent activity */}
        <div className="w-full sm:w-44 shrink-0 flex flex-col gap-2">
          {/* Needs Attention */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <div className="flex items-center gap-1 text-[#B42318]">
              <span className="text-[8px]">⚠</span>
              <span className="text-[7px] font-bold font-jakarta">Needs your attention</span>
            </div>
            <div className="flex flex-col gap-1 mt-0.5 text-[6.5px]">
              <div
                onClick={() => onShowToast('Action: Assign officer to Sports Unit')}
                className="p-1 rounded bg-[#FEF3C7]/40 border border-[#FEF3C7] cursor-pointer hover:bg-[#FEF3C7]/70 transition-colors"
              >
                <p className="font-bold text-[#92400E] leading-tight">
                  Sports Unit has no officer
                </p>
                <p className="text-[5.5px] text-[#B45309]">Students cannot clear this unit.</p>
              </div>

              <div
                onClick={() => onShowToast('Action: Reminder sent to Student Affairs')}
                className="p-1 rounded bg-[#FEE2E2]/30 border border-[#FEE2E2] cursor-pointer hover:bg-[#FEE2E2]/60 transition-colors"
              >
                <p className="font-bold text-[#B42318] leading-tight">
                  14 submissions &gt; 3 days
                </p>
                <p className="text-[5.5px] text-[#B42318]/80">Mostly in Student Affairs.</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <span className="text-[7px] font-bold text-[#13241A] font-jakarta">
              Quick actions
            </span>
            <div className="flex flex-col gap-0.5 text-[6.5px]">
              <button
                type="button"
                onClick={() => onShowToast('Upload student list CSV dialog opened')}
                className="py-1 px-1.5 rounded hover:bg-[#F0FDF4] text-[#15803D] font-semibold text-left transition-colors cursor-pointer"
              >
                + Upload student list
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Add officer dialog opened')}
                className="py-1 px-1.5 rounded hover:bg-[#F0FDF4] text-[#15803D] font-semibold text-left transition-colors cursor-pointer"
              >
                + Add an officer
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Editing clearance settings')}
                className="py-1 px-1.5 rounded hover:bg-[#F0FDF4] text-[#15803D] font-semibold text-left transition-colors cursor-pointer"
              >
                ✎ Edit a clearance
              </button>
            </div>
          </div>

          {/* Recent Registry Activity */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <span className="text-[7px] font-bold text-[#13241A] font-jakarta">
              Recent registry activity
            </span>
            <div className="flex flex-col gap-1 text-[6px] text-[#5E7165]">
              <div>
                <p className="font-semibold text-[#13241A] leading-tight">
                  Officer added to Sports Unit
                </p>
                <span className="text-[#8A9A90]">11:15 AM · you</span>
              </div>
              <div>
                <p className="font-semibold text-[#13241A] leading-tight">
                  Bursary step edited
                </p>
                <span className="text-[#8A9A90]">Yesterday · you</span>
              </div>
              <div>
                <p className="font-semibold text-[#13241A] leading-tight">
                  42 students imported
                </p>
                <span className="text-[#8A9A90]">28 Oct · Registry</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
