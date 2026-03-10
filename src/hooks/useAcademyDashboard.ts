/**
 * Academy dashboard hooks using React Query
 */

import { useQuery } from "@tanstack/react-query";
import { getDashboardStatistics, getCourses, getCourseDetail } from "../lib/api/academy";
import {
  AcademyDashboardStatistics,
  Course,
  CourseDetail,
  CourseListParams,
  PaginatedResponse,
} from "../types/api";

/**
 * Get academy dashboard statistics
 */
export const useAcademyDashboard = () => {
  return useQuery<AcademyDashboardStatistics, Error>({
    queryKey: ["academy", "dashboard"],
    queryFn: getDashboardStatistics,
  });
};

/**
 * Get paginated list of courses with filtering options
 * @param params Query parameters for filtering and pagination
 */
export const useAcademyCourses = (params?: CourseListParams) => {
  return useQuery<PaginatedResponse<Course>, Error>({
    queryKey: ["academy", "courses", params],
    queryFn: () => {
      if (import.meta.env.DEV) {
        console.log("[useAcademyCourses] Calling getCourses with params:", params);
      }
      return getCourses(params);
    },
    enabled: true, // Always enable the query
  });
};

/**
 * Get detailed information about a specific course
 * @param courseId Course UUID
 */
export const useCourseDetail = (courseId: string | undefined) => {
  return useQuery<CourseDetail, Error>({
    queryKey: ["academy", "courses", "detail", courseId],
    queryFn: () => {
      if (import.meta.env.DEV) {
        console.log("[useCourseDetail] Calling getCourseDetail with courseId:", courseId);
      }
      return getCourseDetail(courseId!);
    },
    enabled: !!courseId, // Only enable when courseId is provided
  });
};

