import React from 'react';
import { forbidden, notFound, unauthorized } from 'next/navigation';
import { adminFromUser, demoAdmin } from '@/data/staffAdmin';
import { demoOfficer, officerFromUser } from '@/data/staffOfficer';
import { getInstitutionByCode } from '@/data/institution';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { getStaffRole, requireRole } from '@/lib/session';
import StaffWorkspaceCoordinator from '@/views/Dashboard/Staff/StaffWorkspaceCoordinator';

interface DashboardPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function greetingNow() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Lagos' }).format(new Date()));
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default async function StaffDashboardPage({ params, searchParams }: DashboardPageProps) {
  const { code } = await params;

  const institution = getInstitutionByCode(code);
  if (!institution) {
    notFound();
  }

  // Server-side role gate: non-staff sessions are redirected to their own
  // workspace before any staff UI renders.
  const user = await requireRole(institution.code, 'staff', await searchParams);
  const { as, state } = await searchParams;

  // Without a staff session, demo mode shows the sample officer. `?as=` and
  // `?state=` open the other demo roles and screens, and only work there.
  const demo = TEMPORARY_PRESENTATION_DEMO_MODE && (user.role !== 'staff' || user.id.startsWith('DEMO/'));
  const staffRole = demo ? (as === 'admin' ? 'admin' : 'officer') : await getStaffRole();
  if (demo && state === '401') unauthorized();
  if (demo && state === '403') forbidden();
  if (demo && state === '500') throw new Error('Sample server error (demo mode).');

  const admin = staffRole === 'admin';
  const demoProfile = () => (admin ? demoAdmin(institution) : demoOfficer(institution, as === 'department' ? 'department' : 'bursary'));
  const profile = demo ? demoProfile() : admin ? adminFromUser(user) : officerFromUser(user);
  const preview = demo && (state === 'loading' || state === 'error' || state === 'empty') ? state : undefined;

  return (
    <StaffWorkspaceCoordinator
      institution={institution}
      staffRole={staffRole}
      profile={profile}
      greeting={greetingNow()}
      preview={preview}
    />
  );
}
