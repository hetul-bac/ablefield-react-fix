import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { Breadcrumb } from "../Breadcrumb";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { 
  Play, 
  ThumbsUp, 
  ThumbsDown, 
  Share2, 
  BookmarkPlus,
  Users,
  Calendar,
  Clock,
  Eye,
} from "lucide-react";
import { VideoPlayerDialog } from "../VideoPlayerDialog";
import { showSuccessToast } from "../../lib/toast-notifications";

const mockVideos: Record<string, any> = {
  "quick-start-scan": {
    id: "quick-start-scan",
    title: "Quick Start: First Accessibility Scan",
    description: "Learn how to run your first accessibility scan in under 5 minutes. This tutorial covers URL input, scan configuration, and understanding the initial results.",
    duration: "5:32",
    views: "12.5K",
    uploadDate: "October 15, 2024",
    category: "Getting Started",
    instructor: "Sarah Chen",
    likes: 342,
    dislikes: 8,
    transcript: [
      "Welcome to Ablefield! In this quick start guide, we'll run your first accessibility scan.",
      "First, navigate to the Website Check tool from the main menu.",
      "Enter your website URL and select WCAG 2.1 Level AA as the compliance standard.",
      "Click 'Start Scan' and watch as Ablefield analyzes your website for accessibility issues.",
      "Once complete, you'll see a comprehensive report with issues categorized by severity."
    ],
    relatedVideos: ["wcag-compliance-walkthrough", "pdf-testing-demo"],
  },
  "wcag-compliance-walkthrough": {
    id: "wcag-compliance-walkthrough",
    title: "WCAG 2.1 AA Compliance Walkthrough",
    description: "A comprehensive walkthrough of WCAG 2.1 Level AA compliance requirements, including practical examples and testing strategies.",
    duration: "15:45",
    views: "8.2K",
    uploadDate: "September 22, 2024",
    category: "Accessibility",
    instructor: "Michael Rodriguez",
    likes: 287,
    dislikes: 5,
    relatedVideos: ["quick-start-scan", "manual-testing"],
  },
  "pdf-testing-demo": {
    id: "pdf-testing-demo",
    title: "PDF Accessibility Testing Demo",
    description: "Learn how to test PDF documents for accessibility compliance using Ablefield's PDF checker and remediation tools.",
    duration: "12:18",
    views: "6.7K",
    uploadDate: "August 10, 2024",
    category: "Accessibility",
    instructor: "Jennifer Park",
    likes: 198,
    dislikes: 3,
    relatedVideos: ["quick-start-scan", "wcag-compliance-walkthrough"],
  },
};

