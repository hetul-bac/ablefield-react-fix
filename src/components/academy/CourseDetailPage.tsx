import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { Breadcrumb } from "../Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
  Play,
  CheckCircle2,
  Clock,
  BookOpen,
  Video,
  FileText,
  Target,
  Zap,
  ChevronLeft,
  ChevronRight,
  Award,
  Download,
  Lock,
  Star,
  Users,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "../../lib/toast-notifications";
import { motion } from "motion/react";
import { useCourseDetail } from "../../hooks/useAcademyDashboard";
import { updateLessonProgress } from "../../lib/api/academy";
import { useQueryClient } from "@tanstack/react-query";

interface Lesson {
  id: string;
  title: string;
  type: "video" | "reading" | "quiz" | "interactive";
  duration: string;
  completed: boolean;
  locked: boolean;
  videoUrl?: string;
}

interface CourseData {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  duration: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  category: string;
  instructor: string;
  enrolled: number;
  rating: number;
  progress: number;
  completed: boolean;
  certificateAvailable: boolean;
  lessons: Lesson[];
  skills: string[];
}

const mockCourseData: Record<string, CourseData> = {
  "getting-started": {
    id: "getting-started",
    title: "Getting Started with Ablefield",
    description: "Learn the basics of setting up your workspace and running your first accessibility scan",
    longDescription: "This comprehensive introductory course will guide you through every aspect of the Ablefield platform. You'll learn how to set up your workspace, configure your first project, run accessibility scans, interpret results, and generate compliance reports. Perfect for new users who want to get up and running quickly.",
    duration: "12 min",
    difficulty: "beginner",
    category: "Fundamentals",
    instructor: "Sarah Chen",
    enrolled: 3247,
    rating: 4.8,
    progress: 100,
    completed: true,
    certificateAvailable: true,
    lessons: [
      { id: "1", title: "Welcome to Ablefield", type: "video", duration: "2 min", completed: true, locked: false },
      { id: "2", title: "Platform Overview", type: "video", duration: "4 min", completed: true, locked: false },
      { id: "3", title: "Your First Scan", type: "interactive", duration: "5 min", completed: true, locked: false },
      { id: "4", title: "Knowledge Check", type: "quiz", duration: "1 min", completed: true, locked: false },
    ],
    skills: ["Platform Navigation", "Scan Configuration", "Results Interpretation", "Report Generation"],
  },
  "wcag-fundamentals": {
    id: "wcag-fundamentals",
    title: "WCAG 2.1 Fundamentals",
    description: "Understand the core principles of web accessibility and WCAG compliance standards",
    longDescription: "Master the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standards. This course covers the four principles of accessibility (Perceivable, Operable, Understandable, Robust), common accessibility issues, testing methodologies, and best practices for creating accessible web content.",
    duration: "25 min",
    difficulty: "beginner",
    category: "Accessibility",
    instructor: "Michael Rodriguez",
    enrolled: 2891,
    rating: 4.9,
    progress: 100,
    completed: true,
    certificateAvailable: true,
    lessons: [
      { id: "1", title: "Introduction to WCAG", type: "video", duration: "5 min", completed: true, locked: false },
      { id: "2", title: "The Four Principles", type: "reading", duration: "8 min", completed: true, locked: false },
      { id: "3", title: "Level A, AA, AAA Explained", type: "video", duration: "6 min", completed: true, locked: false },
      { id: "4", title: "Testing Techniques", type: "interactive", duration: "4 min", completed: true, locked: false },
      { id: "5", title: "Final Assessment", type: "quiz", duration: "2 min", completed: true, locked: false },
    ],
    skills: ["WCAG 2.1", "Accessibility Principles", "Compliance Testing", "Best Practices"],
  },
  "pdf-accessibility": {
    id: "pdf-accessibility",
    title: "PDF Accessibility Testing",
    description: "Master PDF/UA compliance testing with hands-on examples and best practices",
    longDescription: "Learn how to create and test accessible PDF documents that comply with PDF/UA standards. This course covers tagging structures, reading order, alternative text for images, form fields, and using accessibility checking tools like Adobe Acrobat Pro DC.",
    duration: "18 min",
    difficulty: "intermediate",
    category: "Accessibility",
    instructor: "Jennifer Park",
    enrolled: 1543,
    rating: 4.7,
    progress: 65,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "PDF Accessibility Basics", type: "video", duration: "4 min", completed: true, locked: false },
      { id: "2", title: "Tagging and Structure", type: "interactive", duration: "6 min", completed: true, locked: false },
      { id: "3", title: "Testing with Tools", type: "video", duration: "5 min", completed: false, locked: false },
      { id: "4", title: "Remediation Strategies", type: "reading", duration: "3 min", completed: false, locked: true },
    ],
    skills: ["PDF/UA Standards", "Document Tagging", "Accessibility Tools", "Remediation"],
  },
  "hipaa-compliance": {
    id: "hipaa-compliance",
    title: "HIPAA Compliance Module",
    description: "Complete guide to HIPAA compliance including PHI handling and security requirements",
    longDescription: "Comprehensive training on HIPAA regulations and compliance requirements. Learn about Protected Health Information (PHI), security rules, privacy rules, breach notification requirements, and how to implement proper safeguards using Ablefield's compliance tools.",
    duration: "45 min",
    difficulty: "advanced",
    category: "Compliance",
    instructor: "Dr. Robert Martinez",
    enrolled: 892,
    rating: 4.9,
    progress: 30,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "HIPAA Overview", type: "video", duration: "8 min", completed: true, locked: false },
      { id: "2", title: "Privacy Rule Fundamentals", type: "reading", duration: "10 min", completed: true, locked: false },
      { id: "3", title: "Security Rule Requirements", type: "video", duration: "12 min", completed: false, locked: false },
      { id: "4", title: "PHI Handling Best Practices", type: "interactive", duration: "10 min", completed: false, locked: true },
      { id: "5", title: "Breach Notification", type: "reading", duration: "5 min", completed: false, locked: true },
    ],
    skills: ["HIPAA Regulations", "PHI Protection", "Security Controls", "Compliance Auditing"],
  },
  "connector-setup": {
    id: "connector-setup",
    title: "Setting Up Connectors",
    description: "Configure AWS, Okta, SAP, and Salesforce integrations for automated compliance data collection",
    longDescription: "Step-by-step guide to configuring connector integrations for automated compliance evidence collection. Learn how to set up OAuth authentication, configure webhooks, map data fields, and troubleshoot common integration issues.",
    duration: "22 min",
    difficulty: "intermediate",
    category: "Integrations",
    instructor: "Alex Thompson",
    enrolled: 1276,
    rating: 4.6,
    progress: 0,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "Connector Overview", type: "video", duration: "4 min", completed: false, locked: false },
      { id: "2", title: "OAuth Configuration", type: "interactive", duration: "8 min", completed: false, locked: true },
      { id: "3", title: "AWS Integration", type: "video", duration: "6 min", completed: false, locked: true },
      { id: "4", title: "Okta Setup", type: "video", duration: "4 min", completed: false, locked: true },
    ],
    skills: ["OAuth Setup", "API Integration", "Data Mapping", "Troubleshooting"],
  },
  "sox-itgc": {
    id: "sox-itgc",
    title: "SOX IT General Controls",
    description: "Learn about IT general controls for financial compliance and SOX auditing",
    longDescription: "Understand IT General Controls (ITGCs) required for SOX compliance. This course covers access controls, change management, backup and recovery procedures, and how to document and test controls effectively.",
    duration: "35 min",
    difficulty: "advanced",
    category: "Compliance",
    instructor: "Maria Santos",
    enrolled: 687,
    rating: 4.8,
    progress: 0,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "SOX Overview", type: "video", duration: "6 min", completed: false, locked: false },
      { id: "2", title: "IT General Controls", type: "reading", duration: "10 min", completed: false, locked: true },
      { id: "3", title: "Access Controls", type: "interactive", duration: "8 min", completed: false, locked: true },
      { id: "4", title: "Change Management", type: "video", duration: "7 min", completed: false, locked: true },
      { id: "5", title: "Testing Controls", type: "interactive", duration: "4 min", completed: false, locked: true },
    ],
    skills: ["SOX Compliance", "Access Controls", "Change Management", "Control Testing"],
  },
  "manual-testing": {
    id: "manual-testing",
    title: "Manual Accessibility Testing",
    description: "Perform comprehensive manual accessibility audits using keyboard navigation and screen readers",
    longDescription: "Learn essential manual testing techniques that go beyond automated scans. This course covers keyboard navigation testing, screen reader usage with JAWS and NVDA, visual inspection methods, and how to document findings effectively.",
    duration: "30 min",
    difficulty: "intermediate",
    category: "Accessibility",
    instructor: "David Kim",
    enrolled: 1832,
    rating: 4.7,
    progress: 15,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "Why Manual Testing Matters", type: "video", duration: "5 min", completed: true, locked: false },
      { id: "2", title: "Keyboard Navigation", type: "interactive", duration: "8 min", completed: false, locked: false },
      { id: "3", title: "Screen Reader Testing", type: "video", duration: "10 min", completed: false, locked: true },
      { id: "4", title: "Visual Inspection", type: "reading", duration: "4 min", completed: false, locked: true },
      { id: "5", title: "Documenting Findings", type: "interactive", duration: "3 min", completed: false, locked: true },
    ],
    skills: ["Keyboard Testing", "Screen Readers", "Visual Inspection", "Documentation"],
  },
  "api-integration": {
    id: "api-integration",
    title: "API Integration Guide",
    description: "Build automated workflows using the Ablefield REST API with code examples",
    longDescription: "Comprehensive guide to the Ablefield REST API. Learn how to authenticate, make API calls, handle responses, implement webhooks, and build automated compliance workflows. Includes code examples in JavaScript, Python, and cURL.",
    duration: "40 min",
    difficulty: "advanced",
    category: "Development",
    instructor: "Chris Johnson",
    enrolled: 543,
    rating: 4.9,
    progress: 0,
    completed: false,
    certificateAvailable: false,
    lessons: [
      { id: "1", title: "API Overview", type: "reading", duration: "5 min", completed: false, locked: false },
      { id: "2", title: "Authentication", type: "video", duration: "8 min", completed: false, locked: true },
      { id: "3", title: "Making API Calls", type: "interactive", duration: "12 min", completed: false, locked: true },
      { id: "4", title: "Webhook Setup", type: "video", duration: "10 min", completed: false, locked: true },
      { id: "5", title: "Building Workflows", type: "interactive", duration: "5 min", completed: false, locked: true },
    ],
    skills: ["REST API", "Authentication", "Webhooks", "Automation"],
  },
};

