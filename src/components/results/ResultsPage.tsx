import React, { useState } from 'react';
import { ResultsHeader } from './ResultsHeader';
import { ResultsFilterPanel } from './ResultsFilterPanel';
import { IssuesTable } from './IssuesTable';
import { IssueDetailDrawer } from './IssueDetailDrawer';
import { PageHeader } from '../PageHeader';
import { Button } from '../ui/button';
import { Download } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from '../ui/breadcrumb';
import { Link } from 'react-router-dom';

// Mock data types
export interface ScanIssue {
  id: string;
  code: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  wcagLevel: 'A' | 'AA' | 'AAA';
  status: 'failed' | 'passed' | 'manual';
  element: string;
  selector: string;
  page: string;
  lineNumber?: number;
  codeSnippet?: string;
  recommendation: string;
  wcagCriterion: string;
  impact: string;
}

export interface ScanResult {
  scanId: string;
  url: string;
  timestamp: string;
  overallScore: number;
  totalIssues: number;
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
  passedChecks: number;
  failedChecks: number;
  manualChecks: number;
  issues: ScanIssue[];
}

// Mock scan result data
const mockScanResult: ScanResult = {
  scanId: 'scan_20251106_001',
  url: 'https://example.com',
  timestamp: '2025-11-06T14:30:00Z',
  overallScore: 68,
  totalIssues: 247,
  criticalIssues: 12,
  highIssues: 45,
  mediumIssues: 124,
  lowIssues: 66,
  passedChecks: 156,
  failedChecks: 247,
  manualChecks: 23,
  issues: [
    {
      id: '1',
      code: '1.4.3',
      title: 'Contrast (Minimum)',
      description: 'Text has insufficient contrast ratio',
      severity: 'critical',
      wcagLevel: 'AA',
      status: 'failed',
      element: '<button>',
      selector: '.hero-cta-button',
      page: '/homepage',
      lineNumber: 247,
      codeSnippet: '<button class="hero-cta-button" style="color: #888; background: #ddd;">Learn More</button>',
      recommendation: 'Increase contrast ratio to at least 4.5:1 for normal text. Current ratio is 2.8:1. Consider using #333 on #fff background.',
      wcagCriterion: 'WCAG 2.1 Level AA - 1.4.3 Contrast (Minimum)',
      impact: 'Users with low vision or color blindness cannot read the button text',
    },
    {
      id: '2',
      code: '1.1.1',
      title: 'Non-text Content',
      description: 'Image missing alt text',
      severity: 'high',
      wcagLevel: 'A',
      status: 'failed',
      element: '<img>',
      selector: 'img.hero-banner',
      page: '/homepage',
      lineNumber: 123,
      codeSnippet: '<img src="/banner.jpg" class="hero-banner" />',
      recommendation: 'Add descriptive alt attribute: <img src="/banner.jpg" alt="Team collaboration in modern office" />',
      wcagCriterion: 'WCAG 2.1 Level A - 1.1.1 Non-text Content',
      impact: 'Screen reader users cannot understand the image content',
    },
    {
      id: '3',
      code: '2.4.7',
      title: 'Focus Visible',
      description: 'No visible focus indicator on interactive elements',
      severity: 'high',
      wcagLevel: 'AA',
      status: 'failed',
      element: '<a>',
      selector: '.nav-link',
      page: '/homepage',
      lineNumber: 89,
      codeSnippet: '<a href="/about" class="nav-link" style="outline: none;">About Us</a>',
      recommendation: 'Remove outline:none and add visible focus styles. Use :focus-visible pseudo-class for modern browsers.',
      wcagCriterion: 'WCAG 2.1 Level AA - 2.4.7 Focus Visible',
      impact: 'Keyboard users cannot see which element has focus',
    },
    {
      id: '4',
      code: '4.1.2',
      title: 'Name, Role, Value',
      description: 'Form input missing label',
      severity: 'critical',
      wcagLevel: 'A',
      status: 'failed',
      element: '<input>',
      selector: '#email-input',
      page: '/contact',
      lineNumber: 156,
      codeSnippet: '<input type="email" id="email-input" placeholder="Enter email" />',
      recommendation: 'Add a proper <label> element or use aria-label: <label for="email-input">Email Address</label>',
      wcagCriterion: 'WCAG 2.1 Level A - 4.1.2 Name, Role, Value',
      impact: 'Screen reader users don\'t know what to enter in this field',
    },
    {
      id: '5',
      code: '1.4.4',
      title: 'Resize Text',
      description: 'Text cannot be resized without loss of functionality',
      severity: 'medium',
      wcagLevel: 'AA',
      status: 'failed',
      element: '<div>',
      selector: '.fixed-text-container',
      page: '/features',
      lineNumber: 203,
      codeSnippet: '<div class="fixed-text-container" style="height: 50px; overflow: hidden;">...</div>',
      recommendation: 'Use relative units (rem, em) instead of fixed pixel heights. Allow content to reflow at 200% zoom.',
      wcagCriterion: 'WCAG 2.1 Level AA - 1.4.4 Resize Text',
      impact: 'Users who zoom text lose access to clipped content',
    },
    {
      id: '6',
      code: '2.1.1',
      title: 'Keyboard',
      description: 'Interactive element not keyboard accessible',
      severity: 'high',
      wcagLevel: 'A',
      status: 'failed',
      element: '<div>',
      selector: '.custom-dropdown',
      page: '/products',
      lineNumber: 178,
      codeSnippet: '<div class="custom-dropdown" onclick="toggleMenu()">Select Product</div>',
      recommendation: 'Use semantic <button> or add tabindex="0" and keyboard event handlers (Enter, Space, Arrow keys).',
      wcagCriterion: 'WCAG 2.1 Level A - 2.1.1 Keyboard',
      impact: 'Keyboard users cannot interact with this dropdown menu',
    },
    {
      id: '7',
      code: '3.3.2',
      title: 'Labels or Instructions',
      description: 'Required field not clearly marked',
      severity: 'medium',
      wcagLevel: 'AA',
      status: 'failed',
      element: '<input>',
      selector: '#phone-number',
      page: '/signup',
      lineNumber: 234,
      codeSnippet: '<label>Phone</label><input id="phone-number" required />',
      recommendation: 'Add visual indicator and aria-required: <label>Phone <span aria-label="required">*</span></label>',
      wcagCriterion: 'WCAG 2.1 Level AA - 3.3.2 Labels or Instructions',
      impact: 'Users may not know this field is required before submitting',
    },
    {
      id: '8',
      code: '2.4.2',
      title: 'Page Titled',
      description: 'Page title is generic or missing',
      severity: 'medium',
      wcagLevel: 'A',
      status: 'failed',
      element: '<title>',
      selector: 'title',
      page: '/blog/article-1',
      lineNumber: 5,
      codeSnippet: '<title>Blog Post</title>',
      recommendation: 'Use descriptive, unique titles: <title>Understanding WCAG 2.1 Compliance | Ablefield Blog</title>',
      wcagCriterion: 'WCAG 2.1 Level A - 2.4.2 Page Titled',
      impact: 'Users cannot easily identify the page in browser tabs or bookmarks',
    },
  ],
};

