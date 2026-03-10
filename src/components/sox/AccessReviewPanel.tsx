import React, { useState } from 'react';
import { Users, Shield, AlertTriangle, CheckCircle, Search, Download } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Progress } from '../ui/progress';
import { cn } from '../ui/utils';

interface UserAccess {
  userId: string;
  name: string;
  department: string;
  role: string;
  isPrivileged: boolean;
  lastReview: string;
  systemAccess: {
    system: string;
    accessLevel: 'read' | 'write' | 'admin';
    grantedDate: string;
    reviewStatus: 'approved' | 'pending' | 'revoked';
  }[];
  sodViolations: number;
  certificationStatus: 'current' | 'expiring' | 'expired';
}

const mockUsers: UserAccess[] = [
  {
    userId: 'USR-1001',
    name: 'Sarah Chen',
    department: 'Finance',
    role: 'Controller',
    isPrivileged: true,
    lastReview: '2025-10-15',
    systemAccess: [
      { system: 'Oracle Financials', accessLevel: 'admin', grantedDate: '2024-01-10', reviewStatus: 'approved' },
      { system: 'Reporting DB', accessLevel: 'write', grantedDate: '2024-03-15', reviewStatus: 'approved' },
    ],
    sodViolations: 0,
    certificationStatus: 'current',
  },
  {
    userId: 'USR-1002',
    name: 'Michael Rodriguez',
    department: 'IT Operations',
    role: 'System Administrator',
    isPrivileged: true,
    lastReview: '2025-11-01',
    systemAccess: [
      { system: 'Active Directory', accessLevel: 'admin', grantedDate: '2023-05-20', reviewStatus: 'approved' },
      { system: 'Azure Portal', accessLevel: 'admin', grantedDate: '2023-06-01', reviewStatus: 'approved' },
      { system: 'Oracle Financials', accessLevel: 'admin', grantedDate: '2024-02-10', reviewStatus: 'pending' },
    ],
    sodViolations: 1,
    certificationStatus: 'current',
  },
  {
    userId: 'USR-1003',
    name: 'Jennifer Park',
    department: 'Accounting',
    role: 'Senior Accountant',
    isPrivileged: false,
    lastReview: '2025-09-20',
    systemAccess: [
      { system: 'Oracle Financials', accessLevel: 'write', grantedDate: '2024-01-15', reviewStatus: 'approved' },
      { system: 'Expense Management', accessLevel: 'write', grantedDate: '2024-01-15', reviewStatus: 'revoked' },
    ],
    sodViolations: 0,
    certificationStatus: 'expiring',
  },
  {
    userId: 'USR-1004',
    name: 'David Kim',
    department: 'IT Security',
    role: 'Security Analyst',
    isPrivileged: true,
    lastReview: '2025-10-30',
    systemAccess: [
      { system: 'Security Console', accessLevel: 'admin', grantedDate: '2023-08-01', reviewStatus: 'approved' },
      { system: 'Audit Logs', accessLevel: 'read', grantedDate: '2023-08-01', reviewStatus: 'approved' },
      { system: 'Active Directory', accessLevel: 'write', grantedDate: '2024-04-10', reviewStatus: 'approved' },
    ],
    sodViolations: 0,
    certificationStatus: 'current',
  },
  {
    userId: 'USR-1005',
    name: 'Emily Watson',
    department: 'Finance',
    role: 'AP Manager',
    isPrivileged: false,
    lastReview: '2025-07-15',
    systemAccess: [
      { system: 'Oracle Financials', accessLevel: 'write', grantedDate: '2023-12-01', reviewStatus: 'approved' },
      { system: 'Banking Portal', accessLevel: 'write', grantedDate: '2024-01-05', reviewStatus: 'approved' },
      { system: 'Treasury System', accessLevel: 'write', grantedDate: '2024-02-01', reviewStatus: 'pending' },
    ],
    sodViolations: 2,
    certificationStatus: 'expired',
  },
];

