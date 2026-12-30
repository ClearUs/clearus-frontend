import React, { useId } from 'react';
import { AlertCircle14Icon } from '@/components/dashboard/staff/shared/StaffIcons';

interface RequestFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function RequestField({ label, error, type = 'text', ...props }: RequestFieldProps) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="w-fit text-[13px] leading-5 text-[#5E7165]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full truncate rounded-xl bg-white px-3.5 text-[14px] font-medium leading-[22px] text-[#13241A] outline-none transition-[border-color,box-shadow] placeholder:text-[#8A9A90] focus:ring-2 max-sm:text-[16px] ${
          error ? 'h-[50px] border-2 border-[#B42318] focus:ring-[#B42318]/15' : 'h-12 border border-[#C9D8CE] focus:border-[#16A34A] focus:ring-[#16A34A]/20'
        }`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-[13px] leading-5 text-[#B42318]">
          <AlertCircle14Icon className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
