'use client';

import React, { useEffect } from 'react';
import ServerErrorView from '@/components/system/ServerErrorView';

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return <ServerErrorView onRetry={unstable_retry} />;
}
