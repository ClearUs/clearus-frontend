'use client';

import React from 'react';
import { Grip20Icon } from '@/components/dashboard/staff/shared/StaffIcons';

/** Drag to reorder, or focus it and use the arrow keys. */
export function DragHandle({ label, onStart, onMove }: { label: string; onStart: (event: React.PointerEvent) => void; onMove: (by: number) => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Drag to reorder, or use the arrow keys"
      onPointerDown={onStart}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        event.stopPropagation();
        onMove(event.key === 'ArrowUp' ? -1 : 1);
      }}
      className="relative z-10 shrink-0 cursor-grab touch-none rounded-md active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
    >
      <Grip20Icon />
    </button>
  );
}
