export interface LoginStep1Response {
  message: string;
  expires_in_seconds: number;
}

export interface LoginStep2Response {
  access: string;
  refresh: string;
}

export interface RefreshedTokens {
  access: string;
  refresh: string;
}

export interface PasswordResetConfirmPayload {
  email: string;
  code: string;
  new_password: string;
}

export interface Request2faCodePayload {
  email: string;
  purpose: 'LOGIN' | 'VERIFY_EMAIL' | 'PASSWORD_RESET' | 'STEP_UP' | 'EMAIL_CHANGE';
}

export interface StaffMe {
  user: { id?: string | null; first_name?: string | null; last_name?: string | null; email?: string | null };
  is_institution_admin: boolean;
  roles?: { id: string; role_name: string; status: string; unit: { id: string; name: string } }[];
}

export interface StudentLookup {
  status: 'found' | 'already_registered' | 'not_found';
  can_register: boolean;
  masked_email: string | null;
}

export interface StudentProfile {
  id?: string;
  matric_number: string;
  level: number;
  academic_unit?:
    | string
    | {
        id: string;
        name: string;
        code_name?: string;
        unit_type?: string;
      }
    | null;
  affiliated_units?: string[];
  user: {
    id?: string;
    username?: string;
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    profile_picture?: string | null;
    photo_url?: string;
  };
}
