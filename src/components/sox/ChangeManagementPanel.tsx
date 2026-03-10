import React, { useState } from 'react';
import { GitBranch, CheckCircle, Clock, XCircle, AlertTriangle, ExternalLink, Filter } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';

interface ChangeRecord {
  id: string;
  title: string;
  type: 'standard' | 'emergency' | 'normal';
  status: 'approved' | 'pending' | 'rejected' | 'implemented';
  riskLevel: 'low' | 'medium' | 'high';
  submittedBy: string;
  submittedDate: string;
  approvedBy?: string;
  approvedDate?: string;
  implementationDate?: string;
  affectedSystems: string[];
  testingCompleted: boolean;
  rollbackPlan: boolean;
}

const mockChanges: ChangeRecord[] = [
  {
    id: 'CHG-2025-1147',
    title: 'Upgrade financial reporting database to v12.5',
    type: 'standard',
    status: 'approved',
    riskLevel: 'high',
    submittedBy: 'Sarah Johnson',
    submittedDate: '2025-11-01',
    approvedBy: 'Michael Chen',
    approvedDate: '2025-11-03',
    implementationDate: '2025-11-10',
    affectedSystems: ['Oracle Financials', 'Reporting Server'],
    testingCompleted: true,
    rollbackPlan: true,
  },
  {
    id: 'CHG-2025-1148',
    title: 'Security patch for ERP system',
    type: 'emergency',
    status: 'implemented',
    riskLevel: 'medium',
    submittedBy: 'IT Security Team',
    submittedDate: '2025-11-04',
    approvedBy: 'CTO',
    approvedDate: '2025-11-04',
    implementationDate: '2025-11-04',
    affectedSystems: ['SAP ERP'],
    testingCompleted: true,
    rollbackPlan: true,
  },
  {
    id: 'CHG-2025-1149',
    title: 'Update user access provisioning workflow',
    type: 'normal',
    status: 'pending',
    riskLevel: 'low',
    submittedBy: 'HR Systems',
    submittedDate: '2025-11-05',
    affectedSystems: ['Active Directory', 'Okta'],
    testingCompleted: false,
    rollbackPlan: true,
  },
  {
    id: 'CHG-2025-1150',
    title: 'Deploy new audit logging module',
    type: 'standard',
    status: 'approved',
    riskLevel: 'medium',
    submittedBy: 'Compliance Team',
    submittedDate: '2025-10-28',
    approvedBy: 'Security Officer',
    approvedDate: '2025-11-01',
    implementationDate: '2025-11-08',
    affectedSystems: ['SOX Control System', 'Audit Database'],
    testingCompleted: true,
    rollbackPlan: true,
  },
  {
    id: 'CHG-2025-1151',
    title: 'Modify journal entry validation rules',
    type: 'standard',
    status: 'rejected',
    riskLevel: 'high',
    submittedBy: 'Finance Team',
    submittedDate: '2025-10-30',
    approvedBy: 'CFO',
    approvedDate: '2025-11-02',
    affectedSystems: ['General Ledger'],
    testingCompleted: false,
    rollbackPlan: false,
  },
];

export function ChangeManagementPanel() {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRisk, setFilterRisk] = useState<string>('all');

  const filteredChanges = mockChanges.filter(change => {
    if (filterStatus !== 'all' && change.status !== filterStatus) return false;
    if (filterRisk !== 'all' && change.riskLevel !== filterRisk) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      approved: { icon: CheckCircle, className: 'bg-green-100 text-green-800 border-green-300' },
      pending: { icon: Clock, className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      rejected: { icon: XCircle, className: 'bg-red-100 text-red-800 border-red-300' },
      implemented: { icon: CheckCircle, className: 'bg-blue-100 text-blue-800 border-blue-300' },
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

  const getRiskBadge = (risk: string) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800',
    };

    return (
      <Badge variant="outline" className={cn("text-xs capitalize", colors[risk as keyof typeof colors])}>
        {risk} Risk
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors = {
      standard: 'bg-gray-100 text-gray-800',
      normal: 'bg-gray-100 text-gray-800',
      emergency: 'bg-orange-100 text-orange-800',
    };

    return (
      <Badge className={cn("text-xs capitalize", colors[type as keyof typeof colors])}>
        {type}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const stats = {
    total: mockChanges.length,
    approved: mockChanges.filter(c => c.status === 'approved').length,
    pending: mockChanges.filter(c => c.status === 'pending').length,
    implemented: mockChanges.filter(c => c.status === 'implemented').length,
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-white">
          <div className="text-sm text-gray-600 mb-1">Total Changes</div>
          <div className="text-2xl text-gray-900">{stats.total}</div>
        </Card>
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="text-sm text-green-700 mb-1">Approved</div>
          <div className="text-2xl text-green-900">{stats.approved}</div>
        </Card>
        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="text-sm text-yellow-700 mb-1">Pending Review</div>
          <div className="text-2xl text-yellow-900">{stats.pending}</div>
        </Card>
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="text-sm text-blue-700 mb-1">Implemented</div>
          <div className="text-2xl text-blue-900">{stats.implemented}</div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-600" />
            <span className="text-sm text-gray-700">Filter by:</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="all">All</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="implemented">Implemented</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Risk:</span>
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <Button variant="outline" size="sm" className="ml-auto">
            Export to CSV
          </Button>
        </div>
      </Card>

      {/* Changes Table */}
      <div className="space-y-3">
        {filteredChanges.length === 0 ? (
          <Card className="p-12 text-center text-gray-500">
            No changes found matching your filters.
          </Card>
        ) : (
          filteredChanges.map(change => (
            <Card key={change.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <GitBranch className="h-4 w-4 text-brand-blue" />
                      <span className="text-xs font-mono text-gray-600">{change.id}</span>
                      {getTypeBadge(change.type)}
                      {getRiskBadge(change.riskLevel)}
                    </div>
                    <h3 className="text-gray-900 mb-1">{change.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span>Submitted by {change.submittedBy}</span>
                      <span className="text-gray-300">•</span>
                      <span>{formatDate(change.submittedDate)}</span>
                    </div>
                  </div>
                  {getStatusBadge(change.status)}
                </div>

                {/* Affected Systems */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-600">Affected Systems:</span>
                  {change.affectedSystems.map(system => (
                    <Badge key={system} variant="secondary" className="text-xs">
                      {system}
                    </Badge>
                  ))}
                </div>

                {/* Compliance Checks */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    {change.testingCompleted ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-xs text-gray-700">Testing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {change.rollbackPlan ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-xs text-gray-700">Rollback Plan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {change.approvedBy ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    )}
                    <span className="text-xs text-gray-700">Approval</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {change.implementationDate ? (
                      <Clock className="h-4 w-4 text-blue-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="text-xs text-gray-700">
                      {change.implementationDate ? formatDate(change.implementationDate) : 'Not scheduled'}
                    </span>
                  </div>
                </div>

                {/* Approval Info */}
                {change.approvedBy && (
                  <div className="text-xs text-gray-600 pt-2 border-t border-gray-100">
                    Approved by {change.approvedBy} on {formatDate(change.approvedDate!)}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2">
                  <Button variant="outline" size="sm" className="text-xs">
                    View Details
                    <ExternalLink className="h-3 w-3 ml-1.5" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs">
                    View in Jira
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
