import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { Breadcrumb } from "../Breadcrumb";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { 
  BookOpen,
  Clock,
  Calendar,
  Share2,
  BookmarkPlus,
  ChevronRight,
  Code,
  Terminal,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { showSuccessToast } from "../../lib/toast-notifications";

const mockDocs: Record<string, any> = {
  "compliance-integration": {
    id: "compliance-integration",
    title: "Compliance Integration Guide",
    description: "Learn how to integrate compliance data from AWS, Okta, ERP systems, and more to create a unified evidence store for regulatory compliance.",
    category: "Integration",
    readTime: "15 min read",
    lastUpdated: "November 10, 2024",
    author: "Engineering Team",
    tags: ["HIPAA §164.312", "DCAA", "AWS", "Okta", "Integration"],
    tableOfContents: [
      { id: "overview", title: "Overview", level: 1 },
      { id: "prerequisites", title: "Prerequisites", level: 1 },
      { id: "aws-integration", title: "AWS Integration", level: 1 },
      { id: "aws-setup", title: "Setup AWS Connector", level: 2 },
      { id: "aws-config", title: "Configuration Options", level: 2 },
      { id: "okta-integration", title: "Okta Integration", level: 1 },
      { id: "data-mapping", title: "Data Mapping", level: 1 },
      { id: "troubleshooting", title: "Troubleshooting", level: 1 },
    ],
    content: `
# Overview

The Compliance Integration system allows you to automatically collect and centralize compliance evidence from multiple sources. This guide covers the complete setup and configuration process.

## Key Benefits

- **Automated Evidence Collection**: Automatically gather compliance data from connected systems
- **Unified Dashboard**: View all compliance data in one centralized location
- **Real-time Monitoring**: Get instant alerts when compliance issues are detected
- **Audit-Ready Reports**: Generate comprehensive compliance reports for auditors

---

# Prerequisites

Before setting up integrations, ensure you have:

- Organization Admin or Compliance Manager role
- API credentials for each system you want to integrate
- Understanding of your organization's compliance requirements
- Access to the systems you want to connect

---

# AWS Integration

AWS integration allows you to collect compliance data from multiple AWS services including IAM, CloudTrail, KMS, and more.

## Setup AWS Connector

1. Navigate to **Connectors** > **Add New Connector**
2. Select **AWS Compliance Suite**
3. Enter your AWS credentials:
   - Access Key ID
   - Secret Access Key
   - Region

4. Configure which services to monitor:
   - IAM (Identity and Access Management)
   - CloudTrail (Audit Logs)
   - KMS (Key Management Service)
   - S3 (Storage Compliance)

## Configuration Options

### IAM Monitoring
Monitor user access, role assignments, and permission changes.

### CloudTrail Integration
Automatically collect audit logs for all API calls and user activities.

### Data Retention
Configure how long to retain collected compliance data (default: 7 years for HIPAA).

---

# Okta Integration

Okta integration provides identity and access management compliance data.

## Setup Process

1. Go to your Okta Admin Console
2. Navigate to **Security** > **API**
3. Create a new API token
4. In Ablefield, add the Okta connector with your token

## Synchronized Data

- User login attempts
- MFA status
- Session durations
- Role assignments
- Password policy compliance

---

# Data Mapping

Configure how data from external systems maps to your compliance frameworks:

| Source Field | Compliance Field | Required |
|-------------|------------------|----------|
| AWS IAM User | User Identity | Yes |
| CloudTrail Event | Audit Log Entry | Yes |
| Okta Session | Access Record | Yes |

---

# Troubleshooting

## Common Issues

**Connection Failed**: Verify your API credentials and network access.

**Data Not Syncing**: Check that the connector has proper permissions in the source system.

**Slow Performance**: Consider reducing the sync frequency or limiting the data scope.

## Support

For additional help, contact our support team at support@ablefield.com or visit our [Help Center](https://help.ablefield.com).
    `,
  },
  "wcag-testing": {
    id: "wcag-testing",
    title: "WCAG Accessibility Testing",
    description: "Complete guide to website, manual, and PDF accessibility testing following WCAG 2.1 Level AA standards.",
    category: "Accessibility",
    readTime: "20 min read",
    lastUpdated: "October 25, 2024",
    author: "Accessibility Team",
    tags: ["WCAG 2.1", "Level AA", "Automated Scans", "Manual Testing"],
    tableOfContents: [
      { id: "introduction", title: "Introduction", level: 1 },
      { id: "automated-testing", title: "Automated Testing", level: 1 },
      { id: "manual-testing", title: "Manual Testing", level: 1 },
      { id: "pdf-testing", title: "PDF Testing", level: 1 },
    ],
  },
};

export function DocumentationDetailPage() {
  const navigate = useNavigate();
  const { docId } = useParams();
  const [bookmarked, setBookmarked] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  const doc = mockDocs[docId || "compliance-integration"] || mockDocs["compliance-integration"];

  const breadcrumbItems = [
    { label: "Academy", href: "/academy" },
    { label: "Documentation", href: "/academy?tab=documentation" },
    { label: doc.title },
  ];

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
    showSuccessToast(bookmarked ? "Removed from bookmarks" : "Added to bookmarks");
  };

  const handleShare = () => {
    showSuccessToast("Share link copied to clipboard!");
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    // In a real implementation, this would scroll to the section
    showSuccessToast(`Navigating to: ${sectionId}`);
  };

  return (
    <>
      <PageHeader
        breadcrumb={<Breadcrumb items={breadcrumbItems} />}
        title={doc.title}
        description={doc.description}
        icon={<BookOpen className="w-8 h-8 text-brand-blue" />}
      />

      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-[1216px] mx-auto">
          
          <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-6">
            {/* Sidebar - Table of Contents */}
            <div className="lg:sticky lg:top-6 lg:self-start">
              <Card className="p-6">
                <h3 className="text-sm font-medium mb-4">On This Page</h3>
                <nav className="space-y-1">
                  {doc.tableOfContents?.map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className={`w-full text-left text-sm py-1.5 px-2 rounded transition-colors ${
                        item.level === 2 ? "pl-6" : ""
                      } ${
                        activeSection === item.id
                          ? "bg-brand-blue/10 text-brand-blue font-medium"
                          : "text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                      aria-label={item.title}
                    >
                      {item.title}
                    </button>
                  ))}
                </nav>

                {/* Quick Actions */}
                <div className="mt-6 pt-6 border-t space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={handleBookmark}
                    aria-label={bookmarked ? "Remove bookmark" : "Bookmark documentation"}
                  >
                    <BookmarkPlus className="w-4 h-4 mr-2" aria-hidden />
                    {bookmarked ? "Bookmarked" : "Bookmark"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={handleShare}
                    aria-label="Share documentation"
                  >
                    <Share2 className="w-4 h-4 mr-2" aria-hidden />
                    Share
                  </Button>
                </div>
              </Card>
            </div>

            {/* Main Content */}
            <div className="space-y-6">
              {/* Document Metadata */}
              <Card className="p-6">
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{doc.readTime}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {doc.lastUpdated}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    <span>By {doc.author}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">{doc.category}</Badge>
                  {doc.tags?.map((tag: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </Card>

              {/* Document Content */}
              <Card className="p-8 prose prose-slate dark:prose-invert max-w-none">
                <div 
                  className="documentation-content"
                  dangerouslySetInnerHTML={{ __html: doc.content?.replace(/\n/g, '<br/>') || '' }}
                />
              </Card>

              {/* Code Examples Section (if applicable) */}
              {doc.id === "compliance-integration" && (
                <Card className="p-6">
                  <h3 className="text-lg mb-4 flex items-center gap-2">
                    <Code className="w-5 h-5 text-brand-teal" />
                    Code Examples
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm">AWS Connector Setup (JavaScript)</p>
                        <Button variant="ghost" size="sm" onClick={() => showSuccessToast("Code copied!")}>
                          <Terminal className="w-4 h-4 mr-2" />
                          Copy
                        </Button>
                      </div>
                      <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono overflow-x-auto">
                        <pre>{`const connector = await ablefield.connectors.create({
  type: 'aws',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: 'us-east-1'
  },
  services: ['iam', 'cloudtrail', 'kms'],
  syncFrequency: 'hourly'
});

console.log('Connector created:', connector.id);`}</pre>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm">Okta Integration (Python)</p>
                        <Button variant="ghost" size="sm" onClick={() => showSuccessToast("Code copied!")}>
                          <Terminal className="w-4 h-4 mr-2" />
                          Copy
                        </Button>
                      </div>
                      <div className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm font-mono overflow-x-auto">
                        <pre>{`from ablefield import Client

client = Client(api_key='your_api_key')

connector = client.connectors.create(
    type='okta',
    domain='your-domain.okta.com',
    api_token='your_okta_token',
    sync_frequency='daily'
)

print(f'Connector ID: {connector.id}')`}</pre>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Related Articles */}
              <Card className="p-6">
                <h3 className="text-lg mb-4">Related Articles</h3>
                <div className="space-y-3">
                  {[
                    { title: "Connector Configuration", category: "Integration" },
                    { title: "REST API Documentation", category: "Development" },
                    { title: "Policy Advisor Guide", category: "Compliance" },
                  ].map((article, index) => (
                    <button
                      key={index}
                      onClick={() => showSuccessToast(`Opening: ${article.title}`)}
                      className="w-full text-left p-3 rounded-lg border hover:border-brand-blue/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium group-hover:text-brand-blue transition-colors">
                            {article.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">{article.category}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-blue transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>
              </Card>

              {/* Feedback Section */}
              <Card className="p-6">
                <h3 className="text-lg mb-3">Was this helpful?</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Let us know if you found this documentation useful
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => showSuccessToast("Thanks for your feedback!")}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Yes, helpful
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => showSuccessToast("Thanks for your feedback! We'll improve this.")}
                  >
                    No, needs improvement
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
