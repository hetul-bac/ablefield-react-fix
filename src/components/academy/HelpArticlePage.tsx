import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { Breadcrumb } from "../Breadcrumb";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { 
  Lightbulb,
  ThumbsUp,
  ThumbsDown,
  Share2,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";
import { showSuccessToast } from "../../lib/toast-notifications";

const mockHelpArticles: Record<string, any> = {
  "first-scan": {
    id: "first-scan",
    title: "How do I run my first accessibility scan?",
    category: "Getting Started",
    difficulty: "Beginner",
    readTime: "3 min read",
    helpful: 147,
    notHelpful: 8,
    content: [
      {
        type: "paragraph",
        text: "Running your first accessibility scan with Ablefield is quick and easy. Follow these simple steps to get started:"
      },
      {
        type: "steps",
        title: "Step-by-Step Guide",
        items: [
          {
            title: "Navigate to Website Check",
            description: "From the main navigation menu, click on 'Tools' and select 'Website Check'."
          },
          {
            title: "Enter Your Website URL",
            description: "Type or paste the URL of the website you want to scan. Make sure to include the full URL (e.g., https://example.com)."
          },
          {
            title: "Select Compliance Level",
            description: "Choose your target compliance level. For most users, WCAG 2.1 Level AA is recommended as it's the industry standard."
          },
          {
            title: "Configure Scan Options",
            description: "Optionally, you can configure advanced settings like page depth, wait times, and specific pages to include or exclude."
          },
          {
            title: "Start the Scan",
            description: "Click the 'Start Scan' button. The scan typically takes 2-5 minutes depending on your website size."
          },
          {
            title: "Review Results",
            description: "Once complete, you'll see a comprehensive report with issues categorized by severity (Critical, Serious, Moderate, Minor)."
          }
        ]
      },
      {
        type: "tip",
        text: "Pro Tip: Start with a single page scan to quickly understand how Ablefield works, then expand to full website scans."
      },
      {
        type: "video",
        title: "Watch: First Scan Tutorial",
        videoId: "quick-start-scan",
        duration: "5:32"
      }
    ],
    relatedArticles: ["wcag-level", "understanding-results", "scan-settings"]
  },
  "wcag-level": {
    id: "wcag-level",
    title: "What is WCAG 2.1 Level AA compliance?",
    category: "Accessibility",
    difficulty: "Beginner",
    readTime: "5 min read",
    helpful: 203,
    notHelpful: 12,
    content: [
      {
        type: "paragraph",
        text: "WCAG (Web Content Accessibility Guidelines) 2.1 Level AA is the internationally recognized standard for web accessibility. It's the level most commonly required by law and recommended for all websites."
      },
      {
        type: "heading",
        text: "Understanding WCAG Levels"
      },
      {
        type: "list",
        items: [
          "**Level A**: Minimum level of accessibility. Must be achieved to avoid major barriers.",
          "**Level AA**: Addresses the most common barriers for disabled users. Required by most laws (ADA, Section 508).",
          "**Level AAA**: Highest level of accessibility. Recommended for specialized content but difficult to achieve site-wide."
        ]
      },
      {
        type: "note",
        text: "Most organizations target Level AA as it balances comprehensive accessibility with practical implementation."
      }
    ],
    relatedArticles: ["first-scan", "manual-testing-guide", "pdf-accessibility"]
  }
};

export function HelpArticlePage() {
  const navigate = useNavigate();
  const { articleId } = useParams();
  const [helpful, setHelpful] = useState<boolean | null>(null);

  const article = mockHelpArticles[articleId || "first-scan"] || mockHelpArticles["first-scan"];

  const breadcrumbItems = [
    { label: "Academy", href: "/academy" },
    { label: "Contextual Help", href: "/academy?tab=contextual-help" },
    { label: article.title },
  ];

  const handleHelpful = (isHelpful: boolean) => {
    setHelpful(isHelpful);
    showSuccessToast(isHelpful ? "Thanks for your feedback!" : "We'll work on improving this article");
  };

  const handleShare = () => {
    showSuccessToast("Share link copied to clipboard!");
  };

  const renderContent = (item: any, index: number) => {
    switch (item.type) {
      case "paragraph":
        return (
          <p key={index} className="text-muted-foreground leading-relaxed">
            {item.text}
          </p>
        );

      case "heading":
        return (
          <h2 key={index} className="text-xl text-brand-blue dark:text-white mt-6 mb-3">
            {item.text}
          </h2>
        );

      case "steps":
        return (
          <div key={index} className="space-y-4">
            <h3 className="text-lg mb-4">{item.title}</h3>
            {item.items.map((step: any, stepIndex: number) => (
              <div key={stepIndex} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center font-medium">
                  {stepIndex + 1}
                </div>
                <div className="flex-1 pt-1">
                  <h4 className="font-medium mb-1">{step.title}</h4>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case "list":
        return (
          <ul key={index} className="space-y-2 ml-4">
            {item.items.map((listItem: string, listIndex: number) => (
              <li key={listIndex} className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-1" />
                <span className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: listItem }} />
              </li>
            ))}
          </ul>
        );

      case "tip":
        return (
          <div key={index} className="flex gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
            <Lightbulb className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900 dark:text-blue-100">{item.text}</p>
          </div>
        );

      case "note":
        return (
          <div key={index} className="flex gap-3 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-900">
            <Info className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-900 dark:text-yellow-100">{item.text}</p>
          </div>
        );

      case "warning":
        return (
          <div key={index} className="flex gap-3 p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-900 dark:text-red-100">{item.text}</p>
          </div>
        );

      case "video":
        return (
          <Card key={index} className="p-4 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium mb-1">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.duration}</p>
              </div>
              <Button
                onClick={() => navigate(`/academy/video/${item.videoId}`)}
                className="bg-brand-blue hover:bg-brand-blue/90 text-white"
              >
                Watch Now
              </Button>
            </div>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title={article.title}
        description={article.category}
        icon={<Lightbulb className="w-8 h-8 text-brand-blue" />}
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
            {/* Main Content */}
            <div className="space-y-6">
              {/* Article Metadata */}
              <Card className="p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="outline">{article.category}</Badge>
                  <Badge className={`${
                    article.difficulty === "Beginner" 
                      ? "bg-green-100 text-green-700" 
                      : article.difficulty === "Intermediate"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  } border-0`}>
                    {article.difficulty}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{article.readTime}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleShare}
                    className="ml-auto"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </Card>

              {/* Article Content */}
              <Card className="p-8">
                <div className="space-y-6">
                  {article.content.map((item: any, index: number) => renderContent(item, index))}
                </div>
              </Card>

              {/* Feedback Section */}
              <Card className="p-6">
                <h3 className="text-lg mb-3">Was this article helpful?</h3>
                <div className="flex items-center gap-4">
                  <div className="flex gap-2">
                    <Button
                      variant={helpful === true ? "default" : "outline"}
                      onClick={() => handleHelpful(true)}
                      className={helpful === true ? "bg-brand-blue hover:bg-brand-blue/90 text-white" : ""}
                    >
                      <ThumbsUp className="w-4 h-4 mr-2" />
                      Yes ({article.helpful + (helpful === true ? 1 : 0)})
                    </Button>
                    <Button
                      variant={helpful === false ? "default" : "outline"}
                      onClick={() => handleHelpful(false)}
                    >
                      <ThumbsDown className="w-4 h-4 mr-2" />
                      No ({article.notHelpful + (helpful === false ? 1 : 0)})
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Related Articles */}
              <Card className="p-6">
                <h3 className="text-sm font-medium mb-4">Related Articles</h3>
                <div className="space-y-2">
                  {article.relatedArticles?.map((relatedId: string) => {
                    const related = mockHelpArticles[relatedId];
                    if (!related) return null;

                    return (
                      <button
                        key={relatedId}
                        onClick={() => navigate(`/academy/help/${relatedId}`)}
                        className="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm group-hover:text-brand-blue transition-colors">
                            {related.title}
                          </p>
                          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Quick Links */}
              <Card className="p-6">
                <h3 className="text-sm font-medium mb-4">Need More Help?</h3>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => navigate("/academy")}
                  >
                    Browse All Courses
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => navigate("/academy?tab=videos")}
                  >
                    Watch Video Tutorials
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => showSuccessToast("Opening support...")}
                  >
                    Contact Support
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
