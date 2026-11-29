'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface RegistryStep {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

const REGISTRY_STEPS: RegistryStep[] = [
  {
    number: '01',
    title: 'Build your clearances',
    description:
      'Set the steps, the documents students upload and the unit that reviews each. Publish once every step has an officer.',
    image: '/images/registry-steps/step1.png',
    alt: 'Step 1: Build your clearances process builder interface',
  },
  {
    number: '02',
    title: 'Invite your officers',
    description:
      'One reviewing officer per unit. They get an email link to set their own password and sign in on your school’s address.',
    image: '/images/registry-steps/step2.png',
    alt: 'Step 2: Invite your officers modal and unit management',
  },
  {
    number: '03',
    title: 'Officers clear students',
    description:
      'Each officer sees only their unit’s queue. Approve a document or return it with a reason the student can fix.',
    image: '/images/registry-steps/step3.png',
    alt: 'Step 3: Review submission document viewer and approval decisions',
  },
  {
    number: '04',
    title: 'Oversee every unit',
    description:
      'See every unit, what is waiting and for how long, plus an audit log of every decision.',
    image: '/images/registry-steps/step4.png',
    alt: 'Step 4: Registry admin overview dashboard and activity log',
  },
];

export default function RegistryHowItWorksSection() {
  const [activeStep, setActiveStep] = useState<number>(0);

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
              LEFT PANEL: PRODUCT PANEL [626:9] (620x560, r=20, bg=#DCFCE7)
             ========================================================================= */}
          <div className="w-full lg:w-150 xl:w-155 shrink-0 aspect-620/560 rounded-[20px] overflow-hidden relative shadow-xs bg-[#DCFCE7]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="relative w-full h-full select-none"
              >
                <Image
                  src={REGISTRY_STEPS[activeStep].image}
                  alt={REGISTRY_STEPS[activeStep].alt}
                  fill
                  priority
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 620px"
                />
              </motion.div>
            </AnimatePresence>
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
                  onClick={() => setActiveStep(index)}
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
