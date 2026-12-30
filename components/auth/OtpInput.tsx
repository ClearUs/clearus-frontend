'use client';

import React, { useEffect, useRef } from 'react';
import { cx } from '@/components/dashboard/student/shared/StudentUI';

interface OtpInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  error?: boolean;
  /** The code ran out: the boxes are empty and closed. */
  expired?: boolean;
}

export default function OtpInput({ value, onChange, disabled = false, error = false, expired = false }: OtpInputProps) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!expired) boxes.current[0]?.focus({ preventScroll: true });
  }, [expired]);

  const fill = (digits: string, index: number) => {
    const next = [...value];
    [...digits].slice(0, value.length - index).forEach((digit, offset) => (next[index + offset] = digit));
    onChange(next);
    boxes.current[Math.min(index + digits.length, value.length - 1)]?.focus();
  };

  const handleChange = (text: string, index: number) => {
    const digits = text.replace(/\D/g, '');
    if (!text) {
      const next = [...value];
      next[index] = '';
      onChange(next);
    } else if (digits.length === 2 && value[index]) fill(digits.replace(value[index], ''), index);
    // A whole code arrives at once when the phone fills it in.
    else if (digits) fill(digits, index);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowLeft') boxes.current[index - 1]?.focus();
    else if (event.key === 'ArrowRight') boxes.current[index + 1]?.focus();
    else if (event.key === 'Backspace' && !value[index] && index > 0) {
      event.preventDefault();
      const next = [...value];
      next[index - 1] = '';
      onChange(next);
      boxes.current[index - 1]?.focus();
    }
  };

  return (
    <div role="group" aria-label="6-digit code" className="flex gap-1.5 sm:gap-2.5">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            boxes.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={error}
          value={digit}
          disabled={disabled || expired}
          onFocus={(event) => event.target.select()}
          onChange={(event) => handleChange(event.target.value, index)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          onPaste={(event) => {
            event.preventDefault();
            const digits = event.clipboardData.getData('text').replace(/\D/g, '');
            if (digits) fill(digits, digits.length >= value.length ? 0 : index);
          }}
          className={cx(
            'h-14 w-full min-w-0 flex-1 rounded-xl text-center font-jakarta text-[24px] font-bold leading-8 text-[#13241A] outline-none transition-colors sm:h-16',
            expired ? 'border border-[#C9D8CE] bg-[#F7FBF8]' : error ? 'border-2 border-[#B42318] bg-white' : 'border border-[#C9D8CE] bg-white focus:border-2 focus:border-[#16A34A]'
          )}
        />
      ))}
    </div>
  );
}
