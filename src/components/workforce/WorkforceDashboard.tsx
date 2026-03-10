import React, { useState } from 'react';
import { Users, Clock, Briefcase, DollarSign, FileText, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { TimekeepingValidationWidget } from './TimekeepingValidationWidget';
import { LaborCategoryPanel } from './LaborCategoryPanel';
import { FARClauseTracker } from './FARClauseTracker';
import { IndirectRateChart } from './IndirectRateChart';
import { cn } from '../ui/utils';
import { PageHeader } from '../PageHeader';

interface WorkforceMetrics {
  totalEmployees: number;
  contractEmployees: number;
  timekeepingCompliance: number;
  laborCategoryCompliance: number;
  farClauseCompliance: number;
  overtimeHours: number;
  unsubmittedTimesheets: number;
  auditReadiness: number;
}

const mockMetrics: WorkforceMetrics = {
  totalEmployees: 247,
  contractEmployees: 189,
  timekeepingCompliance: 94,
  laborCategoryCompliance: 88,
  farClauseCompliance: 92,
  overtimeHours: 1247,
  unsubmittedTimesheets: 8,
  auditReadiness: 87,
};

export function WorkforceDashboard() {
  const [selectedView, setSelectedView] = useState<'overview' | 'timekeeping' | 'labor' | 'far' | 'rates'>('overview');

  const getComplianceColor = (percentage: number) => {
    if (percentage >= 95) return 'text-green-600 bg-green-50 border-green-200';
    if (percentage >= 85) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'timekeeping', label: 'Timekeeping', icon: Clock },
    { id: 'labor', label: 'Labor Categories', icon: Briefcase },
    { id: 'far', label: 'FAR Clauses', icon: FileText },
    { id: 'rates', label: 'Indirect Rates', icon: DollarSign },
  ];

  return (
    <>
      <PageHeader
        title="DCAA Workforce Compliance"
        description="Monitor timekeeping, labor categories, and FAR clause compliance for government contracts"
        icon={<Users className="h-6 w-6 text-brand-blue" />}
        action={
          <Button variant="default">
            <FileText className="h-4 w-4 mr-2" />
            Generate DCAA Report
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
              {/* Timekeeping Compliance */}
              <Card className={cn("p-6 border-2", getComplianceColor(mockMetrics.timekeepingCompliance))}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm opacity-80">Timekeeping</span>
                  <Clock className="h-5 w-5 opacity-50" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl">{mockMetrics.timekeepingCompliance}</span>
                  <span className="text-lg opacity-80">%</span>
                </div>
                <Progress value={mockMetrics.timekeepingCompliance} className="mt-3" />
              </Card>

              {/* Labor Category Compliance */}
              <Card className={cn("p-6 border-2", getComplianceColor(mockMetrics.laborCategoryCompliance))}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm opacity-80">Labor Categories</span>
                  <Briefcase className="h-5 w-5 opacity-50" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl">{mockMetrics.laborCategoryCompliance}</span>
                  <span className="text-lg opacity-80">%</span>
                </div>
                <Progress value={mockMetrics.laborCategoryCompliance} className="mt-3" />
              </Card>

              {/* FAR Clause Compliance */}
              <Card className={cn("p-6 border-2", getComplianceColor(mockMetrics.farClauseCompliance))}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm opacity-80">FAR Clauses</span>
                  <FileText className="h-5 w-5 opacity-50" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl">{mockMetrics.farClauseCompliance}</span>
                  <span className="text-lg opacity-80">%</span>
                </div>
                <Progress value={mockMetrics.farClauseCompliance} className="mt-3" />
              </Card>

              {/* Audit Readiness */}
              <Card className={cn("p-6 border-2", getComplianceColor(mockMetrics.auditReadiness))}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm opacity-80">Audit Readiness</span>
                  <TrendingUp className="h-5 w-5 opacity-50" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl">{mockMetrics.auditReadiness}</span>
                  <span className="text-lg opacity-80">%</span>
                </div>
                <Progress value={mockMetrics.auditReadiness} className="mt-3" />
              </Card>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Total Employees</span>
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
                <div className="text-3xl text-gray-900 mb-1">{mockMetrics.totalEmployees}</div>
                <p className="text-xs text-gray-600">{mockMetrics.contractEmployees} on government contracts</p>
              </Card>

              <Card className="p-6 bg-orange-50 border-orange-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-orange-700">Unsubmitted Timesheets</span>
                  <Clock className="h-5 w-5 text-orange-500" />
                </div>
                <div className="text-3xl text-orange-900 mb-1">{mockMetrics.unsubmittedTimesheets}</div>
                <p className="text-xs text-orange-700">Requires immediate action</p>
              </Card>

              <Card className="p-6 bg-blue-50 border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-blue-700">Overtime Hours (MTD)</span>
                  <Clock className="h-5 w-5 text-blue-500" />
                </div>
                <div className="text-3xl text-blue-900 mb-1">{mockMetrics.overtimeHours.toLocaleString()}</div>
                <p className="text-xs text-blue-700">Across all projects</p>
              </Card>
            </div>

            {/* Widgets Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TimekeepingValidationWidget />
              <LaborCategoryPanel />
            </div>

            <FARClauseTracker />
            <IndirectRateChart />
          </div>
        )}

        {selectedView === 'timekeeping' && (
          <div className="space-y-6">
            <TimekeepingValidationWidget />
          </div>
        )}

        {selectedView === 'labor' && (
          <div className="space-y-6">
            <LaborCategoryPanel />
          </div>
        )}

        {selectedView === 'far' && (
          <div className="space-y-6">
            <FARClauseTracker />
          </div>
        )}

        {selectedView === 'rates' && (
          <div className="space-y-6">
            <IndirectRateChart />
          </div>
        )}
      </div>
    </>
  );
}