export function CourseDetailPage() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [currentLesson, setCurrentLesson] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastProgressUpdateRef = useRef<number>(0);
  const isProgressUpdatePendingRef = useRef<boolean>(false);
  const isLessonCompletedRef = useRef<boolean>(false);
  const currentLessonIdRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  // Fetch course details from API
  const {
    data: courseDetail,
    isLoading: isLoadingCourse,
    error: courseError,
    refetch: refetchCourseDetail,
  } = useCourseDetail(courseId);

  // Debug: Log API call
  if (import.meta.env.DEV) {
    console.log("[CourseDetailPage] courseId from params:", courseId);
    console.log("[CourseDetailPage] Course detail data:", courseDetail);
    console.log("[CourseDetailPage] Loading:", isLoadingCourse);
    console.log("[CourseDetailPage] Error:", courseError);
  }

  // Fallback to mock data if API fails or courseId is not available
  const course = courseDetail
    ? {
        id: courseDetail.id,
        title: courseDetail.title,
        description: courseDetail.short_description || courseDetail.description,
        longDescription: courseDetail.description,
        duration: `${courseDetail.duration_minutes} min`,
        difficulty: courseDetail.level,
        category: courseDetail.category,
        instructor: courseDetail.instructor_info.name,
        enrolled: courseDetail.enrollment_count,
        rating: courseDetail.rating,
        progress: Math.round(courseDetail.progress_percent),
        completed: courseDetail.is_completed,
        skills: courseDetail.what_youll_learn?.map((item) => item.name) || [],
        lessons: courseDetail.course_content?.map((item, index) => ({
          id: item.id,
          title: item.title,
          type: "video" as const,
          duration: `${item.duration_minutes} min`,
          completed: item.status === "completed",
          locked: false, // Unlock all lessons for now
          videoUrl: item.playback_url || undefined, // Use playback_url directly from lesson object
        })) || [],
      }
    : mockCourseData[courseId || "getting-started"] || mockCourseData["getting-started"];

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return <Badge className="bg-green-100 text-green-700 border-0">Beginner</Badge>;
      case "intermediate":
        return <Badge className="bg-yellow-100 text-yellow-700 border-0">Intermediate</Badge>;
      case "advanced":
        return <Badge className="bg-red-100 text-red-700 border-0">Advanced</Badge>;
      default:
        return null;
    }
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="w-4 h-4" />;
      case "interactive":
        return <Zap className="w-4 h-4" />;
      case "reading":
        return <BookOpen className="w-4 h-4" />;
      case "quiz":
        return <Target className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const handleStartLesson = (lessonIndex: number) => {
    if (course.lessons[lessonIndex].locked) {
      showSuccessToast("Complete previous lessons to unlock this one");
      return;
    }
    setCurrentLesson(lessonIndex);
    // Video will automatically update via useEffect when currentLesson changes
  };

  // Get current video URL for the selected lesson
  const getCurrentVideoUrl = (): string | undefined => {
    // Get URL directly from the lesson object
    const lesson = course.lessons[currentLesson];
    return lesson?.videoUrl;
  };

  // Update video source when lesson changes (only when lesson ID actually changes)
  useEffect(() => {
    const lesson = course.lessons[currentLesson];
    const lessonId = lesson?.id;

    // Only reload video if the lesson ID has actually changed
    if (lessonId && lessonId !== currentLessonIdRef.current) {
      if (videoRef.current) {
        const videoUrl = getCurrentVideoUrl();
        if (videoUrl) {
          videoRef.current.src = videoUrl;
          videoRef.current.load();
        }
      }

      // Reset progress tracking when lesson changes
      lastProgressUpdateRef.current = 0;
      isProgressUpdatePendingRef.current = false;
      isLessonCompletedRef.current = false;
      currentLessonIdRef.current = lessonId;
    }
  }, [currentLesson, course.lessons]);

  // Set up video progress tracking
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const lesson = course.lessons[currentLesson];
    if (!lesson) return;

    // Set completion status based on lesson state
    isLessonCompletedRef.current = lesson.completed || false;

    // Update progress every 10 seconds (with pending check to prevent multiple calls)
    const handleTimeUpdate = async () => {
      const currentTime = Math.floor(video.currentTime);
      const duration = video.duration;
      
      // Check if video has reached 60% completion
      if (
        duration > 0 &&
        !isLessonCompletedRef.current &&
        !lesson.completed &&
        (currentTime / duration) >= 0.6 &&
        !isProgressUpdatePendingRef.current
      ) {
        isProgressUpdatePendingRef.current = true;
        isLessonCompletedRef.current = true;
        try {
          await updateLessonProgress(lesson.id, undefined, true);
          showSuccessToast("Lesson completed!");
          
          // Refetch course detail to update progress
          if (refetchCourseDetail) {
            await refetchCourseDetail();
          }
          
          // Refetch dashboard after completion
          await queryClient.invalidateQueries({ queryKey: ["academy", "dashboard"] });
        } catch (error) {
          console.error("Error completing lesson:", error);
          showErrorToast("Failed to mark lesson as completed");
          isLessonCompletedRef.current = false; // Reset on error so it can retry
        } finally {
          isProgressUpdatePendingRef.current = false;
        }
        return; // Exit early after marking as completed
      }
      
      // Only update progress if:
      // 1. At least 10 seconds have passed since last update
      // 2. No progress update is currently pending
      // 3. Lesson hasn't been completed yet
      if (
        currentTime - lastProgressUpdateRef.current >= 10 &&
        !isProgressUpdatePendingRef.current &&
        !isLessonCompletedRef.current
      ) {
        isProgressUpdatePendingRef.current = true;
        try {
          await updateLessonProgress(lesson.id, currentTime);
          lastProgressUpdateRef.current = currentTime;
          
          // Refetch dashboard after progress update
          await queryClient.invalidateQueries({ queryKey: ["academy", "dashboard"] });
        } catch (error) {
          console.error("Error updating progress:", error);
          // Don't show error toast for progress updates to avoid spam
        } finally {
          isProgressUpdatePendingRef.current = false;
        }
      }
    };

    // Mark lesson as completed when video ends
    const handleVideoEnd = async () => {
      // Prevent multiple simultaneous calls
      if (isProgressUpdatePendingRef.current) {
        return;
      }

      isProgressUpdatePendingRef.current = true;
      
      try {
        // Always call the API to mark lesson as completed when video ends
        await updateLessonProgress(lesson.id, undefined, true);
        isLessonCompletedRef.current = true;
        
        // Only show success toast if lesson wasn't already completed
        if (!lesson.completed) {
          showSuccessToast("Lesson completed!");
        }
        
        // Refetch course detail to update progress (but don't reload video)
        if (refetchCourseDetail) {
          await refetchCourseDetail();
        }
        
        // Refetch dashboard after completion
        await queryClient.invalidateQueries({ queryKey: ["academy", "dashboard"] });
      } catch (error) {
        console.error("Error completing lesson:", error);
        showErrorToast("Failed to mark lesson as completed");
        isLessonCompletedRef.current = false; // Reset on error
      } finally {
        isProgressUpdatePendingRef.current = false;
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("ended", handleVideoEnd);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("ended", handleVideoEnd);
      // Reset pending flag when cleanup
      isProgressUpdatePendingRef.current = false;
    };
  }, [currentLesson, course.lessons, refetchCourseDetail, queryClient]);

  // Get current lesson title and duration
  const getCurrentLessonInfo = () => {
    const lesson = course.lessons[currentLesson];
    return {
      title: lesson?.title || "Select a lesson to begin",
      duration: lesson?.duration || "0:00",
    };
  };

  const handleDownloadCertificate = () => {
    showSuccessToast("Certificate downloaded!");
  };

  const breadcrumbItems = [
    { label: "Academy", href: "/academy" },
    { label: course.title },
  ];

  // Show loading state
  if (isLoadingCourse) {
    return (
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto">
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              Loading course details...
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Show error state
  if (courseError && !courseDetail) {
    return (
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto">
          <Card className="p-8">
            <div className="text-center text-destructive">
              Failed to load course details. Please try again.
            </div>
            <div className="text-center mt-4">
              <Button onClick={() => navigate("/academy")} variant="outline">
                Back to Academy
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title={course.title}
        description={course.description}
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto space-y-6">
          {/* Course Header Info */}
          <div className="flex items-center gap-2 flex-wrap">
            {getDifficultyBadge(course.difficulty)}
            <Badge variant="outline">{course.category}</Badge>
            {course.completed && (
              <Badge className="bg-green-100 text-green-700 border-0">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Completed
              </Badge>
            )}
            <div className="flex items-center gap-1 ml-auto">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm">{course.rating}</span>
              <span className="text-sm text-muted-foreground ml-2">
                <Users className="w-4 h-4 inline mr-1" />
                {course.enrolled.toLocaleString()} enrolled
              </span>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Video & Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Video Player */}
              <Card>
                <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden">
                  {getCurrentVideoUrl() ? (
                    <video
                      ref={videoRef}
                      src={getCurrentVideoUrl()}
                      className="w-full h-full object-contain"
                      controls
                      playsInline
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand-blue/20 to-brand-teal/20 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center mx-auto mb-4">
                      <Play className="w-10 h-10 text-brand-blue ml-1" />
                    </div>
                        <p className="text-muted-foreground font-medium">
                          {getCurrentLessonInfo().title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-2">
                          Video URL not available
                    </p>
                  </div>
                    </div>
                  )}
                </div>
                <div className="p-4 border-t">
                  <div className="flex items-center justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentLesson(Math.max(0, currentLesson - 1))}
                      disabled={currentLesson === 0}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      Lesson {currentLesson + 1} of {course.lessons.length}
                    </span>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentLesson(Math.min(course.lessons.length - 1, currentLesson + 1))}
                      disabled={currentLesson === course.lessons.length - 1}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Course Details */}
              <Card className="p-6">
                <h2 className="text-2xl mb-3">About This Course</h2>
                <p className="text-muted-foreground mb-6">{course.longDescription}</p>

                <div className="space-y-4">
                  <div>
                    <h3 className="mb-2">What You'll Learn</h3>
                    <div className="flex flex-wrap gap-2">
                      {course.skills.map((skill, i) => (
                        <Badge key={i} variant="outline">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground">Instructor</p>
                      <p>{course.instructor}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {course.duration}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column - Progress & Lessons */}
            <div className="space-y-6">
              {/* Progress Card */}
              <Card className="p-6">
                <h3 className="mb-4">Your Progress</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Course Completion</span>
                      <span className="text-sm font-medium">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>

                  {course.completed && course.certificateAvailable ? (
                    <Button
                      className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                      onClick={handleDownloadCertificate}
                    >
                      <Award className="w-4 h-4 mr-2" />
                      Download Certificate
                    </Button>
                  ) : (
                    <Button
                      className="w-full bg-brand-blue hover:bg-brand-blue/90 text-white"
                      onClick={() => handleStartLesson(currentLesson)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {course.progress > 0 ? "Continue Learning" : "Start Course"}
                    </Button>
                  )}
                </div>
              </Card>

              {/* Lessons List */}
              <Card className="p-6">
                <h3 className="mb-4">Course Content</h3>
                <div className="space-y-2">
                  {course.lessons.map((lesson, index) => (
                    <button
                      key={lesson.id}
                      onClick={() => handleStartLesson(index)}
                      disabled={lesson.locked}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        currentLesson === index
                          ? "border-brand-blue bg-brand-blue/5"
                          : "border-gray-200 hover:border-brand-blue/50"
                      } ${lesson.locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 flex-1">
                          <div className={`w-6 h-6 rounded flex items-center justify-center ${
                            lesson.completed ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                          }`}>
                            {lesson.completed ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : lesson.locked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              getLessonIcon(lesson.type)
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{lesson.title}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Clock className="w-3 h-3" />
                              {lesson.duration}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

    </>
  );
}
