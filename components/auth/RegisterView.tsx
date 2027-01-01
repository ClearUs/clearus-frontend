'use client';

import React, { Fragment, useId, useState } from 'react';
import OtpInput from '@/components/auth/OtpInput';
import { EMPTY_CODE, ResendLine } from '@/components/auth/TwoFactorView';
import {
  AuthAlert,
  AuthButton,
  AuthButtonLink,
  AuthCard,
  AuthCheckbox,
  AuthField,
  AuthHeading,
  AuthLink,
  AuthMark,
  AuthTip,
  HelpLine,
  Labelled,
  Requirements,
  Strength,
  supportEmail,
  useCountdown,
} from '@/components/auth/AuthUI';
import { isSchoolEmail, useRegistrationOptions } from '@/components/auth/useRegistrationOptions';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { cx, FOCUS } from '@/components/dashboard/student/shared/StudentUI';
import CustomSelect, { type OptionGroup } from '@/components/shared/CustomSelect';
import { authPath, studentDomain, type RegisterPreview } from '@/lib/authPaths';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { PASSWORD_RULES, isStrongPassword } from '@/lib/password';
import { postJson } from '@/lib/postJson';

type Method = 'email' | 'matric';
type Step = 'start' | 'verify' | 'details' | 'password' | 'complete' | 'email-taken' | 'matric-taken';

/** What the Registry holds for a matric number. */
interface StudentRecord {
  full_name: string;
  department: string;
  level: string;
}

/**
 * The API creates the account first and emails the code after, so for real
 * accounts the email is confirmed last. Demo mode keeps the order in the design.
 */
const CODE_LAST = !TEMPORARY_PRESENTATION_DEMO_MODE;

const STEPS: Record<Method, { step: Step; label: string }[]> = {
  email: CODE_LAST
    ? [
        { step: 'start', label: 'Email' },
        { step: 'details', label: 'Details' },
        { step: 'password', label: 'Password' },
        { step: 'verify', label: 'Verify' },
      ]
    : [
        { step: 'start', label: 'Email' },
        { step: 'verify', label: 'Verify' },
        { step: 'details', label: 'Details' },
        { step: 'password', label: 'Password' },
      ],
  matric: [
    { step: 'start', label: 'Verify' },
    { step: 'details', label: 'Details' },
    { step: 'password', label: 'Password' },
    { step: 'verify', label: 'Email' },
  ],
};

