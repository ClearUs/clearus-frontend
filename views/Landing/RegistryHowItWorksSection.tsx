'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RegistrySidebar from './registry-steps/RegistrySidebar';
import RegistryTopBar from './registry-steps/RegistryTopBar';
import Step1BuilderView from './registry-steps/Step1BuilderView';
import Step2OfficersView from './registry-steps/Step2OfficersView';
import Step3ReviewView from './registry-steps/Step3ReviewView';
import Step4DashboardView from './registry-steps/Step4DashboardView';

interface RegistryStep {
  number: string;
  title: string;
  description: string;
  navId: 'builder' | 'units' | 'queue' | 'dashboard';
  placeholder: string;
}

const REGISTRY_STEPS: RegistryStep[] = [
  {
    number: '01',
    title: 'Build your clearances',
    description:
      'Set the steps, the documents students upload and the unit that reviews each. Publish once every step has an officer.',
    navId: 'builder',
    placeholder: 'Search clearances or steps',
  },
  {
    number: '02',
    title: 'Invite your officers',
    description:
      'One reviewing officer per unit. They get an email link to set their own password and sign in on your school’s address.',
    navId: 'units',
    placeholder: 'Search units or officers',
  },
  {
    number: '03',
    title: 'Officers clear students',
    description:
      'Each officer sees only their unit’s queue. Approve a document or return it with a reason the student can fix.',
    navId: 'queue',
    placeholder: 'Search queue submissions',
  },
  {
    number: '04',
    title: 'Oversee every unit',
    description:
      'See every unit, what is waiting and for how long, plus an audit log of every decision.',
    navId: 'dashboard',
    placeholder: 'Search clearances, units or audit',
  },
];

export default function RegistryHowItWorksSection() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const currentStepMeta = REGISTRY_STEPS[activeStep];

  return (
    <section
      id="registry-how-it-works"
      className="w-full bg-white py-16 sm:py-20 lg:py-24 border-t border-[#E2EBE5]/60 overflow-hidden scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="w-full max-w-312 mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading matching Figma [626:3] */}
        <div className="max-w-205 mx-auto text-center mb-12 sm:mb-16 flex flex-col items-center gap-3.5 sm:gap-4">
          {/* Eyebrow [626:4] */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0]">
            <span
              className="text-[12px] font-semibold text-[#15803D] tracking-[0.72px] uppercase"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              For registry offices
            </span>
          </div>

          {/* Title [626:6] */}
          <h2 className="text-[30px] sm:text-[38px] lg:text-[44px] font-bold text-[#13241A] font-jakarta leading-[1.18] tracking-[-0.66px]">
            Set up once. Clear students in minutes.
          </h2>

          {/* Subtitle [626:7] */}
          <p
            className="text-[15px] sm:text-[17px] text-[#5E7165] leading-6.5 max-w-2xl"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Four steps for registry and clearance offices. Every decision stays on record.
          </p>
        </div>

        {/* How row matching Figma [626:8] & Component Set [630:160] */}
        <div className="max-w-300 mx-auto flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-6 lg:gap-8">
          {/* =========================================================================
              LEFT PANEL: REAL INTERACTIVE PRODUCT PANEL [626:9] (620x560, r=20, bg=#DCFCE7)
             ========================================================================= */}
          <div className="w-full lg:w-155 xl:w-160 h-[560px] sm:h-[600px] lg:h-[630px] rounded-[24px] bg-[#DCFCE7] p-2.5 sm:p-3.5 lg:p-4 flex items-stretch justify-center relative shadow-xs overflow-hidden shrink-0">
            {/* Step Page Window [626:10] with horizontal and vertical scrolling to prevent any squashing */}
            <div className="w-full h-full rounded-2xl bg-white border border-[#E2EBE5] shadow-xs overflow-x-auto overflow-y-auto relative select-none">
              {/* Inner live dashboard with intrinsic desktop width to ensure full layout fidelity and horizontal scrolling */}
              <div className="min-w-[1030px] w-full min-h-[560px] h-full flex flex-row">
                {/* Real Sidebar matching Figma Frame 88/79/58 - Always visible with full horizontal scroll */}
                <RegistrySidebar
                  activeNav={currentStepMeta.navId}
                  isOfficerMode={activeStep === 2}
                  onNavClick={(nav) => {
                    if (nav === 'builder') setActiveStep(0);
                    else if (nav === 'units') setActiveStep(1);
                    else if (nav === 'queue') setActiveStep(2);
                    else if (nav === 'dashboard') setActiveStep(3);
                  }}
                  onShowToast={showToast}
                />

                {/* Main Content Pane */}
                <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                  <RegistryTopBar
                    placeholder={currentStepMeta.placeholder}
                    onShowToast={showToast}
                  />

                  {/* Animated Interactive Step Views */}
                  <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto relative">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStep}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        className="flex-1 flex flex-col min-w-0 h-full"
                      >
                        {activeStep === 0 && <Step1BuilderView onShowToast={showToast} />}
                        {activeStep === 1 && <Step2OfficersView onShowToast={showToast} />}
                        {activeStep === 2 && <Step3ReviewView onShowToast={showToast} />}
                        {activeStep === 3 && <Step4DashboardView onShowToast={showToast} />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Floating Toast Notification inside Mockup */}
              <AnimatePresence>
                {toastMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-3 right-3 z-40 bg-[#13241A]/95 text-white text-[11px] font-medium py-1.5 px-3 rounded-lg shadow-lg flex items-center gap-2 backdrop-blur-xs border border-white/10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                    <span>{toastMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* =========================================================================
              RIGHT PANEL: STEPS [626:307] (556px, gap=12)
             ========================================================================= */}
          <div
            role="tablist"
            aria-label="Registry workflow steps"
            className="w-full lg:max-w-139 flex flex-col gap-3 justify-center"
          >
            {REGISTRY_STEPS.map((step, index) => {
              const isActive = activeStep === index;
              return (
                <button
                  key={step.number}
                  type="button"
                  role="tab"
                  id={`registry-step-tab-${index}`}
                  aria-selected={isActive}
                  aria-controls={`registry-step-panel-${index}`}
                  onClick={() => {
                    setActiveStep(index);
                    showToast(`Loaded ${step.title}`);
                  }}
                  className={`w-full rounded-2xl p-5 sm:p-6 flex items-start gap-4 text-left transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-white border border-[#16A34A] ring-1 ring-[#16A34A] shadow-xs'
                      : 'bg-white border border-[#E2EBE5] hover:border-[#BBF7D0] hover:bg-[#FDFEFE]'
                  }`}
                >
                  {/* Step Number Circle */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold font-jakarta text-[14px] transition-colors duration-300 ${
                      isActive
                        ? 'bg-[#16A34A] text-white shadow-xs'
                        : 'bg-[#F0FDF4] text-[#15803D]'
                    }`}
                  >
                    {step.number}
                  </div>

                  {/* Step Body */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[17px] sm:text-[19px] font-bold text-[#13241A] font-jakarta leading-snug mb-1">
                      {step.title}
                    </h3>
                    <p
                      className="text-[13.5px] sm:text-[15px] text-[#5E7165] leading-5.5 sm:leading-[22px]"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
