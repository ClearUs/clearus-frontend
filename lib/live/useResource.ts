'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isAbort } from '@/lib/live/api';

export interface Resource<T> {
  data: T | null;
  /** Set when the last read failed. What was already read stays in `data`. */
  error: unknown;
  loading: boolean;
  reload: () => void;
  /** Shows something newer that was read elsewhere. */
  put: (data: T) => void;
}

/**
 * Reads something from the API and reads it again whenever `key` changes.
 * Keys that share the part before "?" are the same list seen differently, so
 * the old rows stay until the new ones arrive. A null key reads nothing.
 */
export function useResource<T>(key: string | null, read: (signal: AbortSignal) => Promise<T>): Resource<T> {
  const [state, setState] = useState<{ key: string | null; data: T | null; error: unknown }>({ key: null, data: null, error: null });
  const [turn, setTurn] = useState(0);
  const latest = useRef(read);

  useEffect(() => {
    latest.current = read;
  });

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    latest
      .current(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ key, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted || isAbort(error)) return;
        setState((current) => ({ key, data: sameList(current.key, key) ? current.data : null, error }));
      });
    return () => controller.abort();
  }, [key, turn]);

  const reload = useCallback(() => setTurn((current) => current + 1), []);
  const put = useCallback((data: T) => setState((current) => ({ ...current, data, error: null })), []);
  const mine = sameList(state.key, key);
  return { data: mine ? state.data : null, error: state.key === key ? state.error : null, loading: key !== null && state.key !== key, reload, put };
}

const sameList = (a: string | null, b: string | null) => a !== null && b !== null && a.split('?')[0] === b.split('?')[0];
