'use client';

import React, { useState } from 'react';

interface Step1BuilderViewProps {
  onShowToast: (msg: string) => void;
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

export default function Step1BuilderView({ onShowToast }: Step1BuilderViewProps) {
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

  return (
    <div className="flex-1 flex flex-col bg-[#F7FAF8] overflow-y-auto text-[#13241A] select-none p-2.5 sm:p-3 gap-2">
      {/* Breadcrumb & Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1 text-[7px] text-[#5E7165]">
            <button
              type="button"
              onClick={() => onShowToast('Showing all school clearances')}
              className="text-[#15803D] hover:underline cursor-pointer"
            >
              ← All clearances
            </button>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <h2 className="text-[11px] sm:text-[12px] font-bold text-[#13241A] font-jakarta leading-none truncate">
              Bursary Clearance
            </h2>
            <span className="px-1.5 py-0.2 rounded-full bg-[#FEF3C7] text-[#B45309] text-[6.5px] font-bold">
              Draft changes
            </span>
          </div>
          <p className="text-[6.5px] text-[#5E7165] mt-0.5">
            Bursary & Student Accounts · Senior Bursar
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onShowToast('Changes saved to draft')}
            className="px-2 py-1 rounded bg-white border border-[#E2EBE5] text-[7px] font-semibold text-[#13241A] hover:bg-[#F0FDF4] transition-colors cursor-pointer shadow-2xs"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Clearance published for 2025/2026!')}
            className="px-2 py-1 rounded bg-[#16A34A] text-white text-[7px] font-semibold hover:bg-[#15803D] transition-colors cursor-pointer shadow-2xs"
          >
            Review & publish
          </button>
        </div>
      </div>

      {/* Clearance Settings Strip */}
      <div className="rounded-lg bg-white border border-[#E2EBE5] px-2 py-1 flex items-center justify-between text-[7px] shadow-2xs">
        <div className="flex items-center gap-3">
          <div>
            <span className="text-[#8A9A90]">Assigned unit: </span>
            <span className="font-semibold text-[#13241A]">Bursary & Student Accounts</span>
          </div>
          <div className="hidden sm:block">
            <span className="text-[#8A9A90]">Reviewing officer: </span>
            <span className="font-semibold text-[#13241A]">Senior Bursar</span>
          </div>
        </div>
        <span className="text-[#15803D] font-medium">Opens immediately</span>
      </div>

      {/* Main Builder Grid: Steps Column (left) + Step Inspector (right) */}
      <div className="flex flex-col sm:flex-row gap-2 flex-1 min-h-0">
        {/* Left Column: Steps List */}
        <div className="w-full sm:w-44 shrink-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[7.5px] font-bold text-[#13241A] font-jakarta">
              Steps ({steps.length})
            </span>
            <span className="text-[6px] text-[#8A9A90]">Ordered flow</span>
          </div>

          <div className="flex flex-col gap-1">
            {steps.map((st, idx) => {
              const isSelected = st.id === selectedStepId;
              return (
                <div
                  key={st.id}
                  onClick={() => setSelectedStepId(st.id)}
                  className={`p-1.5 rounded-lg border text-left cursor-pointer transition-all shadow-2xs ${
                    isSelected
                      ? 'bg-white border-[#16A34A] ring-1 ring-[#16A34A]/50'
                      : 'bg-[#FDFEFE] border-[#E2EBE5] hover:border-[#BBF7D0]'
                  }`}
                >
                  <div className="flex items-start gap-1.5">
                    <div
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[6.5px] font-bold shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#F0FDF4] text-[#15803D]'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[7.5px] font-bold text-[#13241A] truncate leading-tight">
                        {st.title}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5 text-[6px] text-[#5E7165]">
                        <span>{st.type}</span>
                        <span>·</span>
                        <span className="text-[#15803D]">Required</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleAddStep}
              className="w-full py-1.5 rounded-lg border border-dashed border-[#BBF7D0] bg-[#F0FDF4]/50 hover:bg-[#F0FDF4] text-[7.5px] font-bold text-[#15803D] flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <span>+ Add step</span>
            </button>
          </div>
        </div>

        {/* Right Column: Step Inspector */}
        <div className="flex-1 rounded-xl bg-white border border-[#E2EBE5] p-2 sm:p-2.5 flex flex-col justify-between gap-1.5 shadow-2xs overflow-y-auto">
          <div className="flex flex-col gap-1.5">
            {/* Inspector Header */}
            <div className="flex items-center justify-between pb-1 border-b border-[#E2EBE5]">
              <span className="text-[6.5px] font-bold text-[#15803D] tracking-wider uppercase font-inter">
                STEP {selectedStepId} OF {steps.length} · EDIT STEP
              </span>
              <span className="text-[6.5px] text-[#8A9A90]">Auto-saved</span>
            </div>

            {/* Step Title Input */}
            <div>
              <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                Step title
              </label>
              <input
                type="text"
                value={activeStep.title}
                onChange={(e) => updateActiveStep({ title: e.target.value })}
                className="w-full h-6 px-1.5 rounded-md bg-[#F7FAF8] border border-[#E2EBE5] text-[7.5px] font-bold text-[#13241A] focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>

            {/* Step Type Segmented */}
            <div>
              <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                Step type
              </label>
              <div className="grid grid-cols-3 gap-1 bg-[#F7FAF8] p-0.5 rounded-md border border-[#E2EBE5]">
                {(['Document upload', 'Form to fill', 'Sign-off'] as const).map(
                  (tp) => {
                    const isTypeActive = activeStep.type === tp;
                    return (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => {
                          updateActiveStep({ type: tp });
                          onShowToast(`Type changed to: ${tp}`);
                        }}
                        className={`py-0.5 rounded text-[6.5px] font-semibold transition-all cursor-pointer ${
                          isTypeActive
                            ? 'bg-white text-[#15803D] shadow-2xs'
                            : 'text-[#5E7165] hover:text-[#13241A]'
                        }`}
                      >
                        {tp}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* ClearUs Payments Note */}
            <div className="rounded-md bg-[#F0FDF4] border border-[#BBF7D0] p-1.5 flex items-start gap-1">
              <span className="text-[#15803D] text-[8px] font-bold leading-none mt-0.5">ℹ</span>
              <p className="text-[6px] text-[#5E7165] leading-tight">
                ClearUs does not take payments. Students pay outside ClearUs and upload their receipt here.
              </p>
            </div>

            {/* Instructions Input */}
            <div>
              <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                Instructions for students
              </label>
              <textarea
                rows={2}
                value={activeStep.instructions}
                onChange={(e) => updateActiveStep({ instructions: e.target.value })}
                className="w-full p-1.5 rounded-md bg-[#F7FAF8] border border-[#E2EBE5] text-[6.5px] text-[#33463A] focus:outline-none focus:border-[#16A34A] focus:bg-white resize-none"
              />
            </div>

            {/* Accepted Files */}
            <div>
              <label className="block text-[6.5px] font-semibold text-[#5E7165] mb-0.5">
                Accepted files
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {['PDF', 'JPG', 'PNG'].map((ft) => {
                  const isChecked = activeStep.files.includes(ft);
                  return (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => toggleFileType(ft)}
                      className={`px-1.5 py-0.5 rounded text-[6.5px] font-bold border flex items-center gap-0.5 cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-[#EAF7EE] border-[#BBF7D0] text-[#15803D]'
                          : 'bg-[#F7FAF8] border-[#E2EBE5] text-[#8A9A90]'
                      }`}
                    >
                      <span>{ft}</span>
                      <span>{isChecked ? '✕' : '+'}</span>
                    </button>
                  );
                })}
                {/* Headless Size Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsSizeDropdownOpen((prev) => !prev)}
                    className="px-1.5 py-0.5 rounded text-[6.5px] font-semibold bg-[#F7FAF8] hover:bg-white border border-[#E2EBE5] text-[#5E7165] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>{activeStep.maxSize}</span>
                    <span className="text-[6px]">▾</span>
                  </button>

                  {isSizeDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsSizeDropdownOpen(false)}
                      />
                      <div className="absolute left-0 top-full mt-1 z-50 bg-white rounded-md border border-[#E2EBE5] shadow-md py-0.5 overflow-hidden w-20 animate-in fade-in zoom-in-95 duration-100">
                        {['Max 2 MB', 'Max 5 MB', 'Max 10 MB'].map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              updateActiveStep({ maxSize: sz });
                              setIsSizeDropdownOpen(false);
                              onShowToast(`File limit set to ${sz}`);
                            }}
                            className={`w-full px-1.5 py-1 text-[6.5px] text-left block cursor-pointer transition-colors ${
                              activeStep.maxSize === sz
                                ? 'bg-[#EAF7EE] text-[#15803D] font-bold'
                                : 'text-[#33463A] hover:bg-[#F7FAF8]'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-col gap-1 pt-1 border-t border-[#E2EBE5]">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[6.5px] font-medium text-[#33463A]">
                  Required to finish this clearance
                </span>
                <input
                  type="checkbox"
                  checked={activeStep.required}
                  onChange={(e) => updateActiveStep({ required: e.target.checked })}
                  className="w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[6.5px] font-medium text-[#33463A]">
                  Students can attach from their vault
                </span>
                <input
                  type="checkbox"
                  checked={activeStep.allowVault}
                  onChange={(e) => updateActiveStep({ allowVault: e.target.checked })}
                  className="w-3 h-3 text-[#16A34A] rounded accent-[#16A34A]"
                />
              </label>
            </div>
          </div>

          {/* Inspector Footer */}
          <div className="pt-1 border-t border-[#E2EBE5] flex items-center justify-between text-[6px] text-[#8A9A90]">
            <span>Saved to draft just now</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onShowToast('Step moved up')}
                className="hover:text-[#13241A] cursor-pointer"
              >
                ↑ Move up
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => onShowToast('Step moved down')}
                className="hover:text-[#13241A] cursor-pointer"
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
