import React from 'react';
import { Calendar, Globe, CheckCircle, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { cn } from '../ui/utils';
import { ExportMenu } from './ExportMenu';
import type { ScanResult } from './ResultsPage';

interface ResultsHeaderProps {
  scanResult: ScanResult;
}

export function ResultsHeader({ scanResult }: ResultsHeaderProps) {
  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    if (score >= 50) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
  };

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Score Card & Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Overall Score */}
          <div className={cn(
            "p-6 rounded-lg border-2",
            getScoreColor(scanResult.overallScore)
          )}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm opacity-80">Overall Score</span>
              <CheckCircle className="h-5 w-5 opacity-50" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl">{scanResult.overallScore}</span>
              <span className="text-lg opacity-80">/100</span>
            </div>
            <p className="text-xs mt-1 opacity-70">{getScoreLabel(scanResult.overallScore)}</p>
          </div>

          {/* Critical Issues */}
          <div className="p-6 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Critical</span>
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl text-gray-900">{scanResult.criticalIssues}</span>
            </div>
            <p className="text-xs text-red-600 mt-1">Requires immediate attention</p>
          </div>

          {/* High Priority Issues */}
          <div className="p-6 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">High Priority</span>
              <AlertTriangle className="h-5 w-5 text-orange-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl text-gray-900">{scanResult.highIssues}</span>
            </div>
            <p className="text-xs text-orange-600 mt-1">Should be addressed soon</p>
          </div>

          {/* Medium & Low Issues */}
          <div className="p-6 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Medium & Low</span>
              <Clock className="h-5 w-5 text-yellow-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl text-gray-900">{scanResult.mediumIssues + scanResult.lowIssues}</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">Can be addressed over time</p>
          </div>

          {/* Passed Checks */}
          <div className="p-6 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Passed</span>
              <CheckCircle className="h-5 w-5 text-green-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl text-gray-900">{scanResult.passedChecks}</span>
            </div>
            <p className="text-xs text-green-600 mt-1">Checks passed successfully</p>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="mt-6 flex items-center gap-6 text-sm text-gray-600 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span>{scanResult.failedChecks} Failed</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <span>{scanResult.passedChecks} Passed</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-gray-400"></span>
            <span>{scanResult.manualChecks} Manual Review</span>
          </div>
        </div>
      </div>
    </div>
  );
}