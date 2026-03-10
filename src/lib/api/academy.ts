/**
 * Academy API endpoints
 */

import { api2 } from "../api";
import {
  AcademyDashboardStatistics,
  Course,
  CourseDetail,
  CourseListParams,
  PaginatedResponse,
} from "../../types/api";

/**
 * Get dashboard statistics for academy section
 */
export const getDashboardStatistics =
  async (): Promise<AcademyDashboardStatistics> => {
    const response = await api2.get<AcademyDashboardStatistics>(
      "/api/academy/dashboard/"
    );
    return response.data;
  };

/**
 * Get paginated list of courses with filtering options
 * @param params Query parameters for filtering and pagination
 */
export const getCourses = async (
  params?: CourseListParams
): Promise<PaginatedResponse<Course>> => {
  const queryParams: Record<string, string> = {};

  if (params?.q) {
    queryParams.q = params.q;
  }
  if (params?.category) {
    queryParams.category = params.category;
  }
  if (params?.level) {
    queryParams.level = params.level;
  }
  if (params?.tag) {
    queryParams.tag = params.tag;
  }
  if (params?.published !== undefined) {
    queryParams.published = params.published.toString();
  }
  if (params?.page) {
    queryParams.page = params.page.toString();
  }

  const response = await api2.get<PaginatedResponse<Course>>(
    "/api/academy/courses/",
    {
      params: queryParams,
    }
  );
  return response.data;
};

/**
 * Get detailed information about a specific course
 * @param courseId Course UUID
 */
export const getCourseDetail = async (
  courseId: string
): Promise<CourseDetail> => {
  const response = await api2.get<CourseDetail>(
    `/api/academy/courses/${courseId}/`
  );
  return response.data;
};

/**
 * Update lesson progress
 * @param lessonId Lesson UUID
 * @param positionSeconds Current position in seconds
 * @param isCompleted Whether the lesson is completed
 */
export const updateLessonProgress = async (
  lessonId: string,
  positionSeconds?: number,
  isCompleted?: boolean
): Promise<void> => {
  const body: {
    lesson_id: string;
    position_seconds?: number;
    is_completed?: boolean;
  } = {
    lesson_id: lessonId,
  };

  if (positionSeconds !== undefined) {
    body.position_seconds = positionSeconds;
  }

  if (isCompleted !== undefined) {
    body.is_completed = isCompleted;
  }

  await api2.patch("/api/academy/progress/", body);
};
