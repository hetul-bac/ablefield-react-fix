import React, { useState } from 'react';
import { Shield, TrendingUp, Users, Database, Settings, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';
import { ITGCControlGrid } from './ITGCControlGrid';
import { ChangeManagementPanel } from './ChangeManagementPanel';
import { AccessReviewPanel } from './AccessReviewPanel';
import { cn } from '../ui/utils';
import { PageHeader } from '../PageHeader';

interface SOXMetrics {
  overallCompliance: number;
  totalControls: number;
  compliantControls: number;
  partialCompliant: number;
  nonCompliant: number;
  lastAudit: string;
  nextAudit: string;
  openFindings: number;
  criticalFindings: number;
}

const mockSOXMetrics: SOXMetrics = {
  overallCompliance: 87,
  totalControls: 24,
  compliantControls: 18,
  partialCompliant: 4,
  nonCompliant: 2,
  lastAudit: '2025-10-15',
  nextAudit: '2026-01-15',
  openFindings: 6,
  criticalFindings: 2,
};

export function SOXDashboard() {
  const [selectedView, setSelectedView] = useState<'overview' | 'controls' | 'changes' | 'access'>('overview');

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getComplianceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 75) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'controls', label: 'ITGC Controls', icon: Shield },
    { id: 'changes', label: 'Change Management', icon: Database },
    { id: 'access', label: 'Access Controls', icon: Users },
  ];

  return (
    <>
      <PageHeader
        title="SOX IT General Controls (ITGC)"
        description="Monitor and manage Sarbanes-Oxley compliance for IT systems and controls"
        icon={<Shield className="h-6 w-6 text-brand-blue" />}
        action={
          <Button variant="default">
            <Settings className="h-4 w-4 mr-2" />
            Configure Controls
          </Button>
        }
        tabs={{
          items: tabs,
          activeTab: selectedView,
          onChange: (tabId) => setSelectedView(tabId as any),
        }}
      />

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedView === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Overall Compliance */}
              <Card className={cn("p-6 border-2", getComplianceColor(mockSOXMetrics.overallCompliance))}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm opacity-80">Overall Compliance</span>
                  <Shield className="h-5 w-5 opacity-50" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl">{mockSOXMetrics.overallCompliance}</span>
                  <span className="text-lg opacity-80">%</span>
                </div>
                <Progress value={mockSOXMetrics.overallCompliance} className="mt-3" />
              </Card>

              {/* Compliant Controls */}
              <Card className="p-6 bg-white border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Compliant Controls</span>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">{mockSOXMetrics.compliantControls}</span>
                  <span className="text-lg text-gray-500">/ {mockSOXMetrics.totalControls}</span>
                </div>
                <p className="text-xs text-green-600 mt-2">Meeting all requirements</p>
              </Card>

              {/* Non-Compliant Controls */}
              <Card className="p-6 bg-white border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Non-Compliant</span>
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">{mockSOXMetrics.nonCompliant}</span>
                </div>
                <p className="text-xs text-red-600 mt-2">Requires immediate action</p>
              </Card>

              {/* Open Findings */}
              <Card className="p-6 bg-white border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">Open Findings</span>
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl text-gray-900">{mockSOXMetrics.openFindings}</span>
                </div>
                <p className="text-xs text-orange-600 mt-2">{mockSOXMetrics.criticalFindings} critical</p>
              </Card>
            </div>

            {/* Audit Timeline */}
            <Card className="p-6 bg-blue-50 border border-blue-200">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-blue-900 mb-1">Audit Timeline</h3>
                  <p className="text-sm text-blue-700">
                    Last audit: <strong>{formatDate(mockSOXMetrics.lastAudit)}</strong> • 
                    Next audit: <strong>{formatDate(mockSOXMetrics.nextAudit)}</strong>
                  </p>
                </div>
                <Badge className="bg-blue-600 text-white">
                  {Math.ceil((new Date(mockSOXMetrics.nextAudit).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days until next audit
                </Badge>
              </div>
            </Card>

            {/* ITGC Control Grid */}
            <ITGCControlGrid />
          </div>
        )}

        {selectedView === 'controls' && (
          <ITGCControlGrid />
        )}

        {selectedView === 'changes' && (
          <ChangeManagementPanel />
        )}

        {selectedView === 'access' && (
          <AccessReviewPanel />
        )}
      </div>
    </>
  );
}