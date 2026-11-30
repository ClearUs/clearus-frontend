import React from 'react';
import { DEMO_INSTITUTION, getInstitutionByCode, INSTITUTIONS } from '@/data/institution';
import StudentWorkspaceCoordinator from '@/views/Dashboard/Student/StudentWorkspaceCoordinator';
import { RoleProvider } from '@/context/RoleContext';
import type { User } from '@/types';
import { TEMPORARY_PRESENTATION_DEMO_MODE } from '@/lib/mode';

export const metadata = {
  title: 'ClearUs · Student Clearance Workspace Demo',
  description: 'Interactive Student Clearance Dashboard presentation and recording workspace',
};

export default function StudentDashboardPage() {
  const institution = TEMPORARY_PRESENTATION_DEMO_MODE
    ? DEMO_INSTITUTION
    : (getInstitutionByCode('futo') || INSTITUTIONS[0]);

  const demoStudent: User = {
    id: `${institution.code}/2020/0042`,
    name: 'Chinedu Okafor Johnpaul',
    email: `chinedu.okafor@${institution.allowedDomains[0] ?? 'youruniversity.edu.ng'}`,
    role: 'student',
    schoolCode: institution.code,
    matricNo: `${institution.code}/2020/123456`,
    department: 'Computer Science',
  };

  return (
    <RoleProvider initialRole="STUDENT">
      <div className="h-screen w-screen bg-bg-dark text-body antialiased select-none overflow-hidden flex flex-col">
        <StudentWorkspaceCoordinator institution={institution} user={demoStudent} />
      </div>
    </RoleProvider>
  );
}