export interface FilterState {
  severity: string[];
  status: string[];
  wcagLevel: string[];
  searchQuery: string;
}

interface ResultsPageProps {
  scanId?: string;
}

export function ResultsPage({ scanId = 'scan_20251106_001' }: ResultsPageProps) {
  const [scanResult] = useState<ScanResult>(mockScanResult);
  const [filters, setFilters] = useState<FilterState>({
    severity: [],
    status: [],
    wcagLevel: [],
    searchQuery: '',
  });
  const [selectedIssue, setSelectedIssue] = useState<ScanIssue | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'severity' | 'code' | 'page'>('severity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter issues based on active filters
  const filteredIssues = React.useMemo(() => {
    let filtered = scanResult.issues;

    // Apply severity filter
    if (filters.severity.length > 0) {
      filtered = filtered.filter(issue => filters.severity.includes(issue.severity));
    }

    // Apply status filter
    if (filters.status.length > 0) {
      filtered = filtered.filter(issue => filters.status.includes(issue.status));
    }

    // Apply WCAG level filter
    if (filters.wcagLevel.length > 0) {
      filtered = filtered.filter(issue => filters.wcagLevel.includes(issue.wcagLevel));
    }

    // Apply search query
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(issue =>
        issue.code.toLowerCase().includes(query) ||
        issue.title.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.element.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [scanResult.issues, filters]);

  // Sort filtered issues
  const sortedIssues = React.useMemo(() => {
    const sorted = [...filteredIssues];
    
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    
    sorted.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'severity') {
        comparison = severityOrder[b.severity] - severityOrder[a.severity];
      } else if (sortBy === 'code') {
        comparison = a.code.localeCompare(b.code);
      } else if (sortBy === 'page') {
        comparison = a.page.localeCompare(b.page);
      }
      
      return sortOrder === 'asc' ? -comparison : comparison;
    });
    
    return sorted;
  }, [filteredIssues, sortBy, sortOrder]);

  // Pagination
  const itemsPerPage = 50;
  const totalPages = Math.ceil(sortedIssues.length / itemsPerPage);
  const paginatedIssues = sortedIssues.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleSort = (column: 'severity' | 'code' | 'page') => {
    if (sortBy === column) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb and Page Title */}
      <PageHeader
        title="Scan Result"
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/accessibility">Accessibility</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/tools/website-checker">Website Scan</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/tools/website-checker">Scan Result</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Scan result 1</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        actions={
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Results
          </Button>
        }
      />
      
      <ResultsHeader scanResult={scanResult} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <ResultsFilterPanel
              filters={filters}
              onFilterChange={handleFilterChange}
              totalIssues={scanResult.totalIssues}
              filteredCount={filteredIssues.length}
            />
          </div>

          {/* Issues Table */}
          <div className="lg:col-span-3">
            <IssuesTable
              issues={paginatedIssues}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onIssueClick={setSelectedIssue}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalIssues={filteredIssues.length}
            />
          </div>
        </div>
      </div>

      {/* Issue Detail Drawer */}
      <IssueDetailDrawer
        issue={selectedIssue}
        isOpen={selectedIssue !== null}
        onClose={() => setSelectedIssue(null)}
      />
    </div>
  );
}