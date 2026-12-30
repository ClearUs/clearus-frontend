import type { Metadata } from 'next';
import { getSchools } from '@/lib/schools';
import DirectoryView from '@/views/Directory/DirectoryView';

export const metadata: Metadata = {
  title: 'Find your university',
  description: 'ClearUs gives every school its own portal. Find yours to sign in or create your account.'
};

export default function DirectoryPage() {
  // Not awaited, so the search is usable while the schools load.
  return <DirectoryView schools={getSchools()} />;
}
