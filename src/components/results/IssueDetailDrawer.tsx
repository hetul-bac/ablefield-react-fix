import React from 'react';
import { X, AlertTriangle, Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { toast } from 'sonner@2.0.3';
import { cn } from '../ui/utils';
import type { ScanIssue } from './ResultsPage';
import { copyToClipboard } from '../utils/clipboard';

interface IssueDetailDrawerProps {
  issue: ScanIssue | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IssueDetailDrawer({ issue, isOpen, onClose }: IssueDetailDrawerProps) {
  if (!issue) return null;

  const handleCopyCode = async () => {
    if (issue.codeSnippet) {
      const success = await copyToClipboard(issue.codeSnippet);
      if (success) {
        toast.success('Code snippet copied to clipboard');
      } else {
        toast.error('Failed to copy code snippet');
      }
    }
  };

  const handleCopySelector = async () => {
    const success = await copyToClipboard(issue.selector);
    if (success) {
      toast.success('CSS selector copied to clipboard');
    } else {
      toast.error('Failed to copy selector');
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      critical: 'text-red-700 bg-red-50 border-red-200',
      high: 'text-orange-700 bg-orange-50 border-orange-200',
      medium: 'text-yellow-700 bg-yellow-50 border-yellow-200',
      low: 'text-blue-700 bg-blue-50 border-blue-200',
    };
    return colors[severity as keyof typeof colors];
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'critical' || severity === 'high') {
      return <AlertTriangle className="h-5 w-5" />;
    }
    return <CheckCircle className="h-5 w-5" />;
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <SheetTitle className="text-xl mb-3">{issue.title}</SheetTitle>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={cn("text-xs capitalize", getSeverityColor(issue.severity))}>
                  {getSeverityIcon(issue.severity)}
                  <span className="ml-1.5">{issue.severity}</span>
                </Badge>
                <Badge variant="outline" className="text-xs font-mono">
                  {issue.code}
                </Badge>
                <Badge 
                  variant="outline"
                  className={cn(
                    "text-xs",
                    issue.wcagLevel === 'A' && "bg-green-50 text-green-700 border-green-200",
                    issue.wcagLevel === 'AA' && "bg-blue-50 text-blue-700 border-blue-200",
                    issue.wcagLevel === 'AAA' && "bg-purple-50 text-purple-700 border-purple-200"
                  )}
                >
                  Level {issue.wcagLevel}
                </Badge>
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-sm text-gray-900 mb-2">Description</h4>
            <p className="text-sm text-gray-700 leading-relaxed">{issue.description}</p>
          </div>

          {/* WCAG Criterion */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-sm text-blue-900 mb-1">WCAG Criterion</h4>
            <p className="text-sm text-blue-700">{issue.wcagCriterion}</p>
          </div>

          {/* Impact */}
          <div>
            <h4 className="text-sm text-gray-900 mb-2">Impact on Users</h4>
            <p className="text-sm text-gray-700 leading-relaxed">{issue.impact}</p>
          </div>

          {/* Location */}
          <div>
            <h4 className="text-sm text-gray-900 mb-3">Location</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-3">
                <span className="text-gray-600 min-w-[80px]">Page:</span>
                <span className="text-gray-900 font-mono">{issue.page}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-gray-600 min-w-[80px]">Element:</span>
                <code className="text-gray-900 bg-gray-100 px-2 py-1 rounded">{issue.element}</code>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-gray-600 min-w-[80px]">Selector:</span>
                <div className="flex-1 flex items-center gap-2">
                  <code className="flex-1 text-gray-900 bg-gray-100 px-2 py-1 rounded break-all">
                    {issue.selector}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopySelector}
                    className="shrink-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              {issue.lineNumber && (
                <div className="flex items-start gap-3">
                  <span className="text-gray-600 min-w-[80px]">Line:</span>
                  <span className="text-gray-900 font-mono">{issue.lineNumber}</span>
                </div>
              )}
            </div>
          </div>

          {/* Code Snippet */}
          {issue.codeSnippet && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm text-gray-900">Code Snippet</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyCode}
                >
                  <Copy className="h-3 w-3 mr-1.5" />
                  Copy
                </Button>
              </div>
              <div className="relative">
                <pre className="p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-xs leading-relaxed">
                  <code>{issue.codeSnippet}</code>
                </pre>
              </div>
            </div>
          )}

          {/* Recommendation */}
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="text-sm text-green-900 mb-2 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              How to Fix
            </h4>
            <p className="text-sm text-green-800 leading-relaxed">{issue.recommendation}</p>
          </div>

          {/* Learn More */}
          <div className="pt-4 border-t border-gray-200">
            <Button variant="outline" className="w-full" asChild>
              <a
                href={`https://www.w3.org/WAI/WCAG21/Understanding/${issue.code.replace(/\./g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Learn more about WCAG {issue.code}
                <ExternalLink className="h-4 w-4 ml-2" />
              </a>
            </Button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4">
            <Button variant="default" className="flex-1">
              Mark as Resolved
            </Button>
            <Button variant="outline" className="flex-1">
              Assign to Team
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
