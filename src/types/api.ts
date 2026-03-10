/**
 * TypeScript types for API responses
 * Based on FRONTEND_API_GUIDE.md
 */

// Permission type
export interface Permission {
  id: string;
  name: string;
  code: string;
  description?: string;
}

// Role type (for project roles)
export interface Role {
  id: string;
  name: string;
  description?: string;
  is_default?: boolean; // Indicates if this is the default role for a project
  permissions: Permission[];
  member_count?: number;
  created_at?: string;
}

// Company Membership (from /api/auth/me/)
export interface CompanyMembership {
  id: string; // This is the company_id in the API response
  company_id?: string; // Optional for backward compatibility
  company_name: string;
  is_company_admin: boolean;
  /** When false, show plan selection (user has company but no subscription). */
  has_subscription?: boolean;
  created_at?: string;
  updated_at?: string;
}

// Project Membership (from /me API)
export interface ProjectMembership {
  id: string; // membership ID
  project_id: string;
  project_name: string;
  company_id: string;
  company_name: string;
  role: {
    id: string;
    name: string;
    description: string;
  };
  permissions: Permission[];
  permission_codes: string[]; // Array of permission codes for quick access
}

// User Info (from /api/auth/me/)
// When the user is not a platform super admin and has no CompanyMember, the backend
// sets onboarding_required: true and company_memberships: []. Use this to show
// onboarding (create company / first-time checkout) vs normal app.
export interface UserInfo {
  id: string;
  email: string;
  full_name: string;
  /** May be set by auth layer (e.g. Cognito); not always present in /me response. */
  cognito_username?: string;
  is_platform_super_admin: boolean;
  is_active?: boolean;
  /** True when user has no company (no CompanyMember). Show onboarding flow. */
  onboarding_required?: boolean;
  company_memberships: CompanyMembership[];
  project_memberships: ProjectMembership[];
  microsoft_email?: string;
  created_at?: string;
  last_login?: string;
}
export interface User {
  id: string;
  member_id?: string;
  email: string;
  full_name: string;
  microsoft_email?: string | null;
  role_id?: string;
  role_name?: string;
  is_platform_super_admin: boolean;
  is_active: boolean;
  created_at: string;
  last_login: string;
}

// Company
export interface Company {
  id: string;
  name: string;
  domain: string;
  is_active: boolean;
  member_count: number;
  created_at: string;
  updated_at: string;
}

// Project
export interface Project {
  id: string;
  company: string;
  company_name: string;
  name: string;
  description: string;
  target_url: string;
  is_active: boolean;
  member_count: number;
  created_at: string;
}

// Company Member
export interface CompanyMember {
  id: string;
  company: string;
  company_name: string;
  user: string; // User ID (UUID)
  user_email: string;
  user_full_name: string;
  role_id?: string;
  role_name?: string;
  is_company_admin: boolean;
  created_at: string;
  updated_at?: string;
}

// Project Member
export interface ProjectMember {
  id: string;
  project: string;
  project_name: string;
  company_name?: string;
  user: {
    id: string;
    email: string;
    full_name: string;
  };
  role_id: string; // UUID format
  role_name: string;
  role_permissions: Permission[];
  created_at: string;
}

// API Request Types
export interface CreateCompanyRequest {
  name: string;
  domain: string;
}

export interface CreateProjectRequest {
  company: string;
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  target_url?: string;
}

export interface InviteAdminRequest {
  email: string;
  username: string;
  full_name: string;
  company_id: string;
}

export interface InviteMemberRequest {
  email: string;
  username: string;
  full_name: string;
  /** Role ID (UUID) assigned when company admin invites the member */
  role_id?: string;
}

export interface AssignProjectMemberRequest {
  user_id: string;
}

export interface UpdateProjectMemberRequest {
  role_id: string; // Required - role UUID (not role name)
}

/** Request body for PATCH /api/company-members/{member_id}/ (Company Admin: change member role) */
export interface UpdateCompanyMemberRequest {
  role: string; // Company role UUID
}

/** Request body for POST /api/company-members/{member_id}/reset-password/ */
export interface ResetCompanyMemberPasswordRequest {
  new_password: string;
  confirm_password: string;
}

/** Request body for POST /api/support/submit/ (contact support) */
export interface SupportSubmitRequest {
  /** User's message (max 5000 chars). Required. */
  query: string;
  /** Reply-to email. Required if not logged in. */
  email?: string;
  /** User's name. Optional; profile used if logged in and omitted. */
  name?: string;
  /** Subject line. Optional; default: "Support Request - Ablefield". */
  subject?: string;
}

// Paginated Response
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Academy Dashboard Statistics
export interface AcademyDashboardStatistics {
  overall_progress: number;
  completed: {
    count: number;
    total: number;
  };
  in_progress: {
    count: number;
  };
  certificates_earned: number;
}

// Academy Course Tag
export interface CourseTag {
  id: string;
  name: string;
  slug: string;
}

// Academy Course
export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  short_description?: string;
  thumbnail_url: string | null;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  level_color: string;
  language: string;
  instructor: string;
  duration_minutes: number;
  lesson_count: number;
  is_enrolled: boolean;
  enrollment_status: "not_enrolled" | "in_progress" | "completed";
  progress_percent: number;
  is_completed: boolean;
  action_button: "enroll" | "continue_learning" | "view_certificate" | "retake";
  tags: CourseTag[];
  created_at: string;
  updated_at: string;
}

// Course List Query Parameters
export interface CourseListParams {
  q?: string; // Search query
  category?: string; // Filter by category
  level?: "beginner" | "intermediate" | "advanced"; // Filter by level
  tag?: string; // Filter by tag slug
  published?: boolean; // Filter by published status
  page?: number; // Page number for pagination
}

// Instructor Info
export interface InstructorInfo {
  name: string;
  id: string;
  email: string;
}

// Lesson Navigation
export interface LessonNavigationItem {
  id: string;
  title: string;
  slug: string;
}

export interface LessonNavigation {
  current_lesson_number: number;
  total_lessons: number;
  previous_lesson: LessonNavigationItem | null;
  next_lesson: LessonNavigationItem | null;
}

// Current Lesson
export interface CurrentLesson {
  id: string;
  title: string;
  slug: string;
  playback_url: string;
}

// Course Content Item
export interface CourseContentItem {
  id: string;
  title: string;
  slug: string;
  order: number;
  duration_seconds: number;
  duration_minutes: number;
  is_preview: boolean;
  status: "completed" | "current" | null;
  is_locked: boolean;
  playback_url?: string; // Video playback URL for the lesson
}

// What You'll Learn Item
export interface WhatYoullLearnItem {
  name: string;
  slug: string;
}

// Course Detail (extended course information)
export interface CourseDetail
  extends Omit<
    Course,
    "duration_minutes" | "lesson_count" | "enrollment_status"
  > {
  instructor_info: InstructorInfo;
  duration_seconds: number;
  duration_minutes: number;
  rating: number;
  enrollment_count: number;
  is_published: boolean;
  published_at: string | null;
  current_lesson: CurrentLesson | null;
  lesson_navigation: LessonNavigation;
  course_content: CourseContentItem[];
  what_youll_learn: WhatYoullLearnItem[];
  enrollment_status: "active" | "in_progress" | "completed" | "not_enrolled";
  last_lesson_id: string | null;
  lessons?: any[]; // Can be typed more specifically if needed
  modules?: any[]; // Can be typed more specifically if needed
}