function Stepper({ method, step }: { method: Method; step: Step }) {
  const steps = STEPS[method];
  const current = steps.findIndex((item) => item.step === step);
  return (
    <ol className="flex items-center gap-2 sm:gap-2.5">
      {steps.map(({ label }, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <Fragment key={label}>
            {index > 0 && <li aria-hidden="true" className={cx('h-0.5 min-w-2 flex-1 rounded-full transition-colors', index <= current ? 'bg-[#16A34A]' : 'bg-[#E2EBE5]')} />}
            <li aria-current={active ? 'step' : undefined} className="flex shrink-0 items-center gap-2">
              <span
                className={cx(
                  'flex h-[26px] w-[26px] items-center justify-center rounded-full text-[12px] font-semibold leading-4 transition-colors',
                  done ? 'bg-[#16A34A] text-white' : active ? 'border-2 border-[#16A34A] bg-[#F0FDF4] text-[#15803D]' : 'border-2 border-[#C9D8CE] bg-[#F7FBF8] text-[#8A9A90]'
                )}
              >
                {done ? <Icon name="check" size={13} /> : index + 1}
              </span>
              <span className={cx('text-[13px] leading-5', active ? 'text-[#13241A]' : 'max-sm:sr-only', done && 'text-[#15803D]', !done && !active && 'text-[#8A9A90]')}>{label}</span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

function Select({ label, error, value, ...props }: { label: string; error?: string; value: string; onChange: (value: string) => void; placeholder: string; options?: { value: string; label: string }[]; groups?: OptionGroup[] }) {
  const id = useId();
  return (
    <Labelled id={id} label={label} error={error}>
      <CustomSelect id={id} invalid={Boolean(error)} value={value} {...props} />
    </Labelled>
  );
}

function BackAndNext({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 *:last:flex-1">
      <AuthButton variant="outline" className="w-[76px]" onClick={onBack}>
        Back
      </AuthButton>
      {children}
    </div>
  );
}

interface RegisterViewProps {
  institutionCode: string;
  institutionName: string;
  /** Demo mode only: opens one of the later screens with sample details. */
  preview?: RegisterPreview;
  /** `signedIn` is false when the account exists but the student still has to sign in. */
  onComplete: (signedIn: boolean) => void;
}

export default function RegisterView({ institutionCode, institutionName: school, preview, onComplete }: RegisterViewProps) {
  const { domains, departments, levels } = useRegistrationOptions(institutionCode, school);
  const ending = studentDomain(domains);

  const [method, setMethod] = useState<Method>('email');
  const [step, setStep] = useState<Step>(preview ?? 'start');
  const [email, setEmail] = useState(preview ? `chinedu.okonkwo@${ending}` : '');
  const [matric, setMatric] = useState(preview ? '2021/104928' : '');
  const [record, setRecord] = useState<StudentRecord | null>(null);
  const [fullName, setFullName] = useState(preview ? 'Chinedu Okonkwo' : '');
  const [unitId, setUnitId] = useState('');
  const [level, setLevel] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [digits, setDigits] = useState(EMPTY_CODE);

  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [startError, setStartError] = useState<'not-school' | 'not-found' | null>(null);
  const [wait, restartWait] = useCountdown(60);

  // `created` is the account already saved, so going back and forth does not create it twice.
  const [created, setCreated] = useState('');
  const codeLast = CODE_LAST || method === 'matric';
  /** Where the Registry says a listed student's email is, partly hidden. */
  const [knownEmail, setKnownEmail] = useState('');
  const [signedIn, setSignedIn] = useState(true);

  const units = departments.flatMap((group) => group.options);
  const go = (next: Step) => {
    setTried(false);
    setFailure('');
    setStartError(null);
    setDigits(EMPTY_CODE);
    setStep(next);
  };
  const choose = (next: Method) => {
    setMethod(next);
    setRecord(null);
    setKnownEmail('');
    go('start');
  };

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailError = !email.trim() ? 'Enter your school email address.' : !validEmail ? `Enter a full email address, like yourname@${ending}.` : !isSchoolEmail(email, domains) ? `Use your school email, ending in @${ending}.` : undefined;

  const sendCode = async () => {
    const { ok, data } = await postJson('/api/auth/request-code', { email: email.trim(), institution: institutionCode, purpose: 'registration' });
    if (ok) restartWait();
    else setFailure(data.detail || 'We could not send the code. Please try again.');
    return ok;
  };

  /* ─── Submitting each step ─── */

  const start = async () => {
    if (busy) return;
    setTried(true);
    setFailure('');
    setStartError(null);
    const byEmail = method === 'email';
    if (byEmail ? !validEmail : !matric.trim()) return;
    if (byEmail && emailError) return setStartError('not-school');
    setBusy(true);
    const identifier = byEmail ? email.trim() : matric.trim();
    const { ok, data } = await postJson('/api/auth/register/check', { identifier, method: byEmail ? 'school-email' : 'matric', institution: institutionCode });
    const sent = ok && !codeLast ? await sendCode() : ok;
    setBusy(false);
    if (!ok) {
      if (data.code === 'not_school_email') setStartError('not-school');
      else if (data.code === 'matric_not_found' || data.code === 'not_on_list') setStartError('not-found');
      else if (data.code === 'email_exists') go('email-taken');
      else if (data.code === 'already_registered') go(byEmail ? 'email-taken' : 'matric-taken');
      else setFailure(data.detail || 'We could not check this. Please try again.');
      return;
    }
    if (!sent) return;
    if (!codeLast) return go('verify');
    setKnownEmail(typeof data.masked_email === 'string' ? data.masked_email : '');
    const found = data.student as StudentRecord | undefined;
    setRecord(found ?? null);
    if (found) {
      setFullName(found.full_name);
      setLevel(found.level);
      setUnitId(units.find((unit) => unit.label === found.department)?.value ?? '');
    }
    go('details');
  };

  const verify = async (code: string) => {
    if (busy || code.length < 6) return;
    setBusy(true);
    setFailure('');
    const { ok, data } = await postJson('/api/auth/register/verify', { email: email.trim(), code, phone: phone.trim() || undefined, institution: institutionCode });
    setBusy(false);
    if (!ok) return setFailure(data.detail || 'That code is incorrect.');
    setSignedIn(Boolean(data.simulated || data.signedIn));
    go(codeLast ? 'complete' : 'details');
  };

  const needsPhone = method === 'matric';
  // The API needs a matric number for every student.
  const needsMatric = CODE_LAST && method === 'email';
  const phoneError = needsPhone && phone.replace(/\D/g, '').length < 10 ? 'Enter your phone number.' : undefined;
  const saveDetails = () => {
    setTried(true);
    if (!fullName.trim().includes(' ') || (!record && (!unitId || !level)) || (needsPhone && (emailError || phoneError)) || (needsMatric && !matric.trim())) return;
    go('password');
  };

  const createAccount = async () => {
    if (busy) return;
    setTried(true);
    if (!isStrongPassword(password) || confirm !== password || !agreed) return;
    const account = `${email.trim()} ${password}`;
    if (created === account) return go(codeLast ? 'verify' : 'complete');
    setBusy(true);
    setFailure('');
    const { ok, data } = await postJson('/api/auth/register/complete', {
      email: email.trim(),
      matric: matric.trim(),
      full_name: fullName.trim(),
      academic_unit_id: unitId || undefined,
      level: level.replace(/\D/g, ''),
      password,
      institution: institutionCode,
    });
    setBusy(false);
    if (!ok) return setFailure(data.detail || 'Your account was not created. Please try again.');
    setCreated(account);
    restartWait();
    go(codeLast ? 'verify' : 'complete');
  };

  /* ─── Screens ─── */

  if (step === 'complete') {
    return (
      <AuthCard key={step} width={456} gap={22}>
        <AuthMark icon="success" />
        <AuthHeading title="Your account is ready">Welcome to ClearUs, {fullName.trim().split(/\s+/)[0]}. You can now start your final-year clearance.</AuthHeading>
        <AuthTip>Start with the Library step. Have your library clearance slip ready to upload.</AuthTip>
        <AuthButton arrow onClick={() => onComplete(signedIn)}>
          {signedIn ? 'Go to my dashboard' : 'Continue to sign in'}
        </AuthButton>
      </AuthCard>
    );
  }

  if (step === 'email-taken' || step === 'matric-taken') {
    const byEmail = step === 'email-taken';
    return (
      <AuthCard key={step} width={456} gap={22}>
        <AuthMark icon={byEmail ? 'mail' : 'user'} />
        <AuthHeading title={byEmail ? 'This email already has an account' : 'You already have an account'}>
          {byEmail ? `${email.trim()} is already registered.` : `The matric number ${matric.trim()} is already registered.`} Sign in, or reset your password if you have forgotten it.
        </AuthHeading>
        <div className="flex flex-col gap-3">
          <AuthButtonLink href={authPath(institutionCode)}>Sign in instead</AuthButtonLink>
          <AuthButtonLink variant="outline" href={`${authPath(institutionCode)}?view=forgot`}>
            Reset my password
          </AuthButtonLink>
        </div>
        <HelpLine question={byEmail ? 'Not your email?' : 'Not your matric number?'}>
          {byEmail ? (
            <AuthLink
              onClick={() => {
                setEmail('');
                choose('email');
              }}
            >
              Use a different email
            </AuthLink>
          ) : (
            <AuthLink href={supportEmail('My matric number is already registered')}>Contact the Registry</AuthLink>
          )}
        </HelpLine>
      </AuthCard>
    );
  }

  if (step === 'start') {
    const byEmail = method === 'email';
    const fieldError = byEmail
      ? tried
        ? (startError ? `Use your school email, ending in @${ending}.` : validEmail ? undefined : emailError)
        : undefined
      : tried && !matric.trim()
        ? 'Enter your matric number.'
        : startError
          ? /\/(?!\d{6}$)[^/]*$/.test(matric.trim())
            ? 'Matric numbers have 6 digits after the slash.'
            : 'Check this and try again.'
          : undefined;
    return (
      <AuthCard key={method} width={byEmail || startError ? 456 : 465} gap={22} onSubmit={start}>
        <Stepper method={method} step={step} />
        <AuthHeading title="Create your account">{byEmail ? `Use your school email. It proves you are a ${school} student.` : `First, let us find you in the ${school} student records.`}</AuthHeading>
        <div role="group" aria-label="How to register" className="flex h-[54px] gap-1 rounded-xl border border-[#E2EBE5] bg-[#F7FBF8] p-1">
          {(['email', 'matric'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={method === option}
              onClick={() => method !== option && choose(option)}
              className={cx('flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[9px] border text-[14px] font-medium leading-[22px] transition-colors', FOCUS, method === option ? 'border-[#E2EBE5] bg-white text-[#15803D]' : 'border-transparent text-[#5E7165] hover:text-[#13241A]')}
            >
              <Icon name={option === 'email' ? 'mail' : 'user'} size={16} className="max-[359px]:hidden" />
              <span className="truncate">{option === 'email' ? 'School email' : 'Matric number'}</span>
            </button>
          ))}
        </div>
        {startError === 'not-school' && <AuthAlert small>That is not a {school} school email. Personal emails such as Gmail or Yahoo cannot be used to register.</AuthAlert>}
        {startError === 'not-found' && <AuthAlert>We could not find this {byEmail ? 'email' : 'matric number'} in the {school} records. Check it and try again, or contact the Registry.</AuthAlert>}
        {byEmail ? (
          <AuthField label="School email" icon="mail" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder={`yourname@${ending}`} value={email} error={fieldError} onChange={setEmail} />
        ) : (
          <AuthField label="Matric number" icon="user" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="e.g. 2021/104928" value={matric} error={fieldError} onChange={setMatric} />
        )}
        {!startError && <AuthTip small>{byEmail ? `Only emails ending in @${ending} can be used. We will send a code to confirm it is yours.` : 'We match these details with the Academic Registry. Only students on the school list can register.'}</AuthTip>}
        {failure && <AuthAlert>{failure}</AuthAlert>}
        <AuthButton type="submit" arrow busy={busy && (codeLast ? 'Checking…' : 'Sending…')}>
          {codeLast ? 'Continue' : 'Send verification code'}
        </AuthButton>
        {byEmail && (
          <HelpLine question="No school email yet?">
            <AuthLink onClick={() => choose('matric')}>Register with matric number</AuthLink>
          </HelpLine>
        )}
        {startError === 'not-found' && (
          <HelpLine question="Still stuck?">
            <AuthLink href={supportEmail(byEmail ? 'My email was not found' : 'My matric number was not found')}>Contact the Academic Registry</AuthLink>
          </HelpLine>
        )}
      </AuthCard>
    );
  }

  if (step === 'verify') {
    const code = digits.join('');
    return (
      <AuthCard key={step} width={464} gap={22} onSubmit={() => verify(code)}>
        <Stepper method={method} step={step} />
        <AuthHeading title="Verify your email">Enter the 6-digit code we sent to {email.trim()}.</AuthHeading>
        <OtpInput
          value={digits}
          disabled={busy}
          error={Boolean(failure)}
          onChange={(next) => {
            setDigits(next);
            if (next.every(Boolean)) verify(next.join(''));
          }}
        />
        {failure && <AuthAlert>{failure}</AuthAlert>}
        <BackAndNext onBack={() => go(codeLast ? 'password' : 'start')}>
          <AuthButton type="submit" disabled={code.length < 6} busy={busy && 'Checking…'}>
            {codeLast ? 'Verify and finish' : 'Verify email'}
          </AuthButton>
        </BackAndNext>
        <ResendLine
          left={wait}
          onResend={() => {
            setFailure('');
            setDigits(EMPTY_CODE);
            sendCode();
          }}
        />
        <HelpLine>
          {/* A real account already exists under this address, so only support can change it. */}
          {CODE_LAST ? <AuthLink href={supportEmail('Change my registration email')}>Contact support</AuthLink> : <AuthLink onClick={() => go(method === 'matric' ? 'details' : 'start')}>Change email address</AuthLink>}
        </HelpLine>
      </AuthCard>
    );
  }

  if (step === 'details') {
    const nameError = tried && !fullName.trim().includes(' ') ? 'Enter your first and last name.' : undefined;
    const contact = needsPhone && (
      <>
        <AuthField label="Email address" icon="mail" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder={knownEmail || `yourname@${ending}`} value={email} error={tried ? emailError : undefined} onChange={setEmail} />
        <AuthField label="Phone number" icon="user" type="tel" autoComplete="tel" placeholder="e.g. +234 803 555 0142" value={phone} error={tried ? phoneError : undefined} onChange={setPhone} />
      </>
    );
    return (
      <AuthCard key={step} width={456} gap={22} onSubmit={saveDetails}>
        <div className={method === 'email' ? 'max-w-[440px]' : undefined}>
          <Stepper method={method} step={step} />
        </div>
        <AuthHeading title={record ? 'Confirm your details' : 'Tell us about you'}>{record ? 'We found your record. Check it is correct, then add your contact details.' : 'This is how you will appear on your clearance.'}</AuthHeading>
        {record ? (
          <div className="flex flex-col gap-3.5">
            <AuthField label="Full name" locked value={record.full_name} />
            <div className="grid gap-3 sm:grid-cols-2">
              <AuthField label="Department" locked value={record.department} />
              <AuthField label="Level" locked value={record.level} />
            </div>
            {contact}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <AuthField label="Full name" icon="user" autoComplete="name" placeholder="e.g. Chinedu Okonkwo" value={fullName} error={nameError} onChange={setFullName} />
            {needsMatric && <AuthField label="Matric number" icon="user" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="e.g. 2021/104928" value={matric} error={tried && !matric.trim() ? 'Enter your matric number.' : undefined} onChange={setMatric} />}
            <Select label="Department" placeholder={departments.length ? 'Select your department' : 'No departments available yet'} groups={departments} value={unitId} error={tried && !unitId ? 'Select your department.' : undefined} onChange={setUnitId} />
            <Select label="Level" placeholder="Select your level" options={levels.map((item) => ({ value: item, label: item }))} value={level} error={tried && !level ? 'Select your level.' : undefined} onChange={setLevel} />
            {contact}
          </div>
        )}
        {record ? (
          <AuthTip small icon="lock">
            Locked fields come from the Registry. Contact them if anything is wrong.
          </AuthTip>
        ) : (
          <AuthTip small icon="alert">
            Your department and level cannot be changed after you register. Please check them carefully.
          </AuthTip>
        )}
        <BackAndNext onBack={() => go('start')}>
          <AuthButton type="submit" arrow>
            Continue
          </AuthButton>
        </BackAndNext>
      </AuthCard>
    );
  }

  const rules = [...['8+ characters', 'A number', 'A symbol'].map((label, index) => ({ label, met: PASSWORD_RULES[index].test(password) })), { label: 'Passwords match', met: password !== '' && confirm === password }];
  return (
    <AuthCard key={step} width={456} gap={22} onSubmit={createAccount}>
      <Stepper method={method} step={step} />
      <AuthHeading title="Create a password">You will use it to sign in from now on.</AuthHeading>
      <div className="flex flex-col gap-4">
        <AuthField label="Password" icon="lock" type="password" autoComplete="new-password" value={password} error={tried && !isStrongPassword(password) ? 'Use at least 8 characters with a number and a symbol.' : undefined} onChange={setPassword} />
        <Strength password={password} />
        <AuthField label="Confirm password" icon="lock" type="password" autoComplete="new-password" value={confirm} error={tried && confirm !== password ? 'Passwords do not match.' : undefined} onChange={setConfirm} />
        <Requirements inline rules={rules} />
      </div>
      <div>
        <AuthCheckbox checked={agreed} onChange={setAgreed}>
          I agree to the{' '}
          <a href="/terms" target="_blank" rel="noreferrer" className="hover:text-[#15803D] hover:underline">
            Terms of Use
          </a>{' '}
          and{' '}
          <a href="/privacy" target="_blank" rel="noreferrer" className="hover:text-[#15803D] hover:underline">
            Privacy Policy
          </a>
        </AuthCheckbox>
        {tried && !agreed && (
          <p role="alert" className="mt-1.5 text-[13px] leading-5 text-[#B42318]">
            Tick the box to agree before you create your account.
          </p>
        )}
      </div>
      {failure && <AuthAlert>{failure}</AuthAlert>}
      <BackAndNext onBack={() => go('details')}>
        <AuthButton type="submit" busy={busy && 'Creating…'}>
          Create account
        </AuthButton>
      </BackAndNext>
    </AuthCard>
  );
}
