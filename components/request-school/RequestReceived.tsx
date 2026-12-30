import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export interface SentRequest {
  schoolName: string;
  firstName: string;
  email: string;
  submitted: string;
}

const ACTION = 'flex items-center justify-center rounded-xl px-5 text-[14px] font-semibold leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] max-sm:w-full';

export default function RequestReceived({ request }: { request: SentRequest }) {
  const rows = [
    ['School', request.schoolName],
    ['Status', 'Pending review'],
    ['Submitted', request.submitted]
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="flex w-full max-w-140 flex-col items-center gap-6 rounded-[20px] border border-[#E2EBE5] bg-white px-5 py-9 text-center shadow-[0_8px_24px_rgba(19,36,26,0.06)] sm:px-10 sm:py-12"
    >
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <path
          d="M6.69731 23.8168C6.17202 21.4497 6.25267 18.9883 6.9318 16.6606C7.61093 14.333 8.86653 12.2146 10.5822 10.5019C12.2979 8.78913 14.418 7.53746 16.7462 6.86295C19.0743 6.18843 21.5349 6.1129 23.9 6.64335C25.2018 4.60666 26.9951 2.93056 29.1146 1.76955C31.2342 0.60855 33.6118 0 36.0283 0C38.4448 0 40.8224 0.60855 42.9419 1.76955C45.0615 2.93056 46.8548 4.60666 48.1566 6.64335C50.5252 6.11059 52.9901 6.18578 55.3219 6.86194C57.6538 7.53809 59.7768 8.79324 61.4935 10.5106C63.2102 12.228 64.4649 14.3519 65.1408 16.6846C65.8167 19.0174 65.8918 21.4832 65.3593 23.8528C67.3952 25.1551 69.0706 26.9491 70.2311 29.0695C71.3917 31.1899 72 33.5685 72 35.9859C72 38.4033 71.3917 40.7819 70.2311 42.9023C69.0706 45.0227 67.3952 46.8167 65.3593 48.1189C65.8895 50.4849 65.814 52.9466 65.1398 55.2756C64.4655 57.6046 63.2143 59.7257 61.5023 61.442C59.7902 63.1584 57.6726 64.4145 55.3459 65.0938C53.0192 65.7732 50.5587 65.8539 48.1925 65.3284C46.8925 67.3729 45.0978 69.0562 42.9746 70.2224C40.8514 71.3886 38.4684 72 36.0463 72C33.6241 72 31.2411 71.3886 29.118 70.2224C26.9948 69.0562 25.2001 67.3729 23.9 65.3284C21.5349 65.8589 19.0743 65.7833 16.7462 65.1088C14.418 64.4343 12.2979 63.1827 10.5822 61.4699C8.86653 59.7571 7.61093 57.6388 6.9318 55.3111C6.25267 52.9835 6.17202 50.5221 6.69731 48.1549C4.64578 46.8561 2.95595 45.0593 1.78499 42.9317C0.614036 40.804 0 38.4147 0 35.9859C0 33.5571 0.614036 31.1677 1.78499 29.0401C2.95595 26.9125 4.64578 25.1157 6.69731 23.8168Z"
          fill="#16A34A"
        />
        <motion.path
          d="M49.0983 26.5582L33.4337 42.058L26.3135 35.0126"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: 0.2, ease: 'easeOut' }}
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h1 role="status" className="font-jakarta text-[30px] font-extrabold leading-[38px]">Request received</h1>
      <p className="max-w-[440px] text-[16px] leading-6 text-[#5E7165] [overflow-wrap:anywhere]">
        Thanks, {request.firstName}. We’ll contact the Registry at {request.schoolName} and email you at {request.email} when there’s an update. Kindly check your inbox for next steps.
      </p>
      <dl className="flex w-full flex-col gap-2.5 rounded-[14px] border border-[#E2EBE5] bg-[#F7FBF8] px-5 py-4 text-[13px] leading-5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-[#5E7165]">{label}</dt>
            <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex w-full items-start justify-center gap-3 max-sm:flex-col">
        <Link href="/directory" className={`${ACTION} h-[46px] border border-[#16A34A] bg-white text-[#15803D] hover:bg-[#F0FDF4]`}>
          Back to directory
        </Link>
        <Link href="/" className={`${ACTION} h-11 bg-[#16A34A] text-white hover:bg-[#15803D]`}>
          Back to home
        </Link>
      </div>
    </motion.div>
  );
}
