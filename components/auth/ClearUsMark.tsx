import React from 'react';
import { Icon } from '@/components/dashboard/student/shared/StudentIcons';

/** The ClearUs logo as drawn on the sign-in pages. */
export function ClearUsMark({ onDark, iconOnly }: { onDark?: boolean; iconOnly?: boolean }) {
  return (
    <span className="relative flex shrink-0 items-center gap-2.5">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${onDark ? 'bg-white text-[#15803D]' : 'bg-[#16A34A] text-white'}`}>
        <Icon name="cap" size={22} />
      </span>
      {!iconOnly && (
        <span className={`font-jakarta text-[20px] font-bold leading-7 ${onDark ? 'text-white' : 'text-[#13241A]'}`}>
          Clear<span className={onDark ? 'text-[#BBF7D0]' : 'text-[#16A34A]'}>Us</span>
        </span>
      )}
    </span>
  );
}
