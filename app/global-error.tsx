'use client';

import './globals.css';
import React, { useEffect } from 'react';
import ServerErrorView from '@/components/system/ServerErrorView';
import { fontVariables } from '@/lib/fonts';

/** Shown when the root layout itself fails, so it brings its own document, fonts and styles. */
export default function GlobalError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <html lang="en" className={fontVariables}>
      <body className="antialiased">
        <title>Something went wrong | ClearUs</title>
        <ServerErrorView onRetry={unstable_retry} />
      </body>
    </html>
  );
}
