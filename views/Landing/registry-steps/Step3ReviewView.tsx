'use client';

import React, { useState } from 'react';

interface Step3ReviewViewProps {
  onShowToast: (msg: string) => void;
}

export default function Step3ReviewView({ onShowToast }: Step3ReviewViewProps) {
  const [decision, setDecision] = useState<'in_review' | 'approved' | 'returned'>('in_review');
  const [isZoomed, setIsZoomed] = useState(false);
  const [checklist, setChecklist] = useState({
    nameMatric: true,
    session: true,
    amount: true,
    readable: true,
  });

  const toggleCheck = (key: keyof typeof checklist) => {
    setChecklist((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      onShowToast(updated[key] ? 'Requirement verified' : 'Requirement unchecked');
      return updated;
    });
  };

  const handleApprove = () => {
    setDecision('approved');
    setChecklist({
      nameMatric: true,
      session: true,
      amount: true,
      readable: true,
    });
    onShowToast('Step approved! Chinedu notified via email.');
  };

  const handleReturn = () => {
    setDecision('returned');
    onShowToast('Receipt returned with note: Needs legible stamp');
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-2.5 sm:p-3 gap-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <button
            type="button"
            onClick={() => onShowToast('Queue: 14 submissions waiting')}
            className="text-[6.5px] text-[#15803D] hover:underline cursor-pointer block"
          >
            ← Back to Clearance Queue
          </button>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[6.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
              REVIEW SUBMISSION
            </span>
          </div>
          <h2 className="text-[11px] sm:text-[12px] font-bold text-[#13241A] font-jakarta leading-none mt-0.5">
            Upload faculty dues receipt
          </h2>
          <p className="text-[6.5px] text-[#5E7165] mt-0.5">
            Bursary Clearance · Submitted 2 hours ago
          </p>
        </div>

        {/* Status Badge */}
        <div className="shrink-0">
          {decision === 'in_review' && (
            <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[7px] font-bold">
              In review
            </span>
          )}
          {decision === 'approved' && (
            <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[7px] font-bold animate-in fade-in">
              ✓ Approved
            </span>
          )}
          {decision === 'returned' && (
            <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[7px] font-bold animate-in fade-in">
              Returned to student
            </span>
          )}
        </div>
      </div>

      {/* Two Column Split: Document Viewer (left) & Decision Panel (right) */}
      <div className="flex flex-col sm:flex-row gap-2 flex-1 min-h-0">
        {/* Left: Document Viewer */}
        <div className="flex-1 rounded-xl bg-white border border-[#E2EBE5] overflow-hidden flex flex-col justify-between shadow-2xs">
          {/* Doc Header */}
          <div className="h-7 px-2.5 bg-[#F7FAF8] border-b border-[#E2EBE5] flex items-center justify-between text-[7px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[#DC2626] font-bold text-[8px]">PDF</span>
              <span className="font-semibold text-[#13241A] truncate">
                Faculty_Dues_Receipt.pdf
              </span>
              <span className="text-[6px] text-[#8A9A90] hidden sm:inline">· 1.2 MB</span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsZoomed(!isZoomed);
                  onShowToast(isZoomed ? 'Zoom reset' : 'Zoomed in');
                }}
                className="px-1.5 py-0.5 rounded text-[6.5px] font-semibold text-[#5E7165] hover:bg-white border border-transparent hover:border-[#E2EBE5] cursor-pointer"
              >
                {isZoomed ? 'Zoom -' : 'Zoom +'}
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Downloading Faculty_Dues_Receipt.pdf...')}
                className="px-1.5 py-0.5 rounded text-[6.5px] font-semibold text-[#15803D] hover:bg-[#EAF7EE] cursor-pointer"
              >
                Download
              </button>
            </div>
          </div>

          {/* Receipt Canvas */}
          <div className="p-3 sm:p-4 flex items-center justify-center bg-neutral-100/60 overflow-hidden relative">
            <div
              className={`w-full max-w-64 bg-white rounded-lg border border-[#E2EBE5] p-3 shadow-md transition-transform duration-200 ${
                isZoomed ? 'scale-110' : 'scale-100'
              }`}
            >
              <div className="text-center pb-2 border-b border-dashed border-[#E2EBE5]">
                <p className="text-[8px] font-bold text-[#13241A] tracking-wider uppercase font-jakarta">
                  Faculty of Engineering
                </p>
                <p className="text-[6px] text-[#5E7165]">
                  Official dues receipt · Session 2025/2026
                </p>
              </div>

              <div className="py-2 flex flex-col gap-1 text-[6.5px]">
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Student:</span>
                  <span className="font-bold text-[#13241A]">Chinedu Okafor Johnpaul</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Matric no.:</span>
                  <span className="font-mono font-semibold text-[#13241A]">2021/104928</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Amount:</span>
                  <span className="font-bold text-[#15803D]">NGN 10,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Receipt no.:</span>
                  <span className="font-mono text-[#5E7165]">ENG/DUES/0048213</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Date:</span>
                  <span className="text-[#5E7165]">24 Oct 2026</span>
                </div>
              </div>

              {/* Official Paid Stamp */}
              <div className="pt-1.5 flex justify-center">
                <div className="px-2 py-0.5 rounded border border-[#16A34A] text-[#16A34A] text-[6.5px] font-black tracking-widest uppercase rotate-[-3deg] bg-[#F0FDF4]/80">
                  PAID · FACULTY ACCOUNTS
                </div>
              </div>
            </div>
          </div>

          {/* Doc Footer */}
          <div className="h-6 px-2.5 bg-[#F7FAF8] border-t border-[#E2EBE5] flex items-center gap-1.5 text-[6px] text-[#8A9A90]">
            <span>🔒</span>
            <span>Viewing a copy. The student’s original stays in their vault.</span>
          </div>
        </div>

        {/* Right: Review & Decision Panel */}
        <div className="w-full sm:w-48 shrink-0 flex flex-col gap-2">
          {/* Student Info Card */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-[#16A34A] text-white flex items-center justify-center text-[7.5px] font-bold shrink-0">
                C
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[7.5px] font-bold text-[#13241A] font-jakarta truncate leading-tight">
                  Chinedu Okafor Johnpaul
                </span>
                <span className="text-[6.5px] text-[#5E7165] font-mono leading-none">
                  2021/104928
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 pt-1 border-t border-[#E2EBE5] text-[6px]">
              <div>
                <span className="text-[#8A9A90]">Faculty: </span>
                <span className="font-semibold text-[#13241A]">Engineering</span>
              </div>
              <div>
                <span className="text-[#8A9A90]">Level: </span>
                <span className="font-semibold text-[#13241A]">500 level</span>
              </div>
            </div>
          </div>

          {/* Checklist: What to check */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1 shadow-2xs">
            <span className="text-[7px] font-bold text-[#13241A] font-jakarta">
              What to check
            </span>
            <div className="flex flex-col gap-1 mt-0.5 text-[6.5px]">
              <label
                onClick={() => toggleCheck('nameMatric')}
                className="flex items-start gap-1.5 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.nameMatric}
                  readOnly
                  className="mt-0.5 w-2.5 h-2.5 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Name & matric match student</span>
              </label>

              <label
                onClick={() => toggleCheck('session')}
                className="flex items-start gap-1.5 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.session}
                  readOnly
                  className="mt-0.5 w-2.5 h-2.5 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Receipt for 2025/2026 session</span>
              </label>

              <label
                onClick={() => toggleCheck('amount')}
                className="flex items-start gap-1.5 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.amount}
                  readOnly
                  className="mt-0.5 w-2.5 h-2.5 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Amount matches faculty dues</span>
              </label>

              <label
                onClick={() => toggleCheck('readable')}
                className="flex items-start gap-1.5 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.readable}
                  readOnly
                  className="mt-0.5 w-2.5 h-2.5 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Document clear and readable</span>
              </label>
            </div>
          </div>

          {/* Decision Actions */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-2 flex flex-col gap-1.5 shadow-2xs">
            <span className="text-[7px] font-bold text-[#13241A] font-jakarta">
              Your decision
            </span>
            <p className="text-[6px] text-[#5E7165] leading-tight">
              Approve to move student to step 2 of 2. Or return with a correction reason.
            </p>
            <div className="flex flex-col gap-1 mt-0.5">
              <button
                type="button"
                onClick={handleApprove}
                className={`w-full py-1.5 rounded-lg text-[7px] font-bold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1 ${
                  decision === 'approved'
                    ? 'bg-[#15803D] text-white ring-2 ring-[#BBF7D0]'
                    : 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                }`}
              >
                <span>✓ Approve step</span>
              </button>
              <button
                type="button"
                onClick={handleReturn}
                className="w-full py-1 rounded-lg border border-[#E2EBE5] bg-white hover:bg-[#FEE2E2]/30 text-[7px] font-semibold text-[#DC2626] transition-colors cursor-pointer"
              >
                Return with reason
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