export function VideoDetailPage() {
  const navigate = useNavigate();
  const { videoId } = useParams();
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const video = mockVideos[videoId || "quick-start-scan"] || mockVideos["quick-start-scan"];

  const breadcrumbItems = [
    { label: "Academy", href: "/academy" },
    { label: "Video Library", href: "/academy?tab=videos" },
    { label: video.title },
  ];

  const handleLike = () => {
    if (liked) {
      setLiked(false);
    } else {
      setLiked(true);
      setDisliked(false);
      showSuccessToast("Thanks for your feedback!");
    }
  };

  const handleDislike = () => {
    if (disliked) {
      setDisliked(false);
    } else {
      setDisliked(true);
      setLiked(false);
      showSuccessToast("Thanks for your feedback!");
    }
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
    showSuccessToast(bookmarked ? "Removed from bookmarks" : "Added to bookmarks");
  };

  const handleShare = () => {
    showSuccessToast("Share link copied to clipboard!");
  };

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title={video.title}
        description={video.description}
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto space-y-6">
          
          {/* Video Player */}
          <Card className="overflow-hidden">
            <div 
              className="relative aspect-video bg-gradient-to-br from-brand-blue/20 to-brand-teal/20 flex items-center justify-center cursor-pointer group"
              onClick={() => setIsVideoPlayerOpen(true)}
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <div className="relative z-10">
                <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-10 h-10 text-brand-blue ml-1" />
                </div>
              </div>
              <Badge className="absolute top-4 right-4 bg-black/70 text-white border-0">
                {video.duration}
              </Badge>
            </div>
          </Card>

          {/* Video Info & Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Video Metadata */}
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge variant="outline">{video.category}</Badge>
                      <span className="text-sm text-muted-foreground">
                        By {video.instructor}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{video.views} views</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{video.uploadDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{video.duration}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t">
                  <Button
                    variant={liked ? "default" : "outline"}
                    size="sm"
                    onClick={handleLike}
                    className={liked ? "bg-brand-blue hover:bg-brand-blue/90 text-white" : ""}
                    aria-label={liked ? "Unlike video" : "Like video"}
                  >
                    <ThumbsUp className="w-4 h-4 mr-2" aria-hidden />
                    {video.likes + (liked ? 1 : 0)}
                  </Button>
                  <Button
                    variant={disliked ? "default" : "outline"}
                    size="sm"
                    onClick={handleDislike}
                    aria-label={disliked ? "Remove dislike" : "Dislike video"}
                  >
                    <ThumbsDown className="w-4 h-4 mr-2" aria-hidden />
                    {video.dislikes + (disliked ? 1 : 0)}
                  </Button>
                  <Button
                    variant={bookmarked ? "default" : "outline"}
                    size="sm"
                    onClick={handleBookmark}
                    className={bookmarked ? "bg-brand-teal hover:bg-brand-teal/90 text-white" : ""}
                    aria-label={bookmarked ? "Remove bookmark" : "Bookmark video"}
                  >
                    <BookmarkPlus className="w-4 h-4 mr-2" aria-hidden />
                    {bookmarked ? "Bookmarked" : "Bookmark"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShare}
                    aria-label="Share video"
                  >
                    <Share2 className="w-4 h-4 mr-2" aria-hidden />
                    Share
                  </Button>
                </div>
              </Card>

              {/* Transcript */}
              {video.transcript && (
                <Card className="p-6">
                  <h3 className="text-lg mb-4">Transcript</h3>
                  <div className="space-y-3">
                    {video.transcript.map((line: string, index: number) => (
                      <p key={index} className="text-sm text-muted-foreground leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Sidebar - Related Videos */}
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg mb-4">Related Videos</h3>
                <div className="space-y-4">
                  {video.relatedVideos?.map((relatedId: string) => {
                    const related = mockVideos[relatedId];
                    if (!related) return null;
                    
                    return (
                      <button
                        key={relatedId}
                        onClick={() => navigate(`/academy/video/${relatedId}`)}
                        className="w-full text-left group"
                      >
                        <div className="flex gap-3">
                          <div className="w-32 h-20 rounded bg-gradient-to-br from-brand-blue/20 to-brand-teal/20 flex items-center justify-center flex-shrink-0 group-hover:from-brand-blue/30 group-hover:to-brand-teal/30 transition-colors relative">
                            <Play className="w-6 h-6 text-brand-blue" />
                            <Badge className="absolute bottom-1 right-1 bg-black/70 text-white border-0 text-xs">
                              {related.duration}
                            </Badge>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium mb-1 group-hover:text-brand-blue transition-colors line-clamp-2">
                              {related.title}
                            </h4>
                            <p className="text-xs text-muted-foreground">{related.views} views</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg mb-4">About the Instructor</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-blue to-brand-teal flex items-center justify-center text-white text-lg font-medium">
                    {video.instructor.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium">{video.instructor}</p>
                    <p className="text-xs text-muted-foreground">Accessibility Expert</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Experienced accessibility consultant with over 10 years of experience in WCAG compliance and inclusive design.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Video Player Dialog */}
      <VideoPlayerDialog
        open={isVideoPlayerOpen}
        onOpenChange={setIsVideoPlayerOpen}
        videoTitle={video.title}
        duration={video.duration}
      />
    </>
  );
}
