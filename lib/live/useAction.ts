'use client';

import { useState } from 'react';

/** Runs one change at a time and says why when it was not saved. */
export function useAction(failed: (title: string) => (error: unknown) => void) {
  const [busy, setBusy] = useState(false);
  /** Resolves to true once the change is saved. `onError` may deal with a refusal itself by returning true. */
  const run = async (title: string, change: () => Promise<unknown>, onError?: (error: unknown) => boolean) => {
    if (busy) return false;
    setBusy(true);
    try {
      await change();
      return true;
    } catch (error) {
      if (!onError?.(error)) failed(title)(error);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
