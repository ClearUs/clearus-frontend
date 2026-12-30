'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import PublicFooter from '@/components/shared/PublicFooter';
import PublicHeader from '@/components/shared/PublicHeader';
import RequestField from '@/components/request-school/RequestField';
import RequestReceived, { type SentRequest } from '@/components/request-school/RequestReceived';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = {
  schoolName: '',
  state: '',
  schoolWebsite: '',
  fullName: '',
  role: 'Student',
  email: '',
  phone: '',
  registryContact: '',
  additionalInfo: ''
};

type Values = typeof EMPTY;
type Errors = Partial<Record<keyof Values | 'consent', string>>;

function findErrors(values: Values, consent: boolean): Errors {
  const errors: Errors = {};
  if (!values.schoolName.trim()) errors.schoolName = 'Enter your school’s name.';
  if (!values.state.trim()) errors.state = 'Enter your school’s state.';
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!values.role.trim()) errors.role = 'Enter your role.';
  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!consent) errors.consent = 'Please agree to continue.';
  return errors;
}

function ErrorSummary({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      role="alert"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="rounded-xl bg-[#FEE4E2] px-4 py-3 text-[14px] font-medium leading-[17px] text-[#B42318]"
    >
      {children}
    </motion.p>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-jakarta text-[16px] font-bold leading-6">{title}</h2>
      {children}
    </section>
  );
}

const ROW = 'flex flex-col gap-4 sm:flex-row';

export default function RequestSchoolView({ school }: { school: string }) {
  const [values, setValues] = useState<Values>({ ...EMPTY, schoolName: school });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'form' | 'sending' | 'failed'>('form');
  const [sent, setSent] = useState<SentRequest | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errorCount = Object.keys(errors).length;

  const clearError = (name: keyof Errors) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== name)));

  const field = (name: keyof Values) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [name]: value }));
      if (errors[name]) clearError(name);
    }
  });

  // Takes the person to what needs attention once the message is on screen.
  useEffect(() => {
    if (status === 'failed') formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [status]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = findErrors(values, consent);
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      setStatus('form');
      const input = formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`);
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setStatus('sending');
    const request = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()])) as Values;
    try {
      const response = await fetch('/api/request-school', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...request, consent })
      });
      if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      setSent({
        schoolName: request.schoolName,
        firstName: request.fullName.split(/\s+/)[0],
        email: request.email,
        submitted: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      });
      window.scrollTo({ top: 0 });
    } catch {
      setStatus('failed');
    }
  };

  const sending = status === 'sending';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-white text-[#13241A]">
        <PublicHeader helpSubject="Help with Requesting School" />
        <main className="flex flex-1 flex-col items-center px-4 pb-16 pt-32 sm:px-6 sm:pb-20 sm:pt-46">
          {sent ? (
            <RequestReceived request={sent} />
          ) : (
            <div className="flex w-full max-w-170 flex-col items-center gap-8">
              <header className="flex max-w-140 flex-col items-center gap-2.5 text-center">
                <p className="text-[12px] font-semibold leading-[15px] text-[#15803D]">REQUEST YOUR SCHOOL</p>
                <h1 className="font-jakarta text-[28px] font-extrabold leading-9 sm:text-[34px] sm:leading-[42px]">Bring ClearUs to your school</h1>
                <p className="text-[16px] leading-6 text-[#5E7165]">
                  Tell us about your school and how to reach its Registry. We’ll contact them for you. It usually takes a few days.
                </p>
              </header>

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                aria-busy={sending}
                className="flex w-full scroll-mt-24 flex-col gap-6 rounded-[20px] border border-[#E2EBE5] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(19,36,26,0.06)] sm:px-10 sm:py-9"
              >
                {errorCount > 0 && (
                  <ErrorSummary>
                    Please fix {errorCount} {errorCount === 1 ? 'field' : 'fields'} before sending.
                  </ErrorSummary>
                )}
                {status === 'failed' && errorCount === 0 && <ErrorSummary>We couldn’t send your request. Check your connection and try again.</ErrorSummary>}

                <fieldset disabled={sending} className="flex min-w-0 flex-col gap-7">
                  <Section title="About your school">
                    <div className={ROW}>
                      <RequestField label="School name" placeholder="Covenant University" {...field('schoolName')} />
                      <RequestField label="State" placeholder="Ogun" autoComplete="address-level1" {...field('state')} />
                    </div>
                    <RequestField label="School website (optional)" type="url" placeholder="https://www.covenantuniversity.edu.ng" {...field('schoolWebsite')} />
                  </Section>
                  <Section title="About you">
                    <div className={ROW}>
                      <RequestField label="Your full name" placeholder="Adaeze Okafor" autoComplete="name" {...field('fullName')} />
                      <RequestField label="Your role" placeholder="Student" {...field('role')} />
                    </div>
                    <div className={ROW}>
                      <RequestField label="Your email" type="email" placeholder="adaeze.okafor@gmail.com" autoComplete="email" {...field('email')} />
                      <RequestField label="Phone number (optional)" type="tel" placeholder="0803 000 0000" autoComplete="tel" {...field('phone')} />
                    </div>
                  </Section>
                  <Section title="Registry contact (if you know it)">
                    <RequestField label="Registry email or phone (optional)" placeholder="registry@covenantuniversity.edu.ng" {...field('registryContact')} />
                    <RequestField label="Anything else we should know? (optional)" placeholder="Tell us how your school handles clearance today." {...field('additionalInfo')} />
                  </Section>
                </fieldset>

                <div className="flex flex-col gap-1.5">
                  <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-5 text-[#33463A]">
                    <input
                      type="checkbox"
                      name="consent"
                      checked={consent}
                      disabled={sending}
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        if (errors.consent) clearError('consent');
                      }}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#16A34A] peer-focus-visible:ring-offset-2 ${
                        consent ? 'bg-[#16A34A]' : `border bg-white ${errors.consent ? 'border-[#B42318]' : 'border-[#C9D8CE]'}`
                      }`}
                    >
                      {consent && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    I agree that ClearUs may contact my school’s Registry about bringing ClearUs to my school.
                  </label>
                  {errors.consent && (
                    <p id="consent-error" className="pl-7 text-[13px] leading-5 text-[#B42318]">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className={`h-11 rounded-xl text-[14px] font-semibold leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${
                    sending ? 'cursor-wait bg-[#E2EBE5] text-[#8A9A90]' : 'cursor-pointer bg-[#16A34A] text-white hover:bg-[#15803D]'
                  }`}
                >
                  {sending ? 'Sending request…' : 'Send request'}
                </button>
              </form>
            </div>
          )}
        </main>
        <PublicFooter />
      </div>
    </MotionConfig>
  );
}
