'use client';

import { useEffect, useState } from 'react';

const PAUSE_MS = 300;

/** The typed text once the typing pauses, so each letter is not its own request. */
export function useSettled(text: string): string {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text]);
  return settled;
}