export function AccessReviewPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [filterViolations, setFilterViolations] = useState(false);

  const filteredUsers = mockUsers.filter(user => {
    if (searchQuery && !user.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !user.userId.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filterDept !== 'all' && user.department !== filterDept) return false;
    if (filterViolations && user.sodViolations === 0) return false;
    return true;
  });

  const departments = Array.from(new Set(mockUsers.map(u => u.department)));

  const stats = {
    totalUsers: mockUsers.length,
    privilegedUsers: mockUsers.filter(u => u.isPrivileged).length,
    sodViolations: mockUsers.filter(u => u.sodViolations > 0).length,
    pendingReviews: mockUsers.reduce((sum, u) => sum + u.systemAccess.filter(s => s.reviewStatus === 'pending').length, 0),
  };

  const getCertificationBadge = (status: string) => {
    const variants = {
      current: 'bg-green-100 text-green-800 border-green-300',
      expiring: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      expired: 'bg-red-100 text-red-800 border-red-300',
    };

    return (
      <Badge variant="outline" className={cn("text-xs capitalize", variants[status as keyof typeof variants])}>
        {status}
      </Badge>
    );
  };

  const getAccessLevelColor = (level: string) => {
    const colors = {
      read: 'text-blue-700 bg-blue-50',
      write: 'text-yellow-700 bg-yellow-50',
      admin: 'text-red-700 bg-red-50',
    };
    return colors[level as keyof typeof colors];
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const reviewCompliancePercentage = Math.round(
    (mockUsers.filter(u => {
      const reviewDate = new Date(u.lastReview);
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      return reviewDate >= ninetyDaysAgo;
    }).length / mockUsers.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-white">
          <div className="text-sm text-gray-600 mb-1">Total Users</div>
          <div className="text-2xl text-gray-900">{stats.totalUsers}</div>
        </Card>
        <Card className="p-4 bg-purple-50 border-purple-200">
          <div className="text-sm text-purple-700 mb-1">Privileged Users</div>
          <div className="text-2xl text-purple-900">{stats.privilegedUsers}</div>
        </Card>
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="text-sm text-red-700 mb-1">SoD Violations</div>
          <div className="text-2xl text-red-900">{stats.sodViolations}</div>
        </Card>
        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="text-sm text-yellow-700 mb-1">Pending Reviews</div>
          <div className="text-2xl text-yellow-900">{stats.pendingReviews}</div>
        </Card>
      </div>

      {/* Review Compliance */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-gray-900">Quarterly Review Compliance</h3>
          <span className="text-sm text-gray-600">{reviewCompliancePercentage}%</span>
        </div>
        <Progress value={reviewCompliancePercentage} />
        <p className="text-xs text-gray-600 mt-2">
          Reviews must be completed within 90 days to maintain compliance
        </p>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by name or user ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="text-sm border border-gray-300 rounded px-3 py-2"
          >
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filterViolations}
              onChange={(e) => setFilterViolations(e.target.checked)}
              className="rounded"
            />
            <span>Show only SoD violations</span>
          </label>

          <Button variant="outline" size="sm" className="ml-auto">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </Card>

      {/* User Access Table */}
      <div className="space-y-3">
        {filteredUsers.length === 0 ? (
          <Card className="p-12 text-center text-gray-500">
            No users found matching your filters.
          </Card>
        ) : (
          filteredUsers.map(user => (
            <Card key={user.userId} className="p-5 hover:shadow-md transition-shadow">
              <div className="space-y-4">
                {/* User Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="h-5 w-5 text-brand-blue" />
                      <h3 className="text-gray-900">{user.name}</h3>
                      {user.isPrivileged && (
                        <Badge className="bg-purple-100 text-purple-800 text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Privileged
                        </Badge>
                      )}
                      {user.sodViolations > 0 && (
                        <Badge className="bg-red-100 text-red-800 text-xs">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {user.sodViolations} SoD Violations
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span className="font-mono">{user.userId}</span>
                      <span className="text-gray-300">•</span>
                      <span>{user.department}</span>
                      <span className="text-gray-300">•</span>
                      <span>{user.role}</span>
                      <span className="text-gray-300">•</span>
                      <span>Last review: {formatDate(user.lastReview)}</span>
                    </div>
                  </div>
                  {getCertificationBadge(user.certificationStatus)}
                </div>

                {/* System Access */}
                <div>
                  <h4 className="text-xs text-gray-600 mb-2">System Access:</h4>
                  <div className="space-y-2">
                    {user.systemAccess.map((access, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                        <div className="flex-1 flex items-center gap-3">
                          <span className="text-gray-900">{access.system}</span>
                          <Badge className={cn("text-xs uppercase", getAccessLevelColor(access.accessLevel))}>
                            {access.accessLevel}
                          </Badge>
                          <span className="text-xs text-gray-500">Granted {formatDate(access.grantedDate)}</span>
                        </div>
                        {access.reviewStatus === 'approved' && (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Approved
                          </Badge>
                        )}
                        {access.reviewStatus === 'pending' && (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">
                            Pending Review
                          </Badge>
                        )}
                        {access.reviewStatus === 'revoked' && (
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                            Revoked
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                  <Button variant="outline" size="sm" className="text-xs">
                    Review Access
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs">
                    View in Okta
                  </Button>
                  {user.sodViolations > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs text-red-600 ml-auto">
                      <AlertTriangle className="h-3 w-3 mr-1.5" />
                      Investigate Violations
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
