'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Step3ReviewViewProps {
  onShowToast: (msg: string) => void;
  isFullPage?: boolean;
}

const QUICK_RETURN_REASONS = [
  'Official stamp missing or illegible',
  'Receipt is for wrong session (2024/2025)',
  'Amount does not match NGN 10,000 faculty dues',
  'Receipt image blurry or cut off at edges',
];

export default function Step3ReviewView({ onShowToast, isFullPage = false }: Step3ReviewViewProps) {
  const [decision, setDecision] = useState<'in_review' | 'approved' | 'returned'>('in_review');
  const [isReturnFormOpen, setIsReturnFormOpen] = useState(false);
  const [returnReason, setReturnReason] = useState(
    'The faculty seal is not clearly visible on this receipt. Kindly scan or upload a clear copy showing the official stamp.'
  );
  const [confirmedReturnNote, setConfirmedReturnNote] = useState<string | null>(null);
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
      onShowToast(updated[key] ? 'Requirement checked' : 'Requirement unchecked');
      return updated;
    });
  };

  const handleApprove = () => {
    setDecision('approved');
    setIsReturnFormOpen(false);
    setChecklist({
      nameMatric: true,
      session: true,
      amount: true,
      readable: true,
    });
    onShowToast('✓ Step approved! Chinedu notified by email');
  };

  const handleSendReturnNote = () => {
    const trimmed = returnReason.trim();
    if (!trimmed) {
      onShowToast('Please type a correction reason before sending');
      return;
    }
    setConfirmedReturnNote(trimmed);
    setDecision('returned');
    setIsReturnFormOpen(false);
    onShowToast('Returned to student with your correction note');
  };

  return (
    <div
      className={`flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none ${
        isFullPage
          ? 'px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto'
          : 'p-4 gap-3.5 min-w-[830px]'
      }`}
    >
      {/* Reviewer Header Bar */}
      <div
        className={`flex items-center justify-between gap-3 border-b border-[#E2EBE5] ${
          isFullPage ? 'pb-4' : 'pb-2.5'
        }`}
      >
        <div className={`flex items-center ${isFullPage ? 'gap-3.5' : 'gap-2.5'}`}>
          <div
            className={`relative rounded-full overflow-hidden border border-[#BBF7D0] shrink-0 bg-[#EAF7EE] ${
              isFullPage ? 'w-13 h-13 border-2' : 'w-8 h-8'
            }`}
          >
            <Image
              src="/images/mrs_ngozi_eze.jpg"
              alt="Mrs. Ngozi Eze"
              fill
              className="object-cover"
              sizes={isFullPage ? '52px' : '32px'}
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`font-bold text-[#13241A] font-jakarta leading-tight truncate ${
                  isFullPage ? 'text-[20px]' : 'text-[13px]'
                }`}
              >
                Mrs. Ngozi Eze
              </span>
              <span
                className={`rounded-full bg-[#EAF7EE] text-[#15803D] font-bold ${
                  isFullPage ? 'px-3 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[9.5px]'
                }`}
              >
                Bursary Unit
              </span>
            </div>
            <p
              className={`text-[#5E7165] leading-tight ${
                isFullPage ? 'text-[13.5px] mt-1' : 'text-[10.5px] mt-0.5'
              }`}
            >
              Reviewing queue item #14 · Bursary clearance
            </p>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="shrink-0 flex items-center gap-1.5">
          {decision === 'in_review' && (
            <span
              className={`rounded-full bg-[#FEF3C7] text-[#B45309] font-bold flex items-center gap-1.5 ${
                isFullPage ? 'px-3.5 py-1.5 text-[12px]' : 'px-2.5 py-1 text-[10px]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
              Awaiting review
            </span>
          )}
          {decision === 'approved' && (
            <span
              className={`rounded-full bg-[#DCFCE7] text-[#15803D] font-bold flex items-center gap-1.5 animate-in fade-in ${
                isFullPage ? 'px-3.5 py-1.5 text-[12px]' : 'px-2.5 py-1 text-[10px]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />✓ Approved & logged
            </span>
          )}
          {decision === 'returned' && (
            <span
              className={`rounded-full bg-[#FEE2E2] text-[#DC2626] font-bold flex items-center gap-1.5 animate-in fade-in ${
                isFullPage ? 'px-3.5 py-1.5 text-[12px]' : 'px-2.5 py-1 text-[10px]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              Returned for correction
            </span>
          )}
        </div>
      </div>

      {/* Main Review Layout: Document on left, Review decisions on right */}
      <div
        className={`${
          isFullPage
            ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start flex-1 min-h-0'
            : 'flex flex-row gap-4 items-start flex-1 min-h-0'
        }`}
      >
        {/* Left: Document Viewer */}
        <div
          className={`${
            isFullPage
              ? 'xl:col-span-7 2xl:col-span-8 rounded-2xl bg-white border border-[#E2EBE5] overflow-hidden flex flex-col justify-between shadow-2xs min-h-[580px]'
              : 'w-[420px] shrink-0 rounded-xl bg-white border border-[#E2EBE5] overflow-hidden flex flex-col justify-between shadow-2xs min-h-[380px]'
          }`}
        >
          {/* Doc Header */}
          <div className="h-8 px-3 bg-[#F7FAF8] border-b border-[#E2EBE5] flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#DC2626] font-bold text-[9px]">
                PDF
              </span>
              <span className="font-semibold text-[#13241A] truncate text-[11px]">
                Faculty_Dues_Receipt_2025_2026.pdf
              </span>
              <span className="text-[10px] text-[#8A9A90] hidden sm:inline">· 1.2 MB</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsZoomed(!isZoomed);
                  onShowToast(isZoomed ? 'Zoom reset' : 'Zoomed in');
                }}
                className="px-2 py-0.5 rounded text-[10px] font-semibold text-[#5E7165] hover:bg-white border border-[#E2EBE5] cursor-pointer"
              >
                {isZoomed ? 'Zoom -' : 'Zoom +'}
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Downloading Faculty_Dues_Receipt.pdf...')}
                className="px-2 py-0.5 rounded text-[10px] font-semibold text-[#15803D] hover:bg-[#EAF7EE] border border-transparent hover:border-[#BBF7D0] cursor-pointer"
              >
                Download
              </button>
            </div>
          </div>

          {/* Receipt Canvas */}
          <div className="p-4 flex items-center justify-center bg-[#F3F6F4] overflow-hidden relative flex-1">
            <div
              className={`w-full max-w-72 bg-white rounded-lg border border-[#E2EBE5] p-3.5 shadow-md transition-transform duration-200 ${
                isZoomed ? 'scale-110' : 'scale-100'
              }`}
            >
              <div className="text-center pb-2 border-b border-dashed border-[#E2EBE5]">
                <p className="text-[10px] font-bold text-[#13241A] tracking-wider uppercase font-jakarta">
                  Faculty of Engineering
                </p>
                <p className="text-[9px] text-[#5E7165]">
                  Official dues receipt · Session 2025/2026
                </p>
              </div>

              <div className="py-2.5 flex flex-col gap-1.5 text-[10px]">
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
                  <span className="font-bold text-[#15803D]">NGN 10,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Receipt no.:</span>
                  <span className="font-mono text-[#5E7165]">ENG/DUES/0048213</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A9A90]">Date paid:</span>
                  <span className="text-[#5E7165]">24 Oct 2026</span>
                </div>
              </div>

              {/* Official Paid Stamp */}
              <div className="pt-2 flex justify-center">
                <div className="px-3 py-1 rounded border-2 border-[#16A34A] text-[#16A34A] text-[9px] font-black tracking-widest uppercase rotate-[-3deg] bg-[#F0FDF4]/90 shadow-2xs">
                  PAID · FACULTY ACCOUNTS
                </div>
              </div>
            </div>
          </div>

          {/* Doc Footer */}
          <div className="h-7 px-3 bg-[#F7FAF8] border-t border-[#E2EBE5] flex items-center gap-2 text-[9.5px] text-[#8A9A90]">
            <span>🔒</span>
            <span>Viewing authenticated student document from Document Vault.</span>
          </div>
        </div>

        {/* Right: Review & Decision Panel */}
        <div
          className={`${
            isFullPage
              ? 'xl:col-span-5 2xl:col-span-4 flex flex-col gap-5'
              : 'w-[390px] shrink-0 flex flex-col gap-2.5'
          }`}
        >
          {/* Student Info Card */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-3 flex flex-col gap-2 shadow-2xs">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#16A34A] text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                CO
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-[#13241A] font-jakarta truncate leading-tight">
                  Chinedu Okafor Johnpaul
                </span>
                <span className="text-[9.5px] text-[#5E7165] font-mono leading-none mt-0.5">
                  2021/104928
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#E2EBE5] text-[9.5px]">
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
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-3 flex flex-col gap-1.5 shadow-2xs">
            <span className="text-[11px] font-bold text-[#13241A] font-jakarta">
              Verification checklist
            </span>
            <div className="flex flex-col gap-1.5 mt-1 text-[10px]">
              <label
                onClick={() => toggleCheck('nameMatric')}
                className="flex items-start gap-2 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.nameMatric}
                  readOnly
                  className="mt-0.5 w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Name & matric match student</span>
              </label>

              <label
                onClick={() => toggleCheck('session')}
                className="flex items-start gap-2 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.session}
                  readOnly
                  className="mt-0.5 w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Receipt for 2025/2026 session</span>
              </label>

              <label
                onClick={() => toggleCheck('amount')}
                className="flex items-start gap-2 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.amount}
                  readOnly
                  className="mt-0.5 w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Amount matches faculty dues</span>
              </label>

              <label
                onClick={() => toggleCheck('readable')}
                className="flex items-start gap-2 cursor-pointer text-[#33463A]"
              >
                <input
                  type="checkbox"
                  checked={checklist.readable}
                  readOnly
                  className="mt-0.5 w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
                <span className="leading-tight">Document clear and readable</span>
              </label>
            </div>
          </div>

          {/* Interactive Decision / Return Flow Card */}
          <div className="rounded-xl bg-white border border-[#E2EBE5] p-3 flex flex-col gap-2 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#13241A] font-jakarta">
                Officer decision
              </span>
              {decision === 'returned' && (
                <span className="text-[9px] font-bold text-[#DC2626]">Returned</span>
              )}
            </div>

            {/* If returned note is confirmed and form is closed */}
            {decision === 'returned' && !isReturnFormOpen && (
              <div className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex flex-col gap-2 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px] font-bold text-[#DC2626]">
                    Reason sent to Chinedu:
                  </span>
                  <span className="text-[8.5px] text-[#991B1B]">Just now</span>
                </div>
                <p className="text-[10px] text-[#7F1D1D] leading-tight italic bg-white/70 p-2 rounded border border-[#FECACA]/60">
                  &ldquo;{confirmedReturnNote || returnReason}&rdquo;
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsReturnFormOpen(true)}
                    className="flex-1 py-1 rounded text-[9.5px] font-bold border border-[#E2EBE5] bg-white text-[#5E7165] hover:bg-gray-50 cursor-pointer"
                  >
                    Edit note
                  </button>
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="flex-1 py-1 rounded text-[9.5px] font-bold bg-[#16A34A] text-white hover:bg-[#15803D] cursor-pointer"
                  >
                    Approve instead
                  </button>
                </div>
              </div>
            )}

            {/* Interactive Return Reason Form (Expanded when clicking "Return with reason") */}
            {isReturnFormOpen ? (
              <div className="flex flex-col gap-2 pt-1 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <label htmlFor="officer-return-reason" className="text-[10px] font-bold text-[#DC2626]">
                    Type correction reason for student:
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsReturnFormOpen(false)}
                    className="text-[9px] text-[#5E7165] hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {/* Quick Select Chips */}
                <div className="flex flex-wrap gap-1">
                  {QUICK_RETURN_REASONS.map((reasonChip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setReturnReason(reasonChip);
                        onShowToast('Applied quick reason');
                      }}
                      className="text-[8.5px] px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#4B5563] hover:bg-[#FEE2E2] hover:text-[#DC2626] border border-[#E5E7EB] transition-colors cursor-pointer text-left leading-tight"
                    >
                      + {reasonChip}
                    </button>
                  ))}
                </div>

                {/* Editable Textarea */}
                <textarea
                  id="officer-return-reason"
                  rows={3}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Explain why this receipt was returned and what Chinedu should do..."
                  className="w-full text-[10px] text-[#13241A] p-2 rounded-lg border border-[#DC2626]/40 focus:border-[#DC2626] focus:ring-1 focus:ring-[#DC2626] bg-[#FFFBFB] resize-none outline-none leading-relaxed font-sans"
                />

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={handleSendReturnNote}
                    className="flex-1 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[10px] font-bold transition-colors cursor-pointer shadow-2xs flex items-center justify-center gap-1"
                  >
                    <span>Send return note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsReturnFormOpen(false)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2EBE5] bg-white text-[10px] font-semibold text-[#5E7165] hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : decision !== 'returned' ? (
              /* Default Action Buttons */
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] text-[#5E7165] leading-tight">
                  Approve document to clear student for Bursary, or return with reason for correction.
                </p>
                <button
                  type="button"
                  onClick={handleApprove}
                  className={`w-full py-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 ${
                    decision === 'approved'
                      ? 'bg-[#15803D] text-white ring-2 ring-[#BBF7D0]'
                      : 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                  }`}
                >
                  <span>✓ Approve step</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsReturnFormOpen(true)}
                  className="w-full py-1.5 rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[10px] font-bold text-[#DC2626] transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>↩ Return with reason</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
