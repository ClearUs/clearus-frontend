'use client';

import React, { useEffect, useState } from 'react';
import { readFile } from '@/lib/live/api';

interface StoredFileProps {
  id: string;
  url?: string | null;
  name: string;
  /** "PDF", "JPG" or "PNG". */
  type: string;
  /** Size and shape of the page. */
  className: string;
}

/** A private file from the vault, shown on the page. */
export default function StoredFile({ id, url, name, type, className }: StoredFileProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let address: string | null = null;
    let current = true;
    readFile(id, url)
      .then((file) => {
        if (!current) return;
        address = URL.createObjectURL(file);
        setSrc(address);
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
      if (address) URL.revokeObjectURL(address);
    };
  }, [id, url]);

  if (failed) return <p role="alert" className={`flex items-center justify-center p-9 text-center text-[13px] leading-5 text-[#5E7165] ${className}`}>This file could not be opened. Download it instead.</p>;
  if (!src) return <div role="status" aria-label="Opening the file" className={`animate-pulse motion-reduce:animate-none ${className}`} />;
  // The file is private and only lives in this tab, so the image optimiser cannot be used.
  // eslint-disable-next-line @next/next/no-img-element
  if (type !== 'PDF') return <img src={src} alt={`Preview of ${name}`} className={`object-contain ${className}`} />;
  return <iframe src={`${src}#toolbar=0&navpanes=0`} title={`Preview of ${name}`} className={className} />;
}
