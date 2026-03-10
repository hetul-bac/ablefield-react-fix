import React from 'react';
import { Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { cn } from '../ui/utils';

interface TimesheetStatus {
  employee: string;
  department: string;
  weekEnding: string;
  status: 'submitted' | 'approved' | 'rejected' | 'missing';
  hoursLogged: number;
  project: string;
  submittedDate?: string;
  issues?: string[];
}

const mockTimesheets: TimesheetStatus[] = [
  {
    employee: 'John Smith',
    department: 'Engineering',
    weekEnding: '2025-11-03',
    status: 'approved',
    hoursLogged: 40,
    project: 'DOD-2024-001',
    submittedDate: '2025-11-04',
  },
  {
    employee: 'Sarah Johnson',
    department: 'Engineering',
    weekEnding: '2025-11-03',
    status: 'submitted',
    hoursLogged: 42,
    project: 'NASA-2025-012',
    submittedDate: '2025-11-05',
  },
  {
    employee: 'Michael Chen',
    department: 'Program Management',
    weekEnding: '2025-11-03',
    status: 'rejected',
    hoursLogged: 38,
    project: 'DOD-2024-001',
    submittedDate: '2025-11-05',
    issues: ['Missing task descriptions', 'Overtime not justified'],
  },
  {
    employee: 'Emily Watson',
    department: 'Quality Assurance',
    weekEnding: '2025-11-03',
    status: 'missing',
    hoursLogged: 0,
    project: 'NASA-2025-012',
  },
  {
    employee: 'David Rodriguez',
    department: 'Engineering',
    weekEnding: '2025-11-03',
    status: 'approved',
    hoursLogged: 40,
    project: 'DOD-2024-001',
    submittedDate: '2025-11-04',
  },
];

export function TimekeepingValidationWidget() {
  const stats = {
    total: mockTimesheets.length,
    approved: mockTimesheets.filter(t => t.status === 'approved').length,
    submitted: mockTimesheets.filter(t => t.status === 'submitted').length,
    rejected: mockTimesheets.filter(t => t.status === 'rejected').length,
    missing: mockTimesheets.filter(t => t.status === 'missing').length,
  };

  const complianceRate = Math.round(((stats.approved + stats.submitted) / stats.total) * 100);

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: { icon: CheckCircle, className: 'bg-green-100 text-green-800 border-green-300' },
      submitted: { icon: Clock, className: 'bg-blue-100 text-blue-800 border-blue-300' },
      rejected: { icon: XCircle, className: 'bg-red-100 text-red-800 border-red-300' },
      missing: { icon: AlertTriangle, className: 'bg-orange-100 text-orange-800 border-orange-300' },
    };

    const variant = variants[status as keyof typeof variants];
    const Icon = variant.icon;

    return (
      <Badge variant="outline" className={cn("text-xs capitalize", variant.className)}>
        <Icon className="h-3 w-3 mr-1" />
        {status}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Clock className="h-5 w-5 text-brand-blue" />
            <h3 className="text-gray-900">Timekeeping Validation</h3>
          </div>
          <p className="text-sm text-gray-600">
            Week ending November 3, 2025
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl text-green-600">{stats.approved}</div>
            <div className="text-xs text-gray-600">Approved</div>
          </div>
          <div className="text-center">
            <div className="text-2xl text-blue-600">{stats.submitted}</div>
            <div className="text-xs text-gray-600">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl text-red-600">{stats.rejected}</div>
            <div className="text-xs text-gray-600">Rejected</div>
          </div>
          <div className="text-center">
            <div className="text-2xl text-orange-600">{stats.missing}</div>
            <div className="text-xs text-gray-600">Missing</div>
          </div>
        </div>

        {/* Compliance Rate */}
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-700">Submission Compliance</span>
            <span className="font-mono text-gray-900">{complianceRate}%</span>
          </div>
          <Progress value={complianceRate} />
          <p className="text-xs text-gray-600 mt-1">
            DCAA requires 100% timekeeping compliance for government contracts
          </p>
        </div>

        {/* Timesheet List */}
        <div>
          <h4 className="text-sm text-gray-700 mb-3">Recent Submissions</h4>
          <div className="space-y-2">
            {mockTimesheets.map((timesheet, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-3 rounded-lg border transition-colors",
                  timesheet.status === 'missing' || timesheet.status === 'rejected'
                    ? "bg-red-50 border-red-200"
                    : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                )}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 mb-1">{timesheet.employee}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <span>{timesheet.department}</span>
                      <span className="text-gray-300">•</span>
                      <span>Week ending {formatDate(timesheet.weekEnding)}</span>
                      {timesheet.submittedDate && (
                        <>
                          <span className="text-gray-300">•</span>
                          <span>Submitted {formatDate(timesheet.submittedDate)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(timesheet.status)}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <span>{timesheet.hoursLogged} hours</span>
                  <span className="text-gray-300">•</span>
                  <span className="font-mono">{timesheet.project}</span>
                </div>

                {timesheet.issues && timesheet.issues.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-red-200">
                    <div className="text-xs text-red-700">
                      <strong>Issues:</strong>
                      <ul className="list-disc list-inside mt-1">
                        {timesheet.issues.map((issue, i) => (
                          <li key={i}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
          <Button variant="default" size="sm">
            Review Pending
          </Button>
          <Button variant="outline" size="sm">
            Send Reminders
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto">
            View in Deltek
          </Button>
        </div>
      </div>
    </Card>
  );
}
