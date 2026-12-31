/**
 * Shapes of the ClearUs API, taken from https://staging-api.clearus.tech/openapi.json.
 * Request and response names match the ones in that file.
 */

export interface AcceptInvitationRequest {
  uid: string;
  token: string;
  new_password: string;
}

export interface AcceptInvitationResponse {
  success: boolean;
  message: string;
}

export type AcceptedFileType = 'PDF' | 'JPG' | 'PNG';

export interface AccessTokenResponse {
  access: string;
}

export interface AccountResponse {
  id?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone_number?: string | null;
  profile_picture?: string | null;
  password_changed_at?: string | null;
}

export interface AccountUpdate {
  phone_number: string;
}

export interface ActivitySummaryResponse {
  approved_today: number;
  approved_this_week: number;
  approved_last_week: number;
  returned_this_week: number;
  returned_percent?: number | null;
  average_review_seconds?: number | null;
}

export interface AdminDashboardResponse {
  registered_students: number;
  registered_this_week: number;
  fully_cleared_students: number;
  fully_cleared_percent?: number | null;
  waiting_count: number;
  waiting_unit_count: number;
  overdue_count: number;
  unit_count: number;
  units: UnitGlanceResponse[];
  progress: ClearanceProgressResponse[];
  needs_attention: NeedsAttentionResponse;
  recent_activity: AuditEntryResponse[];
}

export interface AssetDeleteResponse {
  success: boolean;
  message: string;
}

