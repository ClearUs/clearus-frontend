import { apiRequest } from './request';
import type {
  LoginStep1Response,
  LoginStep2Response,
  RefreshedTokens,
  PasswordResetConfirmPayload,
  Request2faCodePayload,
  StaffMe,
  StudentLookup,
  StudentProfile,
} from './types';

export async function loginStep1(email: string, password: string, tenant?: string): Promise<LoginStep1Response> {
  return apiRequest<LoginStep1Response>('/api/v1/auth/login/', {
    method: 'POST',
    body: { email, password },
    tenant,
  });
}

export async function loginVerify2fa(email: string, code: string, tenant?: string): Promise<LoginStep2Response> {
  return apiRequest<LoginStep2Response>('/api/v1/auth/login/verify-2fa/', {
    method: 'POST',
    body: { email, code },
    tenant,
  });
}

export async function refreshToken(refresh: string, tenant?: string): Promise<RefreshedTokens> {
  return apiRequest<RefreshedTokens>('/api/v1/auth/token/refresh/', {
    method: 'POST',
    body: { refresh },
    tenant,
  });
}

/** Revokes the refresh token, so the session cannot be renewed. */
export async function logout(refresh: string, token: string, tenant?: string): Promise<unknown> {
  return apiRequest('/api/v1/auth/logout/', { method: 'POST', body: { refresh }, token, tenant, signal: AbortSignal.timeout(5_000) });
}

export async function getStudentProfile(token: string, tenant?: string): Promise<StudentProfile> {
  return apiRequest<StudentProfile>('/api/v1/iam/students/me/', { token, tenant });
}

export async function getStaffMe(token: string, tenant?: string): Promise<StaffMe> {
  return apiRequest<StaffMe>('/api/v1/iam/staff/me/', { token, tenant });
}

export async function updatePhone(phone_number: string, token: string, tenant?: string): Promise<unknown> {
  return apiRequest('/api/v1/core/users/me/', { method: 'PATCH', body: { phone_number }, token, tenant });
}

export async function lookupStudent(student: { matric_number: string } | { email: string }, tenant?: string): Promise<StudentLookup> {
  return apiRequest<StudentLookup>('/api/v1/iam/students/registration/lookup/', { method: 'POST', body: student, tenant });
}

export async function verifyToken(token: string, tenant?: string): Promise<Record<string, unknown>> {
  return apiRequest<Record<string, unknown>>('/api/v1/auth/verify', {
    method: 'POST',
    body: { token },
    tenant,
  });
}

export async function request2faCode<T = unknown>(
  payload: Request2faCodePayload,
  tenant?: string,
): Promise<T> {
  return apiRequest<T>('/api/v1/core/auth/2fa/request-code/', {
    method: 'POST',
    body: payload,
    tenant,
  });
}

export async function resetPasswordConfirm(
  payload: PasswordResetConfirmPayload,
  tenant?: string,
): Promise<unknown> {
  return apiRequest('/api/v1/core/auth/password-reset/confirm/', {
    method: 'POST',
    body: payload,
    tenant,
  });
}

export async function verifyStudentEmail(
  email: string,
  code: string,
  tenant?: string,
): Promise<LoginStep2Response> {
  return apiRequest<LoginStep2Response>('/api/v1/core/auth/verify-email/', {
    method: 'POST',
    body: { email, code },
    tenant,
  });
}

/** Every session ends with the old password; the tokens that come back keep this one. */
export async function changePassword(current: string, next: string, token: string, tenant?: string): Promise<RefreshedTokens> {
  return apiRequest<RefreshedTokens>('/api/v1/core/users/me/password/', {
    method: 'POST',
    body: { current_password: current, new_password: next, confirm_password: next },
    token,
    tenant,
  });
}
