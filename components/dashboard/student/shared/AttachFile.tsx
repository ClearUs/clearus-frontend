'use client';

import React, { useRef } from 'react';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';
import { cx, FOCUS } from '@/components/dashboard/student/shared/StudentUI';

export const FILE_TYPES = '.pdf,.jpg,.jpeg,.png';
export const MAX_FILE_BYTES = 5 * 1048576;

/** Why a file cannot be sent, in the words of the design. */
export function fileProblems(file: File): string[] {
  const problems: string[] = [];
  if (file.size > MAX_FILE_BYTES) problems.push('This file is larger than 5 MB.');
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) problems.push('Only PDF, JPG or PNG files are accepted.');
  return problems;
}

export function FileProblem({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="flex items-center gap-2 text-[13px] leading-5 text-[#B42318]">
      <Icon name="alert" size={16} />
      {children}
    </p>
  );
}

/** The quiet "Attach a file" button under a message. */
export function AttachFile({ file, onChange }: { file: File | null; onChange: (file: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const problems = file ? fileProblems(file) : [];
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-8 items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cx('flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-[14px] font-semibold leading-5 text-[#33463A] transition-colors hover:bg-[#F7FBF8]', FOCUS)}
        >
          <Icon name="clip" size={18} />
          <span className="truncate">{file ? file.name : 'Attach a file'}</span>
        </button>
        {file && (
          <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(null)} className={cx('cursor-pointer rounded-md p-1 text-[#8A9A90] hover:text-[#13241A]', FOCUS)}>
            <Icon name="x" size={16} />
          </button>
        )}
      </div>
      {problems.map((problem) => (
        <FileProblem key={problem}>{problem}</FileProblem>
      ))}
      <input
        ref={input}
        type="file"
        accept={FILE_TYPES}
        aria-label="Attach a file"
        className="hidden"
        onChange={(event) => {
          onChange(event.target.files?.[0] ?? null);
          event.target.value = '';
        }}
      />
    </div>
  );
}