export interface AssetResponse {
  id: string;
  title?: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface AssetTitleUpdateRequest {
  title: string;
}

export type AuditAction = 'signed_in' | 'sign_in_failed' | 'signed_out' | 'password_changed' | 'password_reset' | 'email_changed' | 'invitation_accepted' | 'unit_created' | 'unit_updated' | 'unit_removed' | 'officer_invited' | 'officer_updated' | 'officer_activated' | 'officer_deactivated' | 'officer_removed' | 'clearance_created' | 'clearance_edited' | 'clearance_published' | 'clearance_unpublished' | 'clearance_deleted' | 'step_added' | 'step_edited' | 'step_removed' | 'clearance_submitted' | 'step_approved' | 'step_returned' | 'student_added' | 'student_list_imported' | 'student_reminded' | 'student_invitation_resent' | 'student_email_corrected' | 'document_opened';

export interface AuditDetails {
  student_name?: string | null;
  matric_number?: string | null;
  session_id?: string | null;
  clearance_name?: string | null;
  step_name?: string | null;
  message?: string | null;
  review_seconds?: number | null;
  changed_fields?: string[] | null;
  permissions?: string[] | null;
  role_name?: string | null;
  email?: string | null;
  previous_email?: string | null;
  student_count?: number | null;
  reason?: string | null;
  document_name?: string | null;
}

export interface AuditEntryDetailResponse {
  id: string;
  created_at: string;
  actor_id?: string | null;
  actor_name: string;
  action: AuditAction;
  action_label: string;
  target_type?: AuditTargetType | null;
  target_id?: string | null;
  unit_id?: string | null;
  unit_name: string;
  summary: string;
  details: AuditDetails;
  ip?: string | null;
  user_agent: string;
}

export interface AuditEntryListResponse {
  items: AuditEntryResponse[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AuditEntryResponse {
  id: string;
  created_at: string;
  actor_id?: string | null;
  actor_name: string;
  action: AuditAction;
  action_label: string;
  target_type?: AuditTargetType | null;
  target_id?: string | null;
  unit_id?: string | null;
  unit_name: string;
  summary: string;
  details: AuditDetails;
}

export type AuditTargetType = 'user' | 'unit' | 'officer_role' | 'clearance' | 'requirement' | 'clearance_session' | 'clearance_step' | 'student' | 'document';

export interface BuilderActionResponse {
  success: boolean;
  message: string;
  template_id: string;
}

export interface BuilderClearanceCardResponse {
  id: string;
  order: number;
  name: string;
  is_active: boolean;
  status: string;
  owning_unit_id: string;
  owning_unit_name: string;
  officer_name: string;
  step_count: number;
  document_count: number;
  depends_on?: TemplateDependencySummaryResponse[];
  opens_immediately: boolean;
  opens_label: string;
  can_edit: boolean;
  sessions_count: number;
  published_at?: string | null;
  updated_at: string;
}

export interface BuilderOptionsResponse {
  units: BuilderUnitOptionResponse[];
  prerequisite_candidates: BuilderPrerequisiteOptionResponse[];
  step_types: BuilderStepTypeOptionResponse[];
  accepted_file_types: AcceptedFileType[];
  max_file_size_options_mb: number[];
}

export interface BuilderPrerequisiteOptionResponse {
  id: string;
  name: string;
  order: number;
  owning_unit_name: string;
}

export interface BuilderStepCreate {
  order?: number | null;
  name: string;
  description: string;
  requirement_type?: string;
  accepted_file_types?: AcceptedFileType[];
  max_upload_size_mb?: number;
  sample_asset_ids?: string[];
  config?: RequirementConfig | null;
}

export interface BuilderStepResponse {
  id: string;
  order: number;
  name: string;
  description: string;
  requirement_type: string;
  accepted_file_types: AcceptedFileType[];
  max_upload_size_bytes: number;
  max_upload_size_mb: number;
  has_sample_file: boolean;
  sample_asset_ids?: string[];
  sample_document?: SampleDocumentResponse | null;
  config: RequirementConfig;
}

export interface BuilderStepTypeOptionResponse {
  value: string;
  label: string;
}

export interface BuilderStepUpdate {
  name?: string | null;
  description?: string | null;
  requirement_type?: string | null;
  order?: number | null;
  sample_asset_ids?: string[] | null;
  accepted_file_types?: AcceptedFileType[] | null;
  max_upload_size_mb?: number | null;
  config?: RequirementConfig | null;
}

export interface BuilderUnitOptionResponse {
  id: string;
  name: string;
  code_name: string;
  unit_type: string;
}

export interface ClearanceBuilderCreate {
  name: string;
  owning_unit_id: string;
  depends_on?: string[];
  estimated_review_time?: string;
  deadline?: string | null;
  is_active?: boolean;
  steps?: BuilderStepCreate[];
}

export interface ClearanceBuilderDetailResponse {
  id: string;
  order: number;
  name: string;
  is_active: boolean;
  status: string;
  can_edit: boolean;
  sessions_count: number;
  students_in_progress_count: number;
  published_at?: string | null;
  owning_unit_id: string;
  owning_unit_name: string;
  officer_name: string;
  estimated_review_time: string;
  deadline?: string | null;
  depends_on?: TemplateDependencySummaryResponse[];
  opens_immediately: boolean;
  opens_label: string;
  steps?: BuilderStepResponse[];
}

export interface ClearanceBuilderOverviewResponse {
  clearances: BuilderClearanceCardResponse[];
  summary: ProcessSummaryResponse;
}

export interface ClearanceBuilderUpdate {
  name?: string | null;
  owning_unit_id?: string | null;
  depends_on?: string[] | null;
  estimated_review_time?: string | null;
  deadline?: string | null;
}

export type ClearanceCardStatus = 'LOCKED' | 'NOT_STARTED' | 'IN_PROGRESS' | 'ACTION_REQUIRED' | 'SUBMITTED' | 'APPROVED' | 'CLOSED';

export interface ClearanceDashboardItemResponse {
  session_id?: string | null;
  template_id: string;
  order: number;
  name: string;
  status: ClearanceCardStatus;
  unit_name: string;
  officer_name: string;
  officer_role: string;
  total_steps: number;
  completed_steps: number;
  is_locked: boolean;
  unlocks_after?: string | null;
  can_view_steps: boolean;
}

export interface ClearanceDashboardResponse {
  metrics: ClearanceMetrics;
  clearances: ClearanceDashboardItemResponse[];
}

export interface ClearanceHelpContact {
  label: string;
  email?: string | null;
}

export interface ClearanceMetrics {
  total_clearances: number;
  in_progress_count: number;
  approved_count: number;
  locked_count: number;
}

export interface ClearanceProcessDetailResponse {
  session_id: string;
  reference_code: string;
  template_id: string;
  order: number;
  name: string;
  status: ClearanceCardStatus;
  total_steps: number;
  completed_steps: number;
  provided_steps: number;
  is_submitted: boolean;
  can_submit: boolean;
  submitted_at?: string | null;
  progress_percentage: number;
  unit_name: string;
  officer_name: string;
  officer_role: string;
  review_time: string;
  closes_at?: string | null;
  help_contact: ClearanceHelpContact;
  steps: ClearanceProcessStepResponse[];
}

export interface ClearanceProcessStepResponse {
  step_id: string;
  requirement_id: string;
  order: number;
  name: string;
  description?: string | null;
  requirement_type: string;
  status: string;
  status_label: string;
  is_locked: boolean;
  action_required: boolean;
  submitted_asset_id?: string | null;
}

export interface ClearanceProgressResponse {
  template_id: string;
  name: string;
  unit_name: string;
  total_students: number;
  cleared: number;
  waiting: number;
  returned: number;
  not_submitted: number;
  cleared_percent?: number | null;
}

export interface ClearanceReorderCreate {
  ordered_ids: string[];
}

export interface ClearanceSearchGroupResponse {
  items: ClearanceSearchResultResponse[];
  total_count: number;
}

export interface ClearanceSearchResultResponse {
  session_id: string;
  name: string;
  unit_name: string;
  status: string;
  completed_steps: number;
  total_steps: number;
  student_name?: string | null;
}

export interface ClearanceSessionResponse {
  id: string;
  reference_code?: string;
  started_at: string;
  submitted_at?: string | null;
  completed_at?: string | null;
  student: string;
  template: string;
  status?: string;
}

export interface ClearanceSessionStart {
  student_profile_id: string;
  template_id: string;
}

export interface ClearanceStepApprove {
  approved: boolean;
  comments?: string | null;
}

export interface ClearanceStepDetailResponse {
  step_id: string;
  session_id: string;
  template_id: string;
  step_number: number;
  total_steps: number;
  step_name: string;
  clearance_name: string;
  status: string;
  status_label: string;
  is_locked: boolean;
  is_closed: boolean;
  rejection_feedback?: StepRejectionFeedback | null;
  about_step?: string | null;
  how_it_works?: InstructionStep[];
  sample_document?: SampleDocumentResponse | null;
  accepted_file_types?: string[];
  max_upload_size_bytes: number;
  current_submission?: StepCurrentSubmissionResponse | null;
  steps_navigation: StepNavigationItem[];
  about_clearance: StepAboutClearance;
}

export interface ClearanceStepResponse {
  id: string;
  submitted_asset_id?: string | null;
  payment_reference?: string | null;
  comments?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  session_status?: string | null;
  remaining_steps_to_review?: number | null;
  clearance_completed?: boolean | null;
  session: string;
  requirement: string;
  status?: string;
  cleared_by_role?: string | null;
  reviewed_by?: string | null;
}

export interface ClearanceStepSubmit {
  submitted_asset_id?: string | null;
  payment_reference?: string | null;
}

export interface ClearanceUsageResponse {
  session_id: string;
  step_id: string;
  template_name: string;
  requirement_name: string;
}

export interface ClientDomainResponse {
  domain: string;
  is_primary: boolean;
}

export interface ClientNavigationResponse {
  id: number;
  name: string;
  code_name?: string | null;
  logo?: string | null;
  identity_assets?: IdentityAssets;
  domains?: ClientDomainResponse[];
}

export type DashboardStatusFilter = 'in_progress' | 'approved' | 'locked';

export interface DocumentSearchGroupResponse {
  items: DocumentSearchResultResponse[];
  total_count: number;
}

export interface DocumentSearchResultResponse {
  name: string;
  status: DocumentSearchStatus;
  asset_id?: string | null;
  step_id?: string | null;
  clearance_name?: string | null;
  student_name?: string | null;
}

export type DocumentSearchStatus = 'needed' | 'uploaded';

export interface Email2FARequestResponse {
  message: string;
  expires_in_seconds: number;
}

export interface Email2FAVerifyRequest {
  code: string;
}

export interface Email2FAVerifyResponse {
  success: boolean;
  message: string;
  two_factor_token: string;
}

export interface EmailChangeCreate {
  new_email: string;
  current_password: string;
}

export interface EmailChangeVerifyCreate {
  code: string;
}

export type HistoryEventKind = 'registered' | 'added_to_list' | 'clearance_submitted' | 'step_approved' | 'step_returned' | 'clearance_cleared';

export interface IdentityAssetsRequest {
  primary_color?: string | null;
  secondary_color?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
}

export interface IdentityAssets {
  primary_color?: string | null;
  secondary_color?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
}

export interface InstructionStep {
  step: number;
  title: string;
  description: string;
}

export type Level = 100 | 200 | 300 | 400 | 500 | 600;

export interface LoginStep1Request {
  email: string;
  password: string;
}

export interface LoginStep2Request {
  email: string;
  code: string;
}

export interface LoginStep2Response {
  access: string;
  refresh: string;
}

export interface LogoutCreate {
  refresh: string;
}

export interface LogoutResponse {
  message: string;
}

export interface MyActivityResponse {
  items: AuditEntryResponse[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  summary: ActivitySummaryResponse;
  step_names: string[];
}

export interface NeedsAttentionResponse {
  units_without_officer_count: number;
  units_without_officer: QueueUnitOptionResponse[];
  overdue_count: number;
  most_overdue_unit?: string | null;
  stale_invitation_count: number;
}

export type NotificationCategory = 'approvals' | 'returns' | 'reminders' | 'submissions' | 'alerts';

export interface NotificationCountsResponse {
  all: number;
  unread: number;
  approvals: number;
  returns: number;
  reminders: number;
  submissions: number;
  alerts: number;
}

export type NotificationKind = 'step_approved' | 'step_returned' | 'clearance_approved' | 'clearance_unlocked' | 'clearance_closed' | 'step_reminder' | 'weekly_summary' | 'clearance_submitted' | 'clearance_resubmitted' | 'clearance_overdue' | 'daily_summary' | 'unit_without_officer' | 'invite_not_accepted' | 'security_alert';

export interface NotificationLink {
  target_type: NotificationTargetType;
  target_id: string;
}

export interface NotificationListResponse {
  items: NotificationResponse[];
  counts: NotificationCountsResponse;
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface NotificationPreferenceResponse {
  kind: NotificationKind;
  label: string;
  description: string;
  in_app: boolean;
  email: boolean;
  is_locked: boolean;
}

export interface NotificationPreferenceUpdate {
  kind: NotificationKind;
  in_app?: boolean | null;
  email?: boolean | null;
}

export interface NotificationPreferencesUpdate {
  preferences: NotificationPreferenceUpdate[];
}

export interface NotificationResponse {
  id: string;
  kind: NotificationKind;
  category: NotificationCategory;
  title: string;
  body: string;
  link?: NotificationLink | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export interface NotificationSearchGroupResponse {
  items: NotificationSearchResultResponse[];
  total_count: number;
}

export interface NotificationSearchResultResponse {
  id: string;
  title: string;
  link?: NotificationLink | null;
  created_at: string;
}

export type NotificationTargetType = 'clearance_session' | 'clearance_step' | 'unit';

export interface NotificationUnreadCountResponse {
  unread_count: number;
}

export interface OfficerDashboardResponse {
  waiting_count: number;
  overdue_count: number;
  returned_count: number;
  approved_today: number;
  average_review_seconds?: number | null;
  needs_review: QueueItemResponse[];
  progress: ClearanceProgressResponse[];
  recent_decisions: AuditEntryResponse[];
}

export interface PaginatedStudentsResponse {
  items: StudentListItemResponse[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PasswordResetConfirm {
  email: string;
  code: string;
  new_password: string;
}

export interface PasswordUpdateResponse {
  access: string;
  refresh: string;
}

export interface PasswordUpdate {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface PhotoUpdateRequest {
  image_url: string;
}

export interface ProcessSummaryResponse {
  total_clearances: number;
  total_steps: number;
  reviewing_officers_count: number;
  students_in_progress_count: number;
  last_published_at?: string | null;
}

export type ProgressStatus = 'not_started' | 'in_progress' | 'returned' | 'cleared';

export type Purpose = 'LOGIN' | 'VERIFY_EMAIL' | 'PASSWORD_RESET' | 'STEP_UP' | 'EMAIL_CHANGE';

export interface QueueClearanceOptionResponse {
  id: string;
  name: string;
  unit_name: string;
}

export interface QueueCountsResponse {
  needs_review?: number | null;
  waiting?: number | null;
  older_than_3_days?: number | null;
  returned?: number | null;
  approved?: number | null;
  all: number;
}

export interface QueueDocumentResponse {
  asset_id: string;
  filename: string;
  original_filename: string;
  file_type: string;
  mime_type: string;
  size_bytes: number;
  size_formatted: string;
  uploaded_at: string;
  download_url: string;
  preview_url: string;
}

export interface QueueItemClearanceResponse {
  template_id: string;
  name: string;
  unit_id: string;
  unit_name: string;
}

export interface QueueItemResponse {
  session_id: string;
  can_review: boolean;
  officer_name: string;
  reference_code: string;
  student: QueueItemStudentResponse;
  clearance: QueueItemClearanceResponse;
  steps_to_review: number;
  next_step_name?: string | null;
  total_steps: number;
  approved_steps: number;
  returned_steps: number;
  waiting_since?: string | null;
  waiting_days: number;
  status: string;
  status_label: string;
}

export interface QueueItemStudentResponse {
  student_profile_id: string;
  user_id: string;
  full_name: string;
  matric_number: string;
  profile_picture?: string | null;
}

export interface QueueResponse {
  is_view_only: boolean;
  units: QueueUnitOptionResponse[];
  counts: QueueCountsResponse;
  available_clearances: QueueClearanceOptionResponse[];
  items: QueueItemResponse[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface QueueSessionDetailResponse {
  session_id: string;
  reference_code: string;
  template_id: string;
  clearance_name: string;
  unit_id: string;
  unit_name: string;
  status: string;
  status_label: string;
  is_view_only: boolean;
  reviewing_officer_name: string;
  reviewing_officer_role: string;
  student: QueueStudentDetailResponse;
  summary: QueueSessionSummaryResponse;
  steps: QueueSessionStepResponse[];
}

export interface QueueSessionStepResponse {
  step_id: string;
  requirement_id: string;
  order: number;
  name: string;
  requirement_type: string;
  status: string;
  status_label: string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  reviewed_by_name?: string | null;
  comments?: string | null;
  can_review: boolean;
  document?: QueueDocumentResponse | null;
}

export interface QueueSessionSummaryResponse {
  total_steps: number;
  submitted_steps: number;
  approved_steps: number;
  waiting_for_review: number;
  returned_steps: number;
  waiting_since?: string | null;
  reviewing_officer_name: string;
}

export interface QueueStepDetailResponse {
  step_id: string;
  session_id: string;
  reference_code: string;
  template_id: string;
  step_name: string;
  step_description: string;
  requirement_type: string;
  clearance_name: string;
  unit_name: string;
  is_view_only: boolean;
  reviewing_officer_name: string;
  status: string;
  status_label: string;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  reviewed_by_name?: string | null;
  comments?: string | null;
  can_review: boolean;
  document?: QueueDocumentResponse | null;
  student: QueueStudentDetailResponse;
  session_steps: QueueStepNavigationResponse[];
}

export interface QueueStepNavigationResponse {
  step_id: string;
  order: number;
  name: string;
  status: string;
  status_label: string;
  is_current: boolean;
}

export interface QueueStudentDetailResponse {
  student_profile_id: string;
  user_id: string;
  full_name: string;
  profile_picture?: string | null;
  matric_number: string;
  email: string;
  faculty_name?: string | null;
  department_name?: string | null;
  level?: number | null;
  level_label?: string | null;
  registered_at: string;
}

export interface QueueUnitOptionResponse {
  id: string;
  name: string;
}

export interface RegistrationUnitNode {
  id: string;
  name: string;
  code_name: string;
  unit_type: string;
  depth: number;
  parent_id?: string | null;
  children?: RegistrationUnitNode[];
}

export interface RequestOTPRequest {
  email: string;
  purpose: Purpose;
}

export interface RequirementConfig {
  instructions?: InstructionStep[];
  page_count?: number | null;
  sample_description?: string | null;
  max_upload_size_bytes?: number | null;
  accepted_file_types?: AcceptedFileType[];
}

export interface RequirementReorderCreate {
  ordered_ids: string[];
}

export interface SampleDocumentResponse {
  asset_id: string;
  filename: string;
  file_type: string;
  size_bytes: number;
  size_formatted: string;
  page_count?: number | null;
  description?: string | null;
  download_url: string;
}

export interface SearchResponse {
  total_count: number;
  students: StudentSearchGroupResponse;
  clearances: ClearanceSearchGroupResponse;
  documents: DocumentSearchGroupResponse;
  notifications: NotificationSearchGroupResponse;
}

export interface StaffInvitationRequest {
  first_name: string;
  last_name: string;
  email: string;
  unit_id: string;
  role_name?: string | null;
  permissions?: string[];
  select_inheritable_permissions?: boolean;
}

export interface StaffMeInstitutionResponse {
  name: string;
  code_name?: string | null;
  logo?: string | null;
  domain?: string | null;
}

export interface StaffMeResponse {
  user: UserResponse;
  is_institution_admin: boolean;
  institution: StaffMeInstitutionResponse;
  roles?: StaffMeRoleResponse[];
  admin_permissions?: string[];
}

export interface StaffMeRoleResponse {
  id: string;
  role_name: string;
  status: string;
  unit: StaffMeUnitResponse;
  effective_permissions?: string[];
}

export interface StaffMeUnitResponse {
  id: string;
  name: string;
  unit_type: string;
}

export interface StaffMemberResponse {
  user: UserResponse;
  unit: UnitResponse;
  id?: string | null;
  role_name: string;
  permissions?: Record<string, unknown> | null;
  status?: string;
}

export interface StaffRoleUpdate {
  role_name?: string | null;
  permissions?: string[] | null;
  select_inheritable_permissions?: boolean;
}

export interface StepAboutClearance {
  unit_name: string;
  officer_name: string;
  review_time: string;
  closes_at?: string | null;
  help_label: string;
  officer_email?: string | null;
}

export interface StepCurrentSubmissionResponse {
  asset_id: string;
  filename: string;
  file_type: string;
  size_bytes: number;
  size_formatted: string;
  status: string;
  submitted_at?: string | null;
  download_url: string;
}

export interface StepNavigationItem {
  step_id: string;
  step_number: number;
  name: string;
  status: string;
  status_label: string;
  is_current: boolean;
}

export type StepProgressStatus = 'not_started' | 'in_review' | 'returned' | 'approved';

export interface StepRejectionFeedback {
  returned_by: string;
  returned_at?: string | null;
  comments: string;
}

export interface StudentClearanceResponse {
  template_id: string;
  session_id?: string | null;
  name: string;
  unit_name: string;
  officer_name: string;
  status: ProgressStatus;
  is_locked: boolean;
  can_review: boolean;
  steps: StudentStepResponse[];
}

export interface StudentCreate {
  full_name: string;
  matric_number: string;
  email: string;
  academic_unit_id: string;
  level: number;
}

export interface StudentDetailResponse {
  student: StudentListItemResponse;
  clearances: StudentClearanceResponse[];
  history: StudentHistoryEventResponse[];
  reminder: StudentReminderResponse;
}

export interface StudentEmailResponse {
  user: UserResponse;
  level: number;
  affiliated_units?: string[];
  id?: string | null;
  matric_number: string;
  academic_unit?: string | null;
  invitation_sent: boolean;
}

export interface StudentEmailUpdate {
  email: string;
}

export interface StudentHistoryEventResponse {
  kind: HistoryEventKind;
  subject?: string | null;
  actor_name?: string | null;
  happened_at: string;
}

export interface StudentInvitationsResponse {
  sent_count: number;
  failed_count: number;
  remaining_count: number;
}

export interface StudentLevelOption {
  value: number;
  label: string;
}

export interface StudentListCheckResponse {
  total_rows: number;
  ready_count: number;
  skipped_count: number;
  error_count: number;
  skipped: StudentListRowResponse[];
  errors: StudentListRowResponse[];
}

export interface StudentListCommitResponse {
  imported_count: number;
  skipped_count: number;
  error_count: number;
  invitations_remaining: number;
}

export interface StudentListItemResponse {
  id: string;
  full_name: string;
  profile_picture?: string | null;
  matric_number: string;
  email: string;
  department_name?: string | null;
  level: number;
  registration_status: StudentRegistrationStatus;
  registered_at?: string | null;
  clearance_status: ProgressStatus;
  cleared_clearances: number;
  total_clearances: number;
}

export interface StudentListRowResponse {
  row: number;
  full_name: string;
  matric_number: string;
  problem: string;
}

export interface StudentLookupCreate {
  matric_number?: string | null;
  email?: string | null;
}

export interface StudentLookupResponse {
  status: StudentLookupStatus;
  can_register: boolean;
  masked_email?: string | null;
}

export type StudentLookupStatus = 'found' | 'already_registered' | 'not_found';

export interface StudentRegistrationRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  matric_number: string;
  academic_unit_id: string;
  level?: Level;
}

export interface StudentRegistrationResponse {
  user: UserResponse;
  level: number;
  affiliated_units?: string[];
  id?: string | null;
  matric_number: string;
  academic_unit?: string | null;
}

export type StudentRegistrationStatus = 'registered' | 'pending';

export interface StudentRegistrationUnitsResponse {
  academic_units?: RegistrationUnitNode[];
  non_academic_units?: RegistrationUnitNode[];
  levels?: StudentLevelOption[];
}

export interface StudentReminderResponse {
  open_step_count: number;
  title: string;
  body: string;
  can_send: boolean;
  next_allowed_at?: string | null;
}

export interface StudentResponse {
  user: UserResponse;
  level: number;
  affiliated_units?: string[];
  id?: string | null;
  matric_number: string;
  academic_unit?: string | null;
}

export interface StudentSearchGroupResponse {
  items: StudentSearchResultResponse[];
  total_count: number;
}

export interface StudentSearchResultResponse {
  id: string;
  full_name: string;
  matric_number: string;
  profile_picture?: string | null;
  clearance_status: ProgressStatus;
}

export type StudentSortOrder = 'name' | 'matric_number' | 'newest_first';

export interface StudentStepResponse {
  id?: string | null;
  name: string;
  status: StepProgressStatus;
  can_review: boolean;
}

export interface TemplateDependencySummaryResponse {
  id: string;
  name: string;
}

export interface TokenRefreshCreate {
  refresh: string;
}

export interface TokenRefreshResponse {
  access: string;
  refresh: string;
}

export interface TokenVerifyInput {
  token: string;
}

export interface UnitClearanceResponse {
  id: string;
  name: string;
  is_published: boolean;
  step_count: number;
}

export interface UnitCreateRequest {
  name: string;
  code_name?: string | null;
  unit_type?: UnitType;
  parent_id?: string | null;
  permissions?: string[];
  identity_assets?: IdentityAssetsRequest;
}

export interface UnitGlanceResponse {
  unit_id: string;
  name: string;
  officer_name?: string | null;
  waiting_count: number;
  average_review_seconds?: number | null;
  cleared_percent?: number | null;
}

export interface UnitOfficerResponse {
  role_id: string;
  user_id: string;
  full_name: string;
  email: string;
  profile_picture?: string | null;
  role_name: string;
  status: string;
  permissions: string[];
  invited_at?: string | null;
}

export interface UnitOverviewItemResponse {
  id: string;
  name: string;
  code_name: string;
  unit_type: string;
  status: UnitStatus;
  permissions: string[];
  clearances: UnitClearanceResponse[];
  officers: UnitOfficerResponse[];
}

export type UnitRemovalOutcome = 'deleted' | 'deactivated';

export interface UnitRemovalResponse {
  unit_id: string;
  name: string;
  outcome: UnitRemovalOutcome;
}

export interface UnitResponse {
  id: string;
  identity_assets: IdentityAssets;
  permissions: string[];
  name: string;
  code_name: string;
  unit_type?: string;
  is_active?: boolean;
}

export type UnitStatus = 'active' | 'needs_officer';

export type UnitType = 'ACADEMIC' | 'NON_ACADEMIC';

export interface UnitUpdateRequest {
  name?: string | null;
  unit_type?: UnitType | null;
  permissions?: string[] | null;
  identity_assets?: IdentityAssetsRequest | null;
  is_active?: boolean | null;
}

export interface UnitsOverviewResponse {
  stats: UnitsStatsResponse;
  items: UnitOverviewItemResponse[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface UnitsStatsResponse {
  unit_count: number;
  active_unit_count: number;
  needs_officer_count: number;
  officer_count: number;
  pending_invitation_count: number;
}

export interface UserResponse {
  id?: string | null;
  username: string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  profile_picture?: string | null;
}

export interface VaultDashboardResponse {
  metrics: VaultStorageMetricsResponse;
  documents: VaultDocumentResponse[];
}

export interface VaultDocumentResponse {
  id: string;
  title: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
  used_in: ClearanceUsageResponse[];
  download_url: string;
}

export interface VaultStorageMetricsResponse {
  total_documents: number;
  storage_used_bytes: number;
  storage_used_mb: number;
  storage_quota_bytes: number;
  storage_quota_mb: number;
  storage_percentage: number;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  access: string;
  refresh: string;
}
