import React from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { cn } from '../ui/utils';
import type { ScanIssue } from './ResultsPage';

interface IssuesTableProps {
  issues: ScanIssue[];
  sortBy: 'severity' | 'code' | 'page';
  sortOrder: 'asc' | 'desc';
  onSort: (column: 'severity' | 'code' | 'page') => void;
  onIssueClick: (issue: ScanIssue) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalIssues: number;
}

export function IssuesTable({
  issues,
  sortBy,
  sortOrder,
  onSort,
  onIssueClick,
  currentPage,
  totalPages,
  onPageChange,
  totalIssues,
}: IssuesTableProps) {
  const getSeverityBadge = (severity: string) => {
    const variants = {
      critical: 'bg-red-100 text-red-800 border-red-300',
      high: 'bg-orange-100 text-orange-800 border-orange-300',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      low: 'bg-blue-100 text-blue-800 border-blue-300',
    };

    return (
      <Badge variant="outline" className={cn("text-xs capitalize", variants[severity as keyof typeof variants])}>
        {severity}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      failed: 'bg-red-50 text-red-700 border-red-200',
      passed: 'bg-green-50 text-green-700 border-green-200',
      manual: 'bg-gray-50 text-gray-700 border-gray-200',
    };

    const icons = {
      failed: '✗',
      passed: '✓',
      manual: '⚠',
    };

    return (
      <Badge variant="outline" className={cn("text-xs", variants[status as keyof typeof variants])}>
        <span className="mr-1">{icons[status as keyof typeof icons]}</span>
        {status === 'manual' ? 'Manual' : status}
      </Badge>
    );
  };

  const getWCAGLevelBadge = (level: string) => {
    const variants = {
      A: 'bg-green-50 text-green-700 border-green-200',
      AA: 'bg-blue-50 text-blue-700 border-blue-200',
      AAA: 'bg-purple-50 text-purple-700 border-purple-200',
    };

    return (
      <Badge variant="outline" className={cn("text-xs font-mono", variants[level as keyof typeof variants])}>
        {level}
      </Badge>
    );
  };

  const SortButton = ({ column, children }: { column: 'severity' | 'code' | 'page'; children: React.ReactNode }) => (
    <button
      onClick={() => onSort(column)}
      className="flex items-center gap-1 hover:text-brand-blue transition-colors group"
    >
      {children}
      <ArrowUpDown className={cn(
        "h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity",
        sortBy === column && "opacity-100 text-brand-blue"
      )} />
    </button>
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Table Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-gray-900">Issues Found ({totalIssues})</h3>
        <div className="text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs text-gray-600 w-24">
                <SortButton column="severity">Severity</SortButton>
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-600 w-32">
                <SortButton column="code">WCAG Code</SortButton>
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-600">
                Issue
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-600 w-32">
                Element
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-600 w-32">
                <SortButton column="page">Page</SortButton>
              </th>
              <th className="text-left px-4 py-3 text-xs text-gray-600 w-24">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {issues.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <div className="text-gray-500">
                    <p>No issues found matching your filters.</p>
                    <p className="text-sm mt-1">Try adjusting your search or filter criteria.</p>
                  </div>
                </td>
              </tr>
            ) : (
              issues.map((issue) => (
                <tr
                  key={issue.id}
                  onClick={() => onIssueClick(issue)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-4">
                    {getSeverityBadge(issue.severity)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded text-brand-blue">
                        {issue.code}
                      </code>
                      {getWCAGLevelBadge(issue.wcagLevel)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="text-sm text-gray-900">{issue.title}</p>
                      <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{issue.description}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <code className="text-xs text-gray-700 bg-gray-50 px-2 py-1 rounded">
                      {issue.element}
                    </code>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-xs text-gray-700">{issue.page}</span>
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(issue.status)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {((currentPage - 1) * 50) + 1} to {Math.min(currentPage * 50, totalIssues)} of {totalIssues} issues
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber: number;
                if (totalPages <= 5) {
                  pageNumber = i + 1;
                } else if (currentPage <= 3) {
                  pageNumber = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i;
                } else {
                  pageNumber = currentPage - 2 + i;
                }

                return (
                  <Button
                    key={pageNumber}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange(pageNumber)}
                    className="w-10"
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
