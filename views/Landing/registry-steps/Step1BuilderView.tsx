'use client';

import React, { useState } from 'react';

interface Step1BuilderViewProps {
  onShowToast: (msg: string) => void;
  isFullPage?: boolean;
}

interface StepItem {
  id: number;
  title: string;
  type: 'Document upload' | 'Form to fill' | 'Sign-off';
  required: boolean;
  instructions: string;
  files: string[];
  maxSize: string;
  allowVault: boolean;
}

export default function Step1BuilderView({ onShowToast, isFullPage = false }: Step1BuilderViewProps) {
  const [steps, setSteps] = useState<StepItem[]>([
    {
      id: 1,
      title: 'Upload faculty dues receipt',
      type: 'Document upload',
      required: true,
      instructions:
        'Pay your faculty dues through the Bursary’s official channel, then upload the receipt here. The Bursary officer checks it before approving this step.',
      files: ['PDF', 'JPG', 'PNG'],
      maxSize: 'Max 5 MB',
      allowVault: true,
    },
    {
      id: 2,
      title: 'Upload convocation fee receipt',
      type: 'Document upload',
      required: true,
      instructions:
        'Upload your convocation fee bank teller or online portal invoice receipt.',
      files: ['PDF', 'JPG'],
      maxSize: 'Max 5 MB',
      allowVault: true,
    },
  ]);

  const [selectedStepId, setSelectedStepId] = useState<number>(1);
  const [isSizeDropdownOpen, setIsSizeDropdownOpen] = useState(false);
  const activeStep = steps.find((s) => s.id === selectedStepId) || steps[0];

  const updateActiveStep = (partial: Partial<StepItem>) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === selectedStepId ? { ...s, ...partial } : s))
    );
  };

  const handleAddStep = () => {
    const nextId = steps.length + 1;
    const newStep: StepItem = {
      id: nextId,
      title: `Step ${nextId}: Department sign-off`,
      type: 'Document upload',
      required: true,
      instructions: 'Upload required clearance confirmation or receipt.',
      files: ['PDF', 'JPG', 'PNG'],
      maxSize: 'Max 5 MB',
      allowVault: true,
    };
    setSteps([...steps, newStep]);
    setSelectedStepId(nextId);
    onShowToast(`Step ${nextId} added to clearance`);
  };

  const toggleFileType = (ft: string) => {
    const current = activeStep.files;
    let next: string[];
    if (current.includes(ft)) {
      if (current.length === 1) {
        onShowToast('At least one file type is required');
        return;
      }
      next = current.filter((f) => f !== ft);
    } else {
      next = [...current, ft];
    }
    updateActiveStep({ files: next });
    onShowToast(`Updated accepted files: ${next.join(', ')}`);
  };

  const handleMove = (direction: 'up' | 'down') => {
    const index = steps.findIndex((s) => s.id === selectedStepId);
    if (direction === 'up' && index > 0) {
      const copy = [...steps];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      setSteps(copy);
      onShowToast(`Moved Step ${selectedStepId} up`);
    } else if (direction === 'down' && index < steps.length - 1) {
      const copy = [...steps];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      setSteps(copy);
      onShowToast(`Moved Step ${selectedStepId} down`);
    }
  };

  return (
    <div
      className={`flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none ${
        isFullPage
          ? 'px-6 xl:px-8 py-6 gap-6 w-full max-w-7xl mx-auto'
          : 'p-4 gap-3.5 min-w-[830px]'
      }`}
    >
      {/* 1. Page Header matching Figma [630:269] */}
      <div
        className={`flex items-center justify-between gap-3 border-b border-[#E2EBE5] ${
          isFullPage ? 'pb-4' : 'pb-2.5'
        }`}
      >
        <div className="flex flex-col min-w-0">
          <div className={`flex items-center gap-1.5 text-[#5E7165] ${isFullPage ? 'text-[12px]' : 'text-[10px]'}`}>
            <button
              type="button"
              onClick={() => onShowToast('Showing all school clearances')}
              className="text-[#15803D] hover:underline cursor-pointer font-bold"
            >
              ← All clearances
            </button>
            <span>/</span>
            <span className="truncate">Graduation clearance 2025/2026</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <h2
              className={`font-bold text-[#13241A] font-jakarta leading-none ${
                isFullPage ? 'text-[26px] sm:text-[28px]' : 'text-[16px]'
              }`}
            >
              Bursary Clearance
            </h2>
            <span
              className={`rounded-full bg-[#EAF7EE] text-[#15803D] font-bold ${
                isFullPage ? 'px-2.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[9.5px]'
              }`}
            >
              Draft changes
            </span>
          </div>
          <span className={`text-[#5E7165] ${isFullPage ? 'text-[13px] mt-1' : 'text-[10px] mt-0.5'}`}>
            Bursary & Student Accounts · Senior Bursar
          </span>
        </div>

        {/* Action Buttons matching Figma [630:44] */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Changes discarded')}
            className={`bg-white border border-[#E2EBE5] font-bold text-[#5E7165] hover:text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs ${
              isFullPage ? 'px-4 py-2.5 rounded-xl text-[13px]' : 'px-3 py-1.5 rounded-lg text-[10.5px]'
            }`}
          >
            Discard changes
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Draft saved successfully')}
            className={`bg-white border border-[#E2EBE5] font-bold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs ${
              isFullPage ? 'px-4 py-2.5 rounded-xl text-[13px]' : 'px-3 py-1.5 rounded-lg text-[10.5px]'
            }`}
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => onShowToast('✓ Bursary Clearance published live to students!')}
            className={`bg-[#16A34A] text-white font-bold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs ${
              isFullPage ? 'px-4 py-2.5 rounded-xl text-[13px]' : 'px-3 py-1.5 rounded-lg text-[10.5px]'
            }`}
          >
            Review & publish
          </button>
        </div>
      </div>

      {/* 2. Clearance Settings Bar matching Figma [630:46] */}
      <div
        className={`grid grid-cols-4 gap-3 bg-white border border-[#E2EBE5] shadow-2xs ${
          isFullPage ? 'p-4 rounded-2xl text-[13px]' : 'p-3 rounded-xl'
        }`}
      >
        <div className="flex flex-col">
          <span className="text-[8.5px] font-bold text-[#8A9A90] uppercase tracking-wider font-inter">
            Clearance name
          </span>
          <span className="text-[11.5px] font-bold text-[#13241A] font-jakarta truncate mt-0.5">
            Bursary Clearance
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[8.5px] font-bold text-[#8A9A90] uppercase tracking-wider font-inter">
            Assigned unit
          </span>
          <span className="text-[11.5px] font-bold text-[#13241A] font-jakarta truncate mt-0.5">
            Bursary & Student Accounts
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[8.5px] font-bold text-[#8A9A90] uppercase tracking-wider font-inter">
            Reviewing officer
          </span>
          <span className="text-[11.5px] font-bold text-[#13241A] font-jakarta truncate mt-0.5">
            Senior Bursar
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[8.5px] font-bold text-[#8A9A90] uppercase tracking-wider font-inter">
            Opens for students
          </span>
          <span className="text-[11.5px] font-bold text-[#15803D] font-jakarta truncate mt-0.5">
            Opens immediately
          </span>
        </div>
      </div>

      {/* 3. Main Two-Column Horizontal Layout */}
      <div
        className={`${
          isFullPage
            ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start flex-1 min-h-0'
            : 'flex flex-row gap-4 items-start flex-1 min-h-0'
        }`}
      >
        {/* Left Column: Step Cards List */}
        <div
          className={`${
            isFullPage
              ? 'xl:col-span-4 rounded-2xl bg-white border border-[#E2EBE5] p-5 shadow-2xs flex flex-col gap-3'
              : 'w-[320px] shrink-0 flex flex-col gap-2.5'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-bold text-[#13241A] font-jakarta">
                Steps
              </span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#E2EBE5] text-[9px] font-bold text-[#13241A]">
                {steps.length}
              </span>
            </div>
            <span className="text-[9px] text-[#5E7165]">
              Students complete in this order
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {steps.map((step, idx) => {
              const isSelected = step.id === selectedStepId;
              return (
                <div
                  key={step.id}
                  onClick={() => {
                    setSelectedStepId(step.id);
                    onShowToast(`Editing Step ${step.id}`);
                  }}
                  className={`rounded-xl p-3 border transition-all cursor-pointer flex flex-col gap-1.5 shadow-2xs ${
                    isSelected
                      ? 'bg-white border-[#16A34A] ring-1 ring-[#16A34A]/30'
                      : 'bg-white border-[#E2EBE5] hover:border-[#BBF7D0]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#EAF7EE] text-[#15803D] font-bold text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-[11.5px] font-bold text-[#13241A] font-jakarta leading-snug">
                        {step.title}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[9.5px] text-[#5E7165] pl-7">
                    <span className="px-1.5 py-0.5 rounded bg-[#F7FAF8] border border-[#E2EBE5] font-medium">
                      {step.type}
                    </span>
                    <span>·</span>
                    <span className="truncate">{step.files.join(', ')} · {step.maxSize}</span>
                  </div>

                  <div className="flex items-center gap-2 text-[8.5px] pl-7 text-[#8A9A90]">
                    <span className="text-[#15803D] font-bold">Required</span>
                    <span>·</span>
                    <span>{idx === 0 ? 'No sample file' : 'Sample attached'}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Step Button */}
          <button
            type="button"
            onClick={handleAddStep}
            className="w-full py-2 rounded-xl bg-white border border-dashed border-[#BBF7D0] hover:border-[#16A34A] hover:bg-[#F0FDF4] text-[#15803D] text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <span>+</span>
            <span>Add step</span>
          </button>

          {/* Reviewing Unit Association Card */}
          <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3 flex flex-col gap-1 shadow-2xs mt-1">
            <span className="text-[9px] font-bold text-[#15803D] uppercase tracking-wider font-inter">
              REVIEWING UNIT
            </span>
            <span className="text-[11.5px] font-bold text-[#13241A] font-jakarta">
              Bursary & Student Accounts
            </span>
            <p className="text-[10px] text-[#5E7165] leading-snug">
              Assigned reviewer: Mrs. Ngozi Eze (Senior Bursar)
            </p>
          </div>
        </div>

        {/* Right Column: Step Config Editor Form */}
        <div
          className={`${
            isFullPage
              ? 'xl:col-span-8 rounded-2xl bg-white border border-[#E2EBE5] p-6 flex flex-col gap-5 shadow-2xs'
              : 'w-[490px] shrink-0 rounded-xl bg-white border border-[#E2EBE5] p-4 flex flex-col gap-3.5 shadow-2xs'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#E2EBE5]">
            <div>
              <span className="text-[9px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
                STEP {selectedStepId} OF {steps.length}
              </span>
              <h3 className="text-[14px] font-bold text-[#13241A] font-jakarta leading-none mt-0.5">
                Edit step
              </h3>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeStep.required}
                onChange={(e) => updateActiveStep({ required: e.target.checked })}
                className="w-3.5 h-3.5 text-[#16A34A] rounded accent-[#16A34A]"
              />
              <span className="text-[10.5px] font-semibold text-[#13241A]">
                Required to finish this clearance
              </span>
            </label>
          </div>

          {/* Step Title Input */}
          <div>
            <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
              Step title
            </label>
            <input
              type="text"
              value={activeStep.title}
              onChange={(e) => updateActiveStep({ title: e.target.value })}
              className="w-full h-8 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[11.5px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white transition-colors"
            />
          </div>

          {/* Step Type Segmented Control matching Figma [630:71] */}
          <div>
            <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
              Step type
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F7FAF8] rounded-lg border border-[#E2EBE5]">
              {(['Document upload', 'Form to fill', 'Sign-off'] as const).map((t) => {
                const isSelected = activeStep.type === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updateActiveStep({ type: t })}
                    className={`py-1.5 px-2 rounded-md text-[10px] font-bold transition-all cursor-pointer text-center ${
                      isSelected
                        ? 'bg-white text-[#13241A] shadow-xs border border-[#E2EBE5]'
                        : 'text-[#5E7165] hover:text-[#13241A]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <p className="text-[9.5px] text-[#5E7165] mt-1.5 leading-snug">
              ClearUs does not take payments. Students pay outside ClearUs and upload their receipt here.
            </p>
          </div>

          {/* Instructions for Students */}
          <div>
            <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
              Instructions for students
            </label>
            <textarea
              rows={3}
              value={activeStep.instructions}
              onChange={(e) => updateActiveStep({ instructions: e.target.value })}
              className="w-full p-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[11px] font-medium text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white resize-none leading-relaxed"
            />
          </div>

          {/* Accepted Files & Max Size */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
                Accepted files
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                {['PDF', 'JPG', 'PNG'].map((ft) => {
                  const isChecked = activeStep.files.includes(ft);
                  return (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => toggleFileType(ft)}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all border cursor-pointer ${
                        isChecked
                          ? 'bg-[#EAF7EE] text-[#15803D] border-[#BBF7D0]'
                          : 'bg-white text-[#5E7165] border-[#E2EBE5] hover:bg-gray-50'
                      }`}
                    >
                      {isChecked ? `✓ ${ft}` : `+ ${ft}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
                Max file size
              </label>
              <button
                type="button"
                onClick={() => setIsSizeDropdownOpen((prev) => !prev)}
                className="w-full h-8 px-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] text-[11px] font-medium text-[#13241A] flex items-center justify-between cursor-pointer"
              >
                <span>{activeStep.maxSize}</span>
                <span className="text-[#8A9A90] text-[9px]">▼</span>
              </button>
              {isSizeDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsSizeDropdownOpen(false)}
                  />
                  <div className="absolute left-0 right-0 top-full mt-1 z-40 bg-white rounded-xl border border-[#E2EBE5] shadow-lg py-1 overflow-hidden animate-in fade-in">
                    {['Max 2 MB', 'Max 5 MB', 'Max 10 MB'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          updateActiveStep({ maxSize: sz });
                          setIsSizeDropdownOpen(false);
                          onShowToast(`File size limit: ${sz}`);
                        }}
                        className="w-full px-3 py-1.5 text-[10.5px] text-left hover:bg-[#F7FAF8] text-[#13241A] cursor-pointer"
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Sample File (Optional) Dropzone matching Figma [630:83] */}
          <div>
            <label className="block text-[10.5px] font-semibold text-[#5E7165] mb-1">
              Sample file (optional)
            </label>
            <div
              onClick={() => onShowToast('Sample receipt attached to step')}
              className="w-full h-14 rounded-lg border border-dashed border-[#BBF7D0] bg-[#F0FDF4]/50 flex items-center justify-center gap-2 cursor-pointer hover:bg-[#F0FDF4] transition-colors"
            >
              <svg className="w-4 h-4 text-[#15803D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-[10px] font-bold text-[#15803D]">
                Drop a sample file here or browse
              </span>
            </div>
          </div>

          {/* Document Vault Toggle */}
          <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#F7FAF8] border border-[#E2EBE5] cursor-pointer">
            <input
              type="checkbox"
              checked={activeStep.allowVault}
              onChange={(e) => updateActiveStep({ allowVault: e.target.checked })}
              className="w-3.5 h-3.5 text-[#16A34A] rounded accent-[#16A34A]"
            />
            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold text-[#13241A]">
                Students can attach from their vault
              </span>
              <span className="text-[9px] text-[#5E7165]">
                Students reuse verified receipts directly from their ClearUs document vault
              </span>
            </div>
          </label>

          {/* Reorder and Status Footer matching Figma [630:87] */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E2EBE5] text-[10px]">
            <span className="text-[#8A9A90] font-medium">
              Saved to draft just now
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMove('up')}
                className="px-2 py-1 rounded bg-[#F7FAF8] border border-[#E2EBE5] text-[#5E7165] hover:text-[#13241A] font-bold transition-colors cursor-pointer"
              >
                ↑ Move up
              </button>
              <button
                type="button"
                onClick={() => handleMove('down')}
                className="px-2 py-1 rounded bg-[#F7FAF8] border border-[#E2EBE5] text-[#5E7165] hover:text-[#13241A] font-bold transition-colors cursor-pointer"
              >
                ↓ Move down
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
