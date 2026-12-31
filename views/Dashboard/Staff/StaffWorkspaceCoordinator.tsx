import React from 'react';
import AdminWorkspaceCoordinator from '@/views/Dashboard/Staff/AdminWorkspaceCoordinator';
import LiveAdminWorkspace from '@/views/Dashboard/Staff/LiveAdminWorkspace';
import LiveOfficerWorkspace from '@/views/Dashboard/Staff/LiveOfficerWorkspace';
import OfficerWorkspaceCoordinator from '@/views/Dashboard/Staff/OfficerWorkspaceCoordinator';
import type { Institution, StaffProfile, StaffRole } from '@/types';

interface StaffWorkspaceProps {
  institution: Institution;
  staffRole: StaffRole;
  profile: StaffProfile;
  greeting: string;
  /** Demo mode can open the designed loading, error and empty states. */
  preview?: 'loading' | 'error' | 'empty';
}

/** One staff route; the signed-in role decides which workspace opens. */
export default function StaffWorkspaceCoordinator({ institution, staffRole, profile, greeting, preview }: StaffWorkspaceProps) {
  if (staffRole === 'admin' && profile.live) return <LiveAdminWorkspace institution={institution} profile={profile} greeting={greeting} />;
  if (staffRole === 'admin') return <AdminWorkspaceCoordinator institution={institution} profile={profile} greeting={greeting} preview={preview} />;
  if (profile.live) return <LiveOfficerWorkspace institution={institution} profile={profile} greeting={greeting} />;
  return <OfficerWorkspaceCoordinator institution={institution} profile={profile} greeting={greeting} preview={preview} />;
}
