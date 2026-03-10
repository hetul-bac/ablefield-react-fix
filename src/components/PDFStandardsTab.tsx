import {
  CheckCircle,
  Tag,
  Eye,
  List,
  Shield,
  FileText,
  Globe,
} from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

export function PDFStandardsTab() {
  return (
    <div className="space-y-6">
      {/* Header */}

      {/* WCAG Standards */}
      <Card className="p-6 bg-white dark:bg-card border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-lg bg-brand-teal/10 flex items-center justify-center">
            <Globe className="w-6 h-6 text-brand-teal" />
          </div>
          <div>
            <h4 className="text-brand-blue dark:text-white">
              WCAG 2.1 Level AA
            </h4>
            <p className="text-sm text-muted-foreground">
              Web Content Accessibility Guidelines
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          WCAG 2.1 is the international standard for web and
          document accessibility, developed by the W3C. Our
          checker evaluates PDFs against Level AA criteria,
          which is the recommended compliance level for most
          organizations.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">
              Perceivable content
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">
              Operable interface
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">
              Understandable information
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-brand-teal mt-0.5 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">
              Robust compatibility
            </span>
          </div>
        </div>
      </Card>

      {/* Key Criteria Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Document Structure */}
        <Card className="p-5 border border-brand-teal/20 bg-white dark:bg-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <List className="w-5 h-5 text-brand-teal" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-brand-blue dark:text-white mb-1">
                Document Structure
              </h4>
              <Badge variant="outline" className="text-xs mb-2">
                WCAG 1.3.1
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Proper heading hierarchy (H1, H2, H3) and logical
            reading order ensure screen reader users can
            navigate efficiently.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Hierarchical headings</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Logical reading order</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Properly nested lists</span>
            </div>
          </div>
        </Card>

        {/* Tagged PDF */}
        <Card className="p-5 border border-brand-teal/20 bg-white dark:bg-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <Tag className="w-5 h-5 text-brand-teal" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-brand-blue dark:text-white mb-1">
                Tagged PDF
              </h4>
              <Badge variant="outline" className="text-xs mb-2">
                PDF/UA
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Semantic tags provide structure and meaning to PDF
            content, enabling assistive technologies to
            interpret the document correctly.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Document structure tags</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Content tagging</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Artifact identification</span>
            </div>
          </div>
        </Card>

        {/* Alternative Text */}
        <Card className="p-5 border border-brand-teal/20 bg-white dark:bg-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <Eye className="w-5 h-5 text-brand-teal" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-brand-blue dark:text-white mb-1">
                Alternative Text
              </h4>
              <Badge variant="outline" className="text-xs mb-2">
                WCAG 1.1.1
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Images, charts, and graphics must have descriptive
            alternative text to convey their meaning to users
            who cannot see them.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Descriptive alt text</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Decorative image marking</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Complex image descriptions</span>
            </div>
          </div>
        </Card>

        {/* Document Properties */}
        <Card className="p-5 border border-brand-teal/20 bg-white dark:bg-card">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-brand-teal" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-brand-blue dark:text-white mb-1">
                Document Properties
              </h4>
              <Badge variant="outline" className="text-xs mb-2">
                WCAG 3.1.1
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Document metadata like title, language, and author
            help assistive technologies properly identify and
            present content.
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Document title</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Language declaration</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              <span>Metadata completeness</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Scoring Methodology */}
      <Card className="p-6 bg-white dark:bg-card border-gray-200 dark:border-gray-800">
        <h4 className="text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-brand-teal" />
          How We Calculate Scores
        </h4>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-20 h-10 rounded bg-green-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">90-100</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900 dark:text-white mb-1">
                <strong>Excellent</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Fully accessible with no critical issues. Minor
                recommendations may be present but do not impact
                overall accessibility.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-20 h-10 rounded bg-blue-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">70-89</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900 dark:text-white mb-1">
                <strong>Good</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Generally accessible with minor improvements
                needed. Most content is accessible but some
                enhancements would improve the experience.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-20 h-10 rounded bg-yellow-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">50-69</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900 dark:text-white mb-1">
                <strong>Fair</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Several accessibility issues found. Document is
                partially accessible but requires significant
                improvements to meet standards.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-20 h-10 rounded bg-red-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm">0-49</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-900 dark:text-white mb-1">
                <strong>Poor</strong>
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Critical accessibility barriers present.
                Document is not accessible and requires major
                remediation work to meet basic standards.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
          <h5 className="text-sm text-gray-900 dark:text-white mb-2">
            Score Calculation Factors:
          </h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              Document structure quality
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              Tagging completeness
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              Alternative text coverage
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              Reading order accuracy
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              Color contrast ratios
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <CheckCircle className="w-3 h-3 text-brand-teal" />
              WCAG 2.1 Level AA compliance
            </div>
          </div>
        </div>
      </Card>

      {/* Additional Resources */}
      <Card className="p-6 border border-border bg-white dark:bg-card">
        <h4 className="text-brand-blue dark:text-white mb-3">
          Additional Resources
        </h4>
        <div className="space-y-3">
          <a
            href="https://www.w3.org/WAI/WCAG21/quickref/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-lg border border-brand-teal/20 hover:bg-brand-teal/5 transition-colors"
          >
            <FileText className="w-5 h-5 text-brand-teal flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-brand-blue dark:text-white">
                WCAG 2.1 Quick Reference
              </p>
              <p className="text-xs text-muted-foreground">
                Official W3C guidelines and techniques
              </p>
            </div>
          </a>
          <a
            href="https://www.iso.org/standard/64599.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-lg border border-brand-teal/20 hover:bg-brand-teal/5 transition-colors"
          >
            <FileText className="w-5 h-5 text-brand-teal flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-brand-blue dark:text-white">
                PDF/UA Standard (ISO 14289)
              </p>
              <p className="text-xs text-muted-foreground">
                PDF Universal Accessibility specifications
              </p>
            </div>
          </a>
        </div>
      </Card>
    </div>
  );
}