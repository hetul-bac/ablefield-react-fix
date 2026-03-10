import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "./PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { copyToClipboard } from "./utils/clipboard";
import {
  FileText,
  BookOpen,
  Code,
  Video,
  ExternalLink,
  Search,
  Play,
  CheckCircle2,
  Clock,
  Award,
  TrendingUp,
  Users,
  Lightbulb,
  GraduationCap,
  FileQuestion,
  Download,
  BookMarked,
  Target,
  Zap,
  ChevronRight,
  AlertCircle,
  Home,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "../lib/toast-notifications";
import { motion } from "motion/react";
import { VideoPlayerDialog } from "./VideoPlayerDialog";
import {
  useAcademyDashboard,
  useAcademyCourses,
} from "../hooks/useAcademyDashboard";

interface LearningModule {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  duration: string;
  type: "video" | "interactive" | "reading" | "quiz";
  difficulty: "beginner" | "intermediate" | "advanced";
  category: string;
  completed: boolean;
  progress: number;
  thumbnail?: string;
}

const learningModules: LearningModule[] = [
  {
    id: "getting-started",
    title: "Getting Started with Ablefield",
    description:
      "Learn the basics of setting up your workspace and running your first accessibility scan",
    duration: "12 min",
    type: "video",
    difficulty: "beginner",
    category: "Fundamentals",
    completed: true,
    progress: 100,
  },
  {
    id: "wcag-fundamentals",
    title: "WCAG 2.1 Fundamentals",
    description:
      "Understand the core principles of web accessibility and WCAG compliance standards",
    duration: "25 min",
    type: "interactive",
    difficulty: "beginner",
    category: "Accessibility",
    completed: true,
    progress: 100,
  },
  {
    id: "pdf-accessibility",
    title: "PDF Accessibility Testing",
    description:
      "Master PDF/UA compliance testing with hands-on examples and best practices",
    duration: "18 min",
    type: "video",
    difficulty: "intermediate",
    category: "Accessibility",
    completed: false,
    progress: 65,
  },
  {
    id: "hipaa-compliance",
    title: "HIPAA Compliance Module",
    description:
      "Complete guide to HIPAA compliance including PHI handling and security requirements",
    duration: "45 min",
    type: "interactive",
    difficulty: "advanced",
    category: "Compliance",
    completed: false,
    progress: 30,
  },
  {
    id: "connector-setup",
    title: "Setting Up Connectors",
    description:
      "Configure AWS, Okta, SAP, and Salesforce integrations for automated compliance data collection",
    duration: "22 min",
    type: "video",
    difficulty: "intermediate",
    category: "Integrations",
    completed: false,
    progress: 0,
  },
  {
    id: "sox-itgc",
    title: "SOX IT General Controls",
    description:
      "Learn about IT general controls for financial compliance and SOX auditing",
    duration: "35 min",
    type: "interactive",
    difficulty: "advanced",
    category: "Compliance",
    completed: false,
    progress: 0,
  },
  {
    id: "manual-testing",
    title: "Manual Accessibility Testing",
    description:
      "Perform comprehensive manual accessibility audits using keyboard navigation and screen readers",
    duration: "30 min",
    type: "video",
    difficulty: "intermediate",
    category: "Accessibility",
    completed: false,
    progress: 15,
  },
  {
    id: "api-integration",
    title: "API Integration Guide",
    description:
      "Build automated workflows using the Ablefield REST API with code examples",
    duration: "40 min",
    type: "reading",
    difficulty: "advanced",
    category: "Development",
    completed: false,
    progress: 0,
  },
];

const certificates = [
  {
    id: "1",
    title: "WCAG 2.1 Fundamentals",
    issuedDate: "November 2, 2024",
    courseId: "wcag-fundamentals",
  },
  {
    id: "2",
    title: "Getting Started with Ablefield",
    issuedDate: "October 28, 2024",
    courseId: "getting-started",
  },
];

export function AcademyPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  // Fetch dashboard statistics from API
  const { data: dashboardStats, isLoading: isLoadingStats } =
    useAcademyDashboard();

  // Build course list query parameters (memoized to prevent unnecessary re-renders)
  const courseParams = useMemo(() => {
    const params: {
      q?: string;
      category?: string;
      level?: "beginner" | "intermediate" | "advanced";
      published: boolean;
    } = {
      published: true, // Only show published courses
    };

    if (searchQuery) {
      params.q = searchQuery;
    }
    if (selectedCategory !== "all") {
      params.category = selectedCategory;
    }
    if (selectedDifficulty !== "all") {
      params.level = selectedDifficulty as
        | "beginner"
        | "intermediate"
        | "advanced";
    }

    return params;
  }, [searchQuery, selectedCategory, selectedDifficulty]);

  // Fetch courses from API
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useAcademyCourses(courseParams);

  // Debug: Log API call
  if (import.meta.env.DEV) {
    console.log("[AcademyPage] Course params:", courseParams);
    console.log("[AcademyPage] Courses data:", coursesData);
    console.log("[AcademyPage] Loading:", isLoadingCourses);
    console.log("[AcademyPage] Error:", coursesError);
  }

  // Helper function to format numbers (show encouraging message for zero values)
  const formatNumber = (value: number, message?: string): string => {
    return value === 0 ? message || "Start Learning" : value.toString();
  };

  // Use API data or fallback to calculated values
  const overallProgress = dashboardStats?.overall_progress ?? 0;
  const completedCount = dashboardStats?.completed.count ?? 0;
  const completedTotal =
    dashboardStats?.completed.total ??
    (coursesData?.results.length || learningModules.length);
  const inProgressCount = dashboardStats?.in_progress.count ?? 0;
  const certificatesEarned = dashboardStats?.certificates_earned ?? 0;

  // Get courses from API or fallback to hardcoded data
  const courses = coursesData?.results || [];
  const totalCourses = coursesData?.count || 0;

  // Get unique categories from API courses or fallback
  const categories =
    courses.length > 0
      ? ["all", ...new Set(courses.map((c) => c.category))]
      : ["all", ...new Set(learningModules.map((m) => m.category))];

  // Map API Course data to display format (for backward compatibility with existing UI)
  const mappedCourses = courses.map((course) => ({
    id: course.id,
    title: course.title,
    description: course.description,
    shortDescription: course.short_description || course.description, // Use short_description if available, fallback to description
    duration: `${course.duration_minutes} min`,
    type: "video" as const, // Default type, could be enhanced based on course data
    difficulty: course.level,
    category: course.category,
    completed: course.is_completed,
    progress: Math.round(course.progress_percent),
    thumbnail: course.thumbnail_url || undefined,
    slug: course.slug,
    enrollmentStatus: course.enrollment_status,
    actionButton: course.action_button,
  }));

  // Use API courses or fallback to hardcoded modules
  const displayModules =
    mappedCourses.length > 0 ? mappedCourses : learningModules;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className='w-4 h-4' />;
      case "interactive":
        return <Zap className='w-4 h-4' />;
      case "reading":
        return <BookOpen className='w-4 h-4' />;
      case "quiz":
        return <Target className='w-4 h-4' />;
      default:
        return <FileText className='w-4 h-4' />;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return (
          <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
            Beginner
          </Badge>
        );
      case "intermediate":
        return (
          <Badge className='bg-yellow-100 text-yellow-700 border-0 text-xs'>
            Intermediate
          </Badge>
        );
      case "advanced":
        return (
          <Badge className='bg-red-100 text-red-700 border-0 text-xs'>
            Advanced
          </Badge>
        );
      default:
        return null;
    }
  };

  const handleStartModule = (moduleId: string) => {
    navigate(`/academy/course/${moduleId}`);
  };

  const handleContinueModule = (moduleId: string) => {
    navigate(`/academy/course/${moduleId}`);
  };

  const handleViewCertificates = () => {
    navigate("/academy/certificates");
  };

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
        {/* Page Header with Tabs */}
        <PageHeader
          title='Ablefield Academy'
          description='Master accessibility testing, compliance, and integrations with interactive courses and tutorials'
          icon={<GraduationCap className='w-8 h-8 text-brand-blue' />}
          // View Certificates button hidden as of now
          // actions={
          //   <Button
          //     className='bg-brand-blue hover:bg-brand-blue/90 text-white'
          //     onClick={handleViewCertificates}
          //   >
          //     <Award className='w-4 h-4 mr-2' />
          //     View Certificates
          //   </Button>
          // }
          tabs={
            <TabsList className='grid w-full grid-cols-2 lg:w-auto lg:inline-grid'>
              <TabsTrigger value='overview' className='gap-2'>
                <Home className='w-4 h-4' />
                <span className='hidden sm:inline'>Overview</span>
              </TabsTrigger>
              <TabsTrigger value='courses' className='gap-2'>
                <BookOpen className='w-4 h-4' />
                <span className='hidden sm:inline'>Courses</span>
              </TabsTrigger>
              {/* Video Library, Documentation, and Contextual Help tabs hidden as of now */}
              {/* <TabsTrigger value='videos' className='gap-2'>
                <Video className='w-4 h-4' />
                <span className='hidden sm:inline'>Video Library</span>
                <span className='sm:hidden'>Videos</span>
              </TabsTrigger>
              <TabsTrigger value='documentation' className='gap-2'>
                <FileText className='w-4 h-4' />
                <span className='hidden sm:inline'>Documentation</span>
                <span className='sm:hidden'>Docs</span>
              </TabsTrigger>
              <TabsTrigger value='contextual-help' className='gap-2'>
                <Lightbulb className='w-4 h-4' />
                <span className='hidden sm:inline'>Contextual Help</span>
                <span className='sm:hidden'>Help</span>
              </TabsTrigger> */}
            </TabsList>
          }
        />

        {/* Main Content */}
        <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8'>
          {/* =================== OVERVIEW TAB =================== */}
          <TabsContent value='overview' className='space-y-6 mt-0 w-full'>
            {/* User Progress Stats */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'>
              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm text-muted-foreground'>
                    Overall Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-end gap-2 mb-2'>
                    <span
                      className={`text-3xl ${
                        overallProgress === 0 ? "text-muted-foreground" : ""
                      }`}
                    >
                      {isLoadingStats
                        ? "..."
                        : overallProgress === 0
                        ? formatNumber(overallProgress, "Start Learning")
                        : `${formatNumber(overallProgress)}%`}
                    </span>
                    {!isLoadingStats && overallProgress > 0 && (
                      <TrendingUp className='w-5 h-5 text-green-500 mb-1' />
                    )}
                  </div>
                  {!isLoadingStats && (
                    <Progress value={overallProgress} className='h-2' />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm text-muted-foreground'>
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center gap-2'>
                    <CheckCircle2 className='w-5 h-5 text-green-500' />
                    <span
                      className={`text-3xl ${
                        completedCount === 0 ? "text-muted-foreground" : ""
                      }`}
                    >
                      {isLoadingStats
                        ? "..."
                        : formatNumber(completedCount, "Start Learning")}
                    </span>
                    {completedCount > 0 && (
                      <span className='text-muted-foreground'>
                        / {completedTotal}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm text-muted-foreground'>
                    In Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center gap-2'>
                    <Clock className='w-5 h-5 text-yellow-500' />
                    <span
                      className={`text-3xl ${
                        inProgressCount === 0 ? "text-muted-foreground" : ""
                      }`}
                    >
                      {isLoadingStats
                        ? "..."
                        : formatNumber(inProgressCount, "Start Learning")}
                    </span>
                    {inProgressCount > 0 && (
                      <span className='text-muted-foreground'>courses</span>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm text-muted-foreground'>
                    Certificates Earned
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='flex items-center gap-2'>
                    <Award className='w-5 h-5 text-brand-blue' />
                    <span
                      className={`text-3xl ${
                        certificatesEarned === 0 ? "text-muted-foreground" : ""
                      }`}
                    >
                      {isLoadingStats
                        ? "..."
                        : formatNumber(certificatesEarned, "Start Learning")}
                    </span>
                    {certificatesEarned > 0 && (
                      <span className='text-muted-foreground'>earned</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Certificates List */}
            {/* My Certificates section hidden as of now */}
            {/* <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Award className='w-5 h-5 text-brand-blue' />
                  My Certificates
                </CardTitle>
                <CardDescription>
                  Certificates you've earned by completing courses
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-3'>
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className='flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-12 h-12 rounded-full bg-brand-blue/10 flex items-center justify-center'>
                        <Award className='w-6 h-6 text-brand-blue' />
                      </div>
                      <div>
                        <h3 className='font-medium'>{cert.title}</h3>
                        <p className='text-sm text-muted-foreground'>
                          Issued on {cert.issuedDate}
                        </p>
                      </div>
                    </div>
                    <div className='flex gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          showSuccessToast("Certificate downloaded!")
                        }
                      >
                        <Download className='w-4 h-4 mr-2' />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card> */}
          </TabsContent>

          {/* =================== COURSES TAB =================== */}
          <TabsContent value='courses' className='space-y-4 mt-0 w-full'>
            {/* Search and Filters */}
            <Card className='p-4'>
              <div className='flex flex-col md:flex-row gap-4'>
                <div className='flex-1 relative'>
                  <Search className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground' />
                  <Input
                    placeholder='Search courses...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className='pl-10'
                  />
                </div>

                <div className='flex gap-2'>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className='h-10 rounded-md border border-input bg-background px-3 py-2 text-sm'
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "all" ? "All Categories" : cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className='h-10 rounded-md border border-input bg-background px-3 py-2 text-sm'
                  >
                    <option value='all'>All Levels</option>
                    <option value='beginner'>Beginner</option>
                    <option value='intermediate'>Intermediate</option>
                    <option value='advanced'>Advanced</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Learning Modules */}
            {isLoadingCourses ? (
              <Card className='p-8'>
                <div className='text-center text-muted-foreground'>
                  Loading courses...
                </div>
              </Card>
            ) : coursesError ? (
              <Card className='p-8'>
                <div className='text-center text-destructive'>
                  Failed to load courses. Please try again.
                </div>
              </Card>
            ) : displayModules.length === 0 ? (
              <Card className='p-8'>
                <div className='text-center text-muted-foreground'>
                  No courses found.
                </div>
              </Card>
            ) : (
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4'>
                {displayModules.map((module, index) => (
                  <motion.div
                    key={module.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className='hover:shadow-md transition-shadow h-full'>
                      <CardHeader>
                        <div className='flex items-start justify-between gap-3 mb-2'>
                          <div className='flex-1'>
                            <div className='flex items-center gap-2 mb-2'>
                              <div className='w-8 h-8 rounded bg-brand-blue/10 flex items-center justify-center text-brand-blue'>
                                {getTypeIcon(module.type)}
                              </div>
                              <CardTitle className='text-lg'>
                                {module.title}
                              </CardTitle>
                            </div>
                            <CardDescription className='line-clamp-2'>
                              {module.shortDescription || module.description}
                            </CardDescription>
                          </div>
                          {module.completed && (
                            <CheckCircle2 className='w-5 h-5 text-green-500 flex-shrink-0' />
                          )}
                        </div>

                        <div className='flex flex-wrap items-center gap-2'>
                          <Badge variant='outline' className='text-xs'>
                            {module.category}
                          </Badge>
                          {getDifficultyBadge(module.difficulty)}
                          <Badge variant='outline' className='text-xs'>
                            <Clock className='w-3 h-3 mr-1' />
                            {module.duration}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent>
                        {module.progress > 0 && !module.completed && (
                          <div className='mb-4'>
                            <div className='flex items-center justify-between mb-1'>
                              <span className='text-xs text-muted-foreground'>
                                Progress
                              </span>
                              <span className='text-xs font-medium'>
                                {module.progress}%
                              </span>
                            </div>
                            <Progress value={module.progress} className='h-2' />
                          </div>
                        )}

                        <div className='flex gap-2'>
                          {module.completed ? (
                            <>
                              <Button
                                variant='outline'
                                className='flex-1'
                                onClick={() => handleStartModule(module.id)}
                              >
                                <Play className='w-4 h-4 mr-2' />
                                Review
                              </Button>
                              {/* Download certificate button hidden as of now */}
                              {/* <Button
                                variant='outline'
                                onClick={() =>
                                  showSuccessToast("Certificate downloaded!")
                                }
                              >
                                <Download className='w-4 h-4' />
                              </Button> */}
                            </>
                          ) : module.progress > 0 ? (
                            <Button
                              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white'
                              onClick={() => handleContinueModule(module.id)}
                            >
                              <Play className='w-4 h-4 mr-2' />
                              Continue Learning
                            </Button>
                          ) : (
                            <Button
                              className='flex-1 bg-brand-blue hover:bg-brand-blue/90 text-white'
                              onClick={() => handleStartModule(module.id)}
                            >
                              <Play className='w-4 h-4 mr-2' />
                              Start Course
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* =================== VIDEO LIBRARY TAB =================== */}
          <TabsContent value='videos' className='space-y-4 mt-0 w-full'>
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4'>
              {[
                {
                  title: "Quick Start: First Accessibility Scan",
                  duration: "5:32",
                  views: "12.5K",
                  category: "Getting Started",
                },
                {
                  title: "WCAG 2.1 AA Compliance Walkthrough",
                  duration: "15:45",
                  views: "8.2K",
                  category: "Accessibility",
                },
                {
                  title: "PDF Accessibility Testing Demo",
                  duration: "12:18",
                  views: "6.7K",
                  category: "Accessibility",
                },
                {
                  title: "AWS Compliance Connector Setup",
                  duration: "9:55",
                  views: "4.3K",
                  category: "Integrations",
                },
                {
                  title: "HIPAA Evidence Library Tour",
                  duration: "18:22",
                  views: "5.9K",
                  category: "Compliance",
                },
                {
                  title: "API Integration Best Practices",
                  duration: "22:10",
                  views: "3.1K",
                  category: "Development",
                },
              ].map((video, index) => (
                <Card
                  key={index}
                  className='hover:shadow-md transition-shadow cursor-pointer'
                >
                  <div className='aspect-video bg-gradient-to-br from-brand-blue/20 to-brand-teal/20 rounded-t-lg flex items-center justify-center relative'>
                    <div className='w-16 h-16 rounded-full bg-white/90 flex items-center justify-center'>
                      <Play className='w-8 h-8 text-brand-blue ml-1' />
                    </div>
                    <Badge className='absolute top-2 right-2 bg-black/70 text-white border-0'>
                      {video.duration}
                    </Badge>
                  </div>
                  <CardHeader className='pb-4'>
                    <CardTitle className='text-base'>{video.title}</CardTitle>
                    <div className='flex items-center justify-between pt-2'>
                      <Badge variant='outline' className='text-xs'>
                        {video.category}
                      </Badge>
                      <span className='text-xs text-muted-foreground flex items-center gap-1'>
                        <Users className='w-3 h-3' />
                        {video.views}
                      </span>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* =================== DOCUMENTATION TAB =================== */}
          <TabsContent value='documentation' className='space-y-4 mt-0 w-full'>
            <Accordion type='single' collapsible className='space-y-3'>
              {[
                {
                  title: "Compliance Integration Guide",
                  description:
                    "Learn how to integrate compliance data from AWS, Okta, ERP systems, and more to create a unified evidence store for regulatory compliance.",
                  badges: ["HIPAA §164.312", "DCAA", "AWS", "Okta"],
                  isNew: true,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>Overview</h4>
                        <p className='text-sm text-muted-foreground'>
                          This comprehensive guide walks you through integrating
                          compliance data from multiple sources into Ablefield's
                          unified evidence store. By connecting your AWS
                          infrastructure, Okta identity provider, ERP systems,
                          and other compliance tools, you can automatically
                          collect and organize evidence for HIPAA, SOX/ITGC, and
                          DCAA audits.
                        </p>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Key Topics Covered
                        </h4>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              AWS CloudTrail, IAM, and KMS integration for HIPAA
                              §164.312 compliance
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Okta identity logs and access control evidence
                              collection
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              SAP S/4HANA financial controls for SOX/ITGC audits
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Salesforce Health Cloud PHI tracking for
                              healthcare compliance
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Custom ERP connector configuration for DCAA labor
                              distribution
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
                        <p className='text-sm'>
                          <strong>Prerequisites:</strong> Active connectors
                          subscription, admin-level access, and API credentials
                          for each system you wish to integrate.
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  title: "WCAG Accessibility Testing",
                  description:
                    "Complete guide to website, manual, and PDF accessibility testing following WCAG 2.1 Level AA standards.",
                  badges: ["WCAG 2.1", "Level AA", "Automated Scans"],
                  isNew: false,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>
                          Introduction to WCAG 2.1
                        </h4>
                        <p className='text-sm text-muted-foreground'>
                          The Web Content Accessibility Guidelines (WCAG) 2.1
                          are the international standard for web accessibility.
                          This guide covers automated scanning, manual testing
                          procedures, and PDF/UA compliance to achieve Level AA
                          conformance.
                        </p>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>Testing Methods</h4>
                        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3'>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              Automated Scans
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Run comprehensive scans that detect ~30-40% of
                              accessibility issues automatically
                            </p>
                          </div>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              Manual Testing
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Use keyboard navigation and screen readers to test
                              interactive elements
                            </p>
                          </div>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              PDF Accessibility
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Validate PDF/UA compliance with tagged structure
                              and reading order
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Common WCAG Violations
                        </h4>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <AlertCircle className='w-4 h-4 text-red-600 shrink-0 mt-0.5' />
                            <span>
                              Missing alt text on images (1.1.1 Non-text
                              Content)
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <AlertCircle className='w-4 h-4 text-red-600 shrink-0 mt-0.5' />
                            <span>
                              Insufficient color contrast ratios (1.4.3 Contrast
                              Minimum)
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <AlertCircle className='w-4 h-4 text-red-600 shrink-0 mt-0.5' />
                            <span>
                              Keyboard navigation traps (2.1.2 No Keyboard Trap)
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <AlertCircle className='w-4 h-4 text-red-600 shrink-0 mt-0.5' />
                            <span>
                              Missing form labels (3.3.2 Labels or Instructions)
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  ),
                },
                {
                  title: "Connector Configuration",
                  description:
                    "Setup guides for AWS Compliance Suite, Okta, SAP S/4HANA, Salesforce Health Cloud, and more.",
                  badges: ["OAuth", "Webhooks", "API Keys"],
                  isNew: false,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>
                          Available Connectors
                        </h4>
                        <p className='text-sm text-muted-foreground mb-3'>
                          Ablefield offers 15+ enterprise connectors to
                          automatically collect compliance evidence from your
                          existing systems.
                        </p>
                      </div>

                      <div className='grid grid-cols-1 gap-3'>
                        <div className='border rounded-lg p-4'>
                          <div className='flex items-center gap-2 mb-2'>
                            <Badge variant='outline' className='text-xs'>
                              Cloud
                            </Badge>
                            <h5 className='font-medium'>
                              AWS Compliance Suite
                            </h5>
                          </div>
                          <p className='text-xs text-muted-foreground mb-2'>
                            Connect CloudTrail, IAM, KMS, and S3 for
                            infrastructure compliance
                          </p>
                          <p className='text-xs'>
                            <strong>Auth:</strong> OAuth 2.0 with IAM role
                            assumption
                          </p>
                        </div>

                        <div className='border rounded-lg p-4'>
                          <div className='flex items-center gap-2 mb-2'>
                            <Badge variant='outline' className='text-xs'>
                              Identity
                            </Badge>
                            <h5 className='font-medium'>Okta</h5>
                          </div>
                          <p className='text-xs text-muted-foreground mb-2'>
                            Sync user access logs, MFA status, and identity
                            governance
                          </p>
                          <p className='text-xs'>
                            <strong>Auth:</strong> OAuth 2.0 + API Token
                          </p>
                        </div>

                        <div className='border rounded-lg p-4'>
                          <div className='flex items-center gap-2 mb-2'>
                            <Badge variant='outline' className='text-xs'>
                              ERP
                            </Badge>
                            <h5 className='font-medium'>SAP S/4HANA</h5>
                          </div>
                          <p className='text-xs text-muted-foreground mb-2'>
                            Financial controls and SOX/ITGC compliance data
                          </p>
                          <p className='text-xs'>
                            <strong>Auth:</strong> OData API + Basic Auth
                          </p>
                        </div>

                        <div className='border rounded-lg p-4'>
                          <div className='flex items-center gap-2 mb-2'>
                            <Badge variant='outline' className='text-xs'>
                              Healthcare
                            </Badge>
                            <h5 className='font-medium'>
                              Salesforce Health Cloud
                            </h5>
                          </div>
                          <p className='text-xs text-muted-foreground mb-2'>
                            PHI access tracking and HIPAA audit trails
                          </p>
                          <p className='text-xs'>
                            <strong>Auth:</strong> OAuth 2.0 with JWT Bearer
                          </p>
                        </div>
                      </div>

                      <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                        <p className='text-sm'>
                          <strong>Setup Time:</strong> Most connectors can be
                          configured in 10-15 minutes. Enterprise connectors may
                          require IT approval for API access.
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  title: "REST API Documentation",
                  description:
                    "Complete API reference with authentication, endpoints, and code examples in multiple languages.",
                  badges: ["REST API", "Authentication", "Rate Limits"],
                  isNew: false,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>API Overview</h4>
                        <p className='text-sm text-muted-foreground'>
                          The Ablefield REST API allows you to programmatically
                          manage accessibility scans, retrieve compliance data,
                          and integrate with your existing workflows. All API
                          requests use HTTPS with OAuth 2.0 authentication.
                        </p>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Base URL & Authentication
                        </h4>
                        <div className='bg-gray-900 text-gray-100 rounded-lg p-4 text-sm font-mono'>
                          <p className='text-gray-400 mb-2'># Base URL</p>
                          <p className='mb-4'>https://api.ablefield.com/v1</p>

                          <p className='text-gray-400 mb-2'>
                            # Authentication Header
                          </p>
                          <p>Authorization: Bearer YOUR_API_TOKEN</p>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>Common Endpoints</h4>
                        <div className='space-y-2'>
                          <div className='border rounded-lg p-3'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Badge className='bg-green-600 text-white text-xs'>
                                GET
                              </Badge>
                              <code className='text-sm'>/scans</code>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              List all accessibility scans
                            </p>
                          </div>

                          <div className='border rounded-lg p-3'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Badge className='bg-blue-600 text-white text-xs'>
                                POST
                              </Badge>
                              <code className='text-sm'>/scans</code>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              Initiate a new website scan
                            </p>
                          </div>

                          <div className='border rounded-lg p-3'>
                            <div className='flex items-center gap-2 mb-1'>
                              <Badge className='bg-green-600 text-white text-xs'>
                                GET
                              </Badge>
                              <code className='text-sm'>
                                /compliance/evidence
                              </code>
                            </div>
                            <p className='text-xs text-muted-foreground'>
                              Retrieve compliance evidence from connectors
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>Rate Limits</h4>
                        <p className='text-sm text-muted-foreground'>
                          API rate limits vary by plan tier: Starter (100
                          req/min), Advanced (500 req/min), Enterprise
                          (unlimited).
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  title: "Policy Advisor Guide",
                  description:
                    "AI-powered policy generation for HIPAA, SOX/ITGC, and DCAA compliance with PHI/PII detection.",
                  badges: ["AI-Powered", "HIPAA", "SOX", "DCAA"],
                  isNew: true,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>
                          AI Policy Advisor
                        </h4>
                        <p className='text-sm text-muted-foreground'>
                          Ablefield's Policy Advisor uses advanced AI to
                          interpret complex regulatory requirements and generate
                          customized compliance policies tailored to your
                          organization. It analyzes evidence from your
                          connectors and identifies gaps in your current
                          policies.
                        </p>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Supported Regulations
                        </h4>
                        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3'>
                          <div className='border rounded-lg p-3 bg-blue-50'>
                            <h5 className='font-medium text-sm mb-1'>
                              HIPAA Healthcare
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              §164.312 Technical Safeguards, PHI encryption,
                              access controls
                            </p>
                          </div>
                          <div className='border rounded-lg p-3 bg-green-50'>
                            <h5 className='font-medium text-sm mb-1'>
                              SOX/ITGC Financial
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              IT general controls, change management,
                              segregation of duties
                            </p>
                          </div>
                          <div className='border rounded-lg p-3 bg-purple-50'>
                            <h5 className='font-medium text-sm mb-1'>
                              DCAA Workforce
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Labor distribution, timekeeping, project
                              accounting
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>Key Features</h4>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <Zap className='w-4 h-4 text-yellow-600 shrink-0 mt-0.5' />
                            <span>
                              AI Rule Interpreter translates regulations into
                              actionable policies
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <Zap className='w-4 h-4 text-yellow-600 shrink-0 mt-0.5' />
                            <span>
                              PHI/PII Detection scans your systems for sensitive
                              data exposure
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <Zap className='w-4 h-4 text-yellow-600 shrink-0 mt-0.5' />
                            <span>
                              Policy Gap Analysis identifies missing controls
                              and documentation
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <Zap className='w-4 h-4 text-yellow-600 shrink-0 mt-0.5' />
                            <span>
                              Custom Policy Templates generated for your
                              specific industry
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className='bg-purple-50 border border-purple-200 rounded-lg p-4'>
                        <p className='text-sm'>
                          <strong>AI Credits:</strong> Policy generation uses 50
                          AI credits per policy. Advanced plans include 5,000
                          monthly AI credits.
                        </p>
                      </div>
                    </div>
                  ),
                },
                {
                  title: "Manual Testing Procedures",
                  description:
                    "Step-by-step guide for manual accessibility testing using screen readers and keyboard navigation.",
                  badges: ["Screen Reader", "Keyboard Nav", "Best Practices"],
                  isNew: false,
                  content: (
                    <div className='space-y-4 pt-4'>
                      <div>
                        <h4 className='font-semibold mb-2'>
                          Why Manual Testing Matters
                        </h4>
                        <p className='text-sm text-muted-foreground'>
                          While automated scans detect 30-40% of accessibility
                          issues, manual testing is essential for evaluating
                          user experience with assistive technologies. This
                          guide covers keyboard navigation, screen reader
                          testing, and cognitive accessibility evaluation.
                        </p>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Keyboard Navigation Testing
                        </h4>
                        <div className='bg-gray-900 text-gray-100 rounded-lg p-4 space-y-2 text-sm'>
                          <p className='text-gray-400'>
                            Essential Keyboard Shortcuts
                          </p>
                          <div className='grid grid-cols-1 gap-2 mt-2'>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Tab
                              </kbd>{" "}
                              - Navigate forward
                            </div>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Shift+Tab
                              </kbd>{" "}
                              - Navigate backward
                            </div>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Enter
                              </kbd>{" "}
                              - Activate button/link
                            </div>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Space
                              </kbd>{" "}
                              - Toggle checkbox
                            </div>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Arrow Keys
                              </kbd>{" "}
                              - Navigate menus
                            </div>
                            <div>
                              <kbd className='bg-gray-700 px-2 py-1 rounded'>
                                Esc
                              </kbd>{" "}
                              - Close dialogs
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Screen Reader Setup
                        </h4>
                        <div className='space-y-2'>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              NVDA (Windows - Free)
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Download from nvaccess.org. Most popular free
                              screen reader.
                            </p>
                          </div>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              JAWS (Windows - Commercial)
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Industry standard for enterprise. Requires
                              license.
                            </p>
                          </div>
                          <div className='border rounded-lg p-3'>
                            <h5 className='font-medium text-sm mb-1'>
                              VoiceOver (macOS/iOS - Built-in)
                            </h5>
                            <p className='text-xs text-muted-foreground'>
                              Press Cmd+F5 to activate. No installation needed.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className='font-semibold mb-2'>
                          Testing Checklist
                        </h4>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              All interactive elements reachable via keyboard
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>Focus indicator always visible</span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Screen reader announces all content correctly
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Forms have proper labels and error messages
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='w-4 h-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              Dynamic content updates announced to screen
                              readers
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  ),
                },
              ].map((doc, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className='border border-gray-200 rounded-lg px-5 bg-white'
                >
                  <AccordionTrigger className='hover:no-underline py-4'>
                    <div className='flex items-start justify-between gap-4 w-full pr-4'>
                      <div className='flex-1 text-left'>
                        <div className='flex items-center gap-2 mb-2'>
                          <h3 className='text-lg'>{doc.title}</h3>
                          {doc.isNew && (
                            <Badge className='bg-blue-100 text-blue-700 border-0 text-xs'>
                              New
                            </Badge>
                          )}
                        </div>
                        <p className='text-sm text-muted-foreground mb-3'>
                          {doc.description}
                        </p>
                        <div className='flex flex-wrap gap-2'>
                          {doc.badges.map((badge, i) => (
                            <Badge
                              key={i}
                              variant='outline'
                              className='text-xs'
                            >
                              {badge}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-4'>
                    {doc.content}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {/* Understanding WCAG Compliance Levels */}
            <Card className='p-6'>
              <h2 className='text-xl text-brand-blue dark:text-white mb-4'>
                Understanding WCAG Compliance Levels
              </h2>
              <p className='text-sm text-muted-foreground mb-6'>
                The Web Content Accessibility Guidelines (WCAG) organize
                accessibility requirements into three levels of conformance.
                Each level builds upon the previous one, ensuring progressively
                better accessibility for all users.
              </p>

              <Accordion type='single' collapsible className='space-y-3'>
                {/* Level A */}
                <AccordionItem
                  value='level-a'
                  className='border border-gray-200 rounded-lg px-5 bg-white'
                >
                  <AccordionTrigger className='hover:no-underline py-4'>
                    <div className='flex items-center gap-3 w-full pr-4'>
                      <Badge variant='secondary' className='text-sm'>
                        Level A
                      </Badge>
                      <div className='flex-1 text-left'>
                        <h3 className='text-base'>
                          Essential Accessibility Features
                        </h3>
                        <span className='text-sm text-muted-foreground'>
                          Minimum Conformance
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-4'>
                    <div className='space-y-4 pt-4'>
                      <p className='text-sm text-muted-foreground'>
                        Level A represents the bare minimum of accessibility. If
                        your website doesn't meet Level A, some users will find
                        it impossible to access your content. This level
                        addresses the most severe accessibility barriers.
                      </p>
                      <div className='bg-gray-50 dark:bg-gray-950 rounded-md p-4 space-y-2'>
                        <p className='text-sm mb-2'>
                          <strong>Common Level A Examples:</strong>
                        </p>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Text alternatives:</strong> All images
                              must have alt text so screen readers can describe
                              them
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Keyboard navigation:</strong> Every
                              interactive element must work without a mouse
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>No keyboard traps:</strong> Users must be
                              able to navigate away from any element
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Page titles:</strong> Every page needs a
                              descriptive title
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-green-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Link purpose:</strong> Link text must
                              describe where the link goes
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Level AA */}
                <AccordionItem
                  value='level-aa'
                  className='border border-gray-200 rounded-lg px-5 bg-white'
                >
                  <AccordionTrigger className='hover:no-underline py-4'>
                    <div className='flex items-center gap-3 w-full pr-4'>
                      <Badge variant='default' className='text-sm'>
                        Level AA
                      </Badge>
                      <div className='flex-1 text-left'>
                        <h3 className='text-base'>
                          Enhanced Accessibility (Industry Standard)
                        </h3>
                        <span className='text-sm text-muted-foreground'>
                          Recommended Standard
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-4'>
                    <div className='space-y-4 pt-4'>
                      <p className='text-sm text-muted-foreground'>
                        Level AA is the standard that most organizations aim for
                        and is often required by law (including Section 508,
                        ADA, and international regulations). It addresses the
                        biggest and most common barriers for disabled users.
                      </p>
                      <div className='bg-gray-50 dark:bg-gray-950 rounded-md p-4 space-y-2'>
                        <p className='text-sm mb-2'>
                          <strong>Common Level AA Examples:</strong>
                        </p>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-blue-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Color contrast:</strong> Text must have at
                              least 4.5:1 contrast ratio (3:1 for large text)
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-blue-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Visible focus:</strong> Keyboard users
                              must see where their focus is on the page
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-blue-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Minimum target size:</strong> Clickable
                              elements should be at least 24x24 pixels
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-blue-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Status messages:</strong> Dynamic content
                              changes must be announced to screen readers
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-blue-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Language identification:</strong> Page
                              language must be declared and foreign phrases
                              marked
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Level AAA */}
                <AccordionItem
                  value='level-aaa'
                  className='border border-gray-200 rounded-lg px-5 bg-white'
                >
                  <AccordionTrigger className='hover:no-underline py-4'>
                    <div className='flex items-center gap-3 w-full pr-4'>
                      <Badge variant='outline' className='text-sm'>
                        Level AAA
                      </Badge>
                      <div className='flex-1 text-left'>
                        <h3 className='text-base'>
                          Premium Accessibility Experience
                        </h3>
                        <span className='text-sm text-muted-foreground'>
                          Highest Standard
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-4'>
                    <div className='space-y-4 pt-4'>
                      <p className='text-sm text-muted-foreground'>
                        Level AAA represents the highest and most stringent
                        level of accessibility. While it provides the best
                        experience for users with disabilities, it can be
                        challenging to achieve for all content types. Many
                        organizations target AAA for critical content while
                        maintaining AA for the rest.
                      </p>
                      <div className='bg-gray-50 dark:bg-gray-950 rounded-md p-4 space-y-2'>
                        <p className='text-sm mb-2'>
                          <strong>Common Level AAA Examples:</strong>
                        </p>
                        <ul className='space-y-2 text-sm text-muted-foreground'>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-purple-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Enhanced focus visibility:</strong> Focus
                              indicators must be fully visible and not obscured
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-purple-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Higher contrast:</strong> Text should have
                              7:1 contrast ratio (4.5:1 for large text)
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-purple-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Sign language:</strong> Provide sign
                              language interpretation for audio content
                            </span>
                          </li>
                          <li className='flex gap-2'>
                            <CheckCircle2 className='h-4 w-4 text-purple-600 shrink-0 mt-0.5' />
                            <span>
                              <strong>Enhanced readability:</strong> Simplified
                              language and reading level considerations
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Which Level to Target */}
                <AccordionItem
                  value='which-level'
                  className='border border-gray-200 rounded-lg px-5 bg-white'
                >
                  <AccordionTrigger className='hover:no-underline py-4'>
                    <div className='flex items-center gap-3 w-full pr-4'>
                      <AlertCircle className='h-5 w-5 text-brand-teal shrink-0' />
                      <div className='flex-1 text-left'>
                        <h3 className='text-base'>
                          Which Level Should You Target?
                        </h3>
                        <span className='text-sm text-muted-foreground'>
                          Guidance for choosing the right conformance level
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-4'>
                    <div className='space-y-3 text-sm text-muted-foreground pt-4'>
                      <p>
                        <strong>For most websites:</strong> Level AA is the
                        recommended standard. It balances robust accessibility
                        with practical implementation and meets most legal
                        requirements.
                      </p>
                      <p>
                        <strong>Government & public sector:</strong> Level AA is
                        typically required by law (Section 508 in the US, EN 301
                        549 in the EU).
                      </p>
                      <p>
                        <strong>Mission-critical content:</strong> Consider
                        Level AAA for essential services, legal documents, or
                        healthcare information.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>

            {/* Code Examples */}
            <Card className='p-6'>
              <h3 className='text-xl mb-4'>Popular Code Examples</h3>
              <Accordion type='single' collapsible className='space-y-3'>
                {[
                  {
                    title: "Scan a Website via API",
                    desc: "Initiate an accessibility scan programmatically",
                    lang: "JavaScript",
                    code: `// Initialize a new website scan
const response = await fetch('https://api.ablefield.com/v1/scans', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_TOKEN',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url: 'https://example.com',
    type: 'website',
    standard: 'WCAG_2_1_AA',
    includeSubpages: true,
    maxPages: 50
  })
});

const scan = await response.json();
console.log('Scan initiated:', scan.id);

// Poll for scan results
const checkStatus = async (scanId) => {
  const statusResponse = await fetch(
    \`https://api.ablefield.com/v1/scans/\${scanId}\`,
    {
      headers: { 'Authorization': 'Bearer YOUR_API_TOKEN' }
    }
  );
  const status = await statusResponse.json();
  return status;
};`,
                  },
                  {
                    title: "AWS Compliance Setup",
                    desc: "Connect to AWS IAM, KMS, and CloudTrail",
                    lang: "Python",
                    code: `import boto3
from ablefield import AblefieldClient

# Initialize Ablefield client
client = AblefieldClient(api_key='YOUR_API_TOKEN')

# Configure AWS connector
aws_connector = client.connectors.create(
    name='AWS Compliance Suite',
    type='aws',
    config={
        'region': 'us-east-1',
        'role_arn': 'arn:aws:iam::123456789012:role/AblefieldAccess',
        'services': ['cloudtrail', 'iam', 'kms', 's3'],
        'compliance_frameworks': ['HIPAA', 'SOX']
    }
)

# Start evidence collection
collection = client.evidence.collect(
    connector_id=aws_connector.id,
    framework='HIPAA',
    controls=['164.312(a)(1)', '164.312(e)(1)']
)

print(f"Collection started: {collection.id}")
print(f"Status: {collection.status}")`,
                  },
                  {
                    title: "Okta Integration",
                    desc: "Sync identity logs and access data",
                    lang: "Node.js",
                    code: `const { AblefieldClient } = require('@ablefield/sdk');
const client = new AblefieldClient({
  apiKey: process.env.ABLEFIELD_API_KEY
});

// Configure Okta connector
const oktaConnector = await client.connectors.create({
  name: 'Okta Identity Provider',
  type: 'okta',
  config: {
    domain: 'your-domain.okta.com',
    apiToken: process.env.OKTA_API_TOKEN,
    syncInterval: '1h',
    dataTypes: [
      'user_access_logs',
      'mfa_status',
      'group_memberships',
      'policy_violations'
    ]
  }
});

// Sync identity data
const syncResult = await client.connectors.sync(oktaConnector.id);

console.log(\`Synced \${syncResult.usersProcessed} users\`);
console.log(\`MFA enabled: \${syncResult.mfaEnabledCount}\`);
console.log(\`Policy violations: \${syncResult.violations.length}\`);`,
                  },
                  {
                    title: "Webhook Configuration",
                    desc: "Receive real-time compliance notifications",
                    lang: "cURL",
                    code: `# Create a webhook endpoint
curl -X POST https://api.ablefield.com/v1/webhooks \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://your-server.com/webhooks/ablefield",
    "events": [
      "scan.completed",
      "scan.failed",
      "compliance.violation_detected",
      "connector.sync_completed"
    ],
    "secret": "your_webhook_secret",
    "active": true
  }'

# Test webhook delivery
curl -X POST https://api.ablefield.com/v1/webhooks/test \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "webhook_id": "wh_1234567890",
    "event": "scan.completed"
  }'

# Webhook payload example:
# {
#   "event": "scan.completed",
#   "timestamp": "2024-11-14T10:30:00Z",
#   "data": {
#     "scan_id": "scan_abc123",
#     "url": "https://example.com",
#     "violations": 12,
#     "warnings": 8,
#     "passed": 145
#   }
# }`,
                  },
                ].map((example, index) => (
                  <AccordionItem
                    key={index}
                    value={`code-${index}`}
                    className='border border-gray-200 rounded-lg px-5 bg-white'
                  >
                    <AccordionTrigger className='hover:no-underline py-4'>
                      <div className='flex items-start justify-between gap-4 w-full pr-4'>
                        <div className='flex-1 text-left'>
                          <div className='flex items-center gap-2 mb-2'>
                            <Code className='w-5 h-5 text-brand-teal' />
                            <h4>{example.title}</h4>
                          </div>
                          <p className='text-sm text-muted-foreground mb-2'>
                            {example.desc}
                          </p>
                          <Badge variant='outline' className='text-xs'>
                            {example.lang}
                          </Badge>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className='pb-4'>
                      <div className='pt-4'>
                        <div className='bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto'>
                          <pre className='text-sm font-mono whitespace-pre'>
                            <code>{example.code}</code>
                          </pre>
                        </div>
                        <div className='flex gap-2 mt-4'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={async () => {
                              const success = await copyToClipboard(
                                example.code
                              );
                              if (success) {
                                showSuccessToast("Code copied to clipboard!");
                              } else {
                                showErrorToast("Failed to copy code");
                              }
                            }}
                          >
                            <Download className='w-4 h-4 mr-2' />
                            Copy Code
                          </Button>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() =>
                              window.open(
                                "https://docs.ablefield.com/api",
                                "_blank"
                              )
                            }
                          >
                            <ExternalLink className='w-4 h-4 mr-2' />
                            Full Documentation
                          </Button>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </TabsContent>

          {/* =================== CONTEXTUAL HELP TAB =================== */}
          <TabsContent
            value='contextual-help'
            className='space-y-4 mt-0 w-full'
          >
            {/* Quick Help Topics */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4'>
              <Card className='p-4 sm:p-5'>
                <div className='flex items-center gap-3 mb-1'>
                  <div className='w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                    <FileQuestion className='w-5 h-5 text-blue-600' />
                  </div>
                  <h3 className='text-lg'>FAQs</h3>
                </div>
                <div className='space-y-2'>
                  {[
                    "How do I run my first accessibility scan?",
                    "What is WCAG 2.1 Level AA compliance?",
                    "How do I configure connector integrations?",
                    "What are the pricing tiers and scan limits?",
                  ].map((faq, i) => (
                    <button
                      key={i}
                      className='w-full text-left p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm flex items-center justify-between group'
                    >
                      <span>{faq}</span>
                      <ChevronRight className='w-4 h-4 text-muted-foreground group-hover:text-brand-blue' />
                    </button>
                  ))}
                </div>
              </Card>

              <Card className='p-5'>
                <div className='flex items-center gap-3 mb-1'>
                  <div className='w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center'>
                    <BookMarked className='w-5 h-5 text-purple-600' />
                  </div>
                  <h3 className='text-lg'>Feature Guides</h3>
                </div>
                <div className='space-y-2'>
                  {[
                    {
                      title: "Website Accessibility Scanning",
                      status: "2 min read",
                    },
                    {
                      title: "PDF Accessibility Testing",
                      status: "4 min read",
                    },
                    { title: "Manual Testing Workflow", status: "6 min read" },
                    {
                      title: "Compliance Modules Overview",
                      status: "5 min read",
                    },
                  ].map((guide, i) => (
                    <button
                      key={i}
                      className='w-full text-left p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-sm flex items-center justify-between group'
                    >
                      <span>{guide.title}</span>
                      <span className='text-xs text-muted-foreground'>
                        {guide.status}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Tooltips & In-App Guidance */}
            <Card className='p-6'>
              <h3 className='text-xl mb-4'>In-App Guidance System</h3>
              <p className='text-muted-foreground mb-4'>
                Ablefield provides contextual help throughout the platform with
                tooltips, guided tours, and interactive walkthroughs.
              </p>
              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4'>
                <div className='p-4 border rounded-lg'>
                  <div className='flex items-center gap-2 mb-1'>
                    <Target className='w-5 h-5 text-brand-blue' />
                    <h4>Guided Tours</h4>
                  </div>
                  <p className='text-sm text-muted-foreground mb-3'>
                    Step-by-step walkthroughs for key workflows
                  </p>
                  <Button size='sm' variant='outline'>
                    Start Tour
                  </Button>
                </div>

                <div className='p-4 border rounded-lg'>
                  <div className='flex items-center gap-2 mb-1'>
                    <Lightbulb className='w-5 h-5 text-yellow-500' />
                    <h4>Smart Tooltips</h4>
                  </div>
                  <p className='text-sm text-muted-foreground mb-3'>
                    Contextual help on every feature and button
                  </p>
                  <Button size='sm' variant='outline'>
                    View Examples
                  </Button>
                </div>

                <div className='p-4 border rounded-lg'>
                  <div className='flex items-center gap-2 mb-1'>
                    <BookOpen className='w-5 h-5 text-brand-teal' />
                    <h4>Documentation</h4>
                  </div>
                  <p className='text-sm text-muted-foreground mb-1'>
                    Comprehensive guides and tutorials
                  </p>
                  <Button size='sm' variant='outline'>
                    Browse Docs
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Support CTA - Show on all tabs */}
          <Card className='mt-4 p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
            <div className='flex items-center justify-between'>
              <div>
                <h2 className='text-xl mb-2'>Still Need Help?</h2>
                <p className='text-muted-foreground'>
                  Our support team is available 24/7 to assist you with any
                  questions or issues.
                </p>
              </div>
              <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
                Contact Support
              </Button>
            </div>
          </Card>
        </div>
      </Tabs>
    </>
  );
}
