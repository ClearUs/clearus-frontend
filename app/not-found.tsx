import type { Metadata } from 'next';
import NotFoundView from '@/components/system/NotFoundView';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return <NotFoundView />;
}
