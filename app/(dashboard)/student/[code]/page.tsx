import React from 'react';
import { notFound } from 'next/navigation';
import { getInstitutionByCode } from '@/data/institution';
import { STUDENT_STATES, type StudentState } from '@/data/studentClearances';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';
import { requireRole } from '@/lib/session';
import StudentWorkspaceCoordinator from '@/views/Dashboard/Student/StudentWorkspaceCoordinator';

interface DashboardPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function StudentDashboardPage({ params, searchParams }: DashboardPageProps) {
  const { code } = await params;

  const institution = getInstitutionByCode(code);
  if (!institution) {
    notFound();
  }

  // Server-side role gate: non-student sessions are redirected to their own
  // workspace before any student UI renders.
  const user = await requireRole(institution.code, 'student', await searchParams);

  // Without a student session, demo mode can open every designed situation
  // with `?state=`, for example `?state=returned`.
  const demo = TEMPORARY_PRESENTATION_DEMO_MODE && (user.role !== 'student' || user.id.startsWith('DEMO/'));
  const { state, clearance, step } = await searchParams;
  const linked = typeof clearance === 'string' && clearance ? { clearanceId: clearance, stepId: typeof step === 'string' ? step : undefined } : undefined;
  const initialState = demo ? STUDENT_STATES.find((item): item is StudentState => item === state) : undefined;

  return <StudentWorkspaceCoordinator institution={institution} user={user} initialState={initialState} sessionEnding={demo && state === 'timeout'} linked={linked} />;
}
