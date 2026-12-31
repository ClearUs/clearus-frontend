'use client';

import { useEffect, useState } from 'react';
import { newClearance, type BuilderClearance, type ClearanceContent } from '@/data/staffBuilder';
import { readBuilder } from '@/lib/live/builder';
import { useResource } from '@/lib/live/useResource';

/**
 * The school's clearances with this admin's unsaved edits on top. It lives above
 * the builder screens, so moving to another section does not lose an edit.
 */
export function useBuilder(open: boolean) {
  const resource = useResource(open ? 'builder' : null, readBuilder);
  const [drafts, setDrafts] = useState<Record<string, ClearanceContent>>({});
  const [added, setAdded] = useState<BuilderClearance[]>([]);
  /** Clearances whose problems are shown, because saving or publishing was tried. */
  const [tried, setTried] = useState<Record<string, 'save' | 'publish'>>({});

  const unsaved = Object.keys(drafts).length > 0;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  const known = [...(resource.data?.clearances ?? []), ...added];
  const forget = (id: string) => {
    setDrafts(({ [id]: _gone, ...rest }) => rest);
    setTried(({ [id]: _gone, ...rest }) => rest);
  };

  return {
    resource,
    clearances: known.map((clearance) => (drafts[clearance.id] ? { ...clearance, draft: drafts[clearance.id] } : clearance)),
    tried,
    setTried: (id: string, reason: 'save' | 'publish') => setTried((current) => ({ ...current, [id]: reason })),
    edit: (clearance: BuilderClearance, change: (draft: ClearanceContent) => ClearanceContent) =>
      setDrafts((current) => ({ ...current, [clearance.id]: change(current[clearance.id] ?? clearance.draft) })),
    /** Opens the empty clearance that is already there before making another. */
    start: () => {
      const blank = added.find((clearance) => !drafts[clearance.id]) ?? newClearance();
      if (!added.includes(blank)) setAdded([...added, blank]);
      return blank.id;
    },
    forget,
    /** Reads everything again and drops the edits that are saved now. */
    refresh: async (savedId?: string) => {
      const next = await readBuilder().catch(() => null);
      if (next) resource.put(next);
      else resource.reload();
      if (savedId) {
        forget(savedId);
        setAdded((current) => current.filter((clearance) => clearance.id !== savedId));
      }
      return next;
    },
    dropNew: (id: string) => {
      forget(id);
      setAdded((current) => current.filter((clearance) => clearance.id !== id));
    },
  };
}
export type Builder = ReturnType<typeof useBuilder>;
