import { apiRequest } from './request';

export interface RegisterStudentPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  matric_number: string;
  academic_unit_id: string;
  level: number;
}

export async function registerStudent(
  payload: RegisterStudentPayload,
  tenant?: string,
): Promise<{ id: string }> {
  return apiRequest<{ id: string }>('/api/v1/iam/students/register/', {
    method: 'POST',
    body: payload,
    tenant,
  });
}

export interface AcceptStaffInvitationPayload {
  uid: string;
  token: string;
  new_password: string;
}

export async function acceptStaffInvitation(
  payload: AcceptStaffInvitationPayload,
  tenant?: string,
): Promise<unknown> {
  return apiRequest('/api/v1/iam/staff/accept-invitation/', {
    method: 'POST',
    body: payload,
    tenant,
  });
}
