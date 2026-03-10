import React from 'react';
import { Shield, CheckCircle, AlertTriangle, XCircle, ExternalLink, FileText } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { cn } from '../ui/utils';

interface ITGCControl {
  id: string;
  category: 'change' | 'access' | 'backup' | 'segregation' | 'security';
  title: string;
  description: string;
  status: 'compliant' | 'partial' | 'non-compliant';
  lastReview: string;
  evidenceCount: number;
  compliancePercentage: number;
  findings: number;
  owner: string;
}

const itgcControls: ITGCControl[] = [
  {
    id: 'ITGC-001',
    category: 'change',
    title: 'Change Management Process',
    description: 'All changes to production systems require documented approval, testing, and review',
    status: 'compliant',
    lastReview: '2025-11-01',
    evidenceCount: 24,
    compliancePercentage: 98,
    findings: 0,
    owner: 'IT Operations',
  },
  {
    id: 'ITGC-002',
    category: 'change',
    title: 'Emergency Change Controls',
    description: 'Emergency changes have documented justification and post-implementation review',
    status: 'partial',
    lastReview: '2025-10-28',
    evidenceCount: 8,
    compliancePercentage: 75,
    findings: 2,
    owner: 'IT Operations',
  },
  {
    id: 'ITGC-003',
    category: 'access',
    title: 'User Access Reviews',
    description: 'Quarterly reviews of user access rights to critical systems',
    status: 'compliant',
    lastReview: '2025-10-30',
    evidenceCount: 156,
    compliancePercentage: 100,
    findings: 0,
    owner: 'IT Security',
  },
  {
    id: 'ITGC-004',
    category: 'access',
    title: 'Privileged Access Management',
    description: 'Administrative access is properly controlled and monitored',
    status: 'compliant',
    lastReview: '2025-11-02',
    evidenceCount: 45,
    compliancePercentage: 94,
    findings: 0,
    owner: 'IT Security',
  },
  {
    id: 'ITGC-005',
    category: 'access',
    title: 'Terminated User Access Removal',
    description: 'Access for terminated employees is removed within 24 hours',
    status: 'non-compliant',
    lastReview: '2025-10-25',
    evidenceCount: 12,
    compliancePercentage: 65,
    findings: 3,
    owner: 'HR & IT Security',
  },
  {
    id: 'ITGC-006',
    category: 'backup',
    title: 'Data Backup & Recovery',
    description: 'Critical data is backed up daily with documented recovery testing',
    status: 'compliant',
    lastReview: '2025-11-03',
    evidenceCount: 90,
    compliancePercentage: 100,
    findings: 0,
    owner: 'IT Infrastructure',
  },
  {
    id: 'ITGC-007',
    category: 'backup',
    title: 'Disaster Recovery Plan',
    description: 'DR plan is documented, tested annually, and kept up-to-date',
    status: 'partial',
    lastReview: '2025-09-15',
    evidenceCount: 6,
    compliancePercentage: 80,
    findings: 1,
    owner: 'IT Infrastructure',
  },
  {
    id: 'ITGC-008',
    category: 'segregation',
    title: 'Segregation of Duties',
    description: 'Incompatible duties are properly segregated to prevent fraud',
    status: 'compliant',
    lastReview: '2025-10-20',
    evidenceCount: 34,
    compliancePercentage: 92,
    findings: 0,
    owner: 'IT Security',
  },
  {
    id: 'ITGC-009',
    category: 'security',
    title: 'Security Patch Management',
    description: 'Critical security patches applied within 30 days of release',
    status: 'non-compliant',
    lastReview: '2025-10-30',
    evidenceCount: 18,
    compliancePercentage: 68,
    findings: 4,
    owner: 'IT Security',
  },
  {
    id: 'ITGC-010',
    category: 'security',
    title: 'Antivirus & Malware Protection',
    description: 'All systems have updated antivirus with centralized management',
    status: 'compliant',
    lastReview: '2025-11-05',
    evidenceCount: 234,
    compliancePercentage: 99,
    findings: 0,
    owner: 'IT Security',
  },
];

const categoryIcons = {
  change: Database,
  access: Users,
  backup: Archive,
  segregation: Shield,
  security: Lock,
};

const categoryColors = {
  change: 'bg-blue-100 text-blue-800 border-blue-300',
  access: 'bg-purple-100 text-purple-800 border-purple-300',
  backup: 'bg-green-100 text-green-800 border-green-300',
  segregation: 'bg-orange-100 text-orange-800 border-orange-300',
  security: 'bg-red-100 text-red-800 border-red-300',
};

export function ITGCControlGrid() {
  const getStatusBadge = (status: string) => {
    const variants = {
      compliant: { icon: CheckCircle, className: 'bg-green-100 text-green-800 border-green-300' },
      partial: { icon: AlertTriangle, className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      'non-compliant': { icon: XCircle, className: 'bg-red-100 text-red-800 border-red-300' },
    };

    const variant = variants[status as keyof typeof variants];
    const Icon = variant.icon;

    return (
      <Badge variant="outline" className={cn("text-xs", variant.className)}>
        <Icon className="h-3 w-3 mr-1" />
        {status === 'non-compliant' ? 'Non-Compliant' : status === 'partial' ? 'Partial' : 'Compliant'}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const daysAgo = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (daysAgo === 0) return 'Today';
    if (daysAgo === 1) return '1 day ago';
    if (daysAgo < 7) return `${daysAgo} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-gray-900">ITGC Control Status</h2>
        <Badge variant="outline" className="bg-brand-teal/10 text-brand-teal">
          {itgcControls.length} Controls
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {itgcControls.map(control => (
          <Card
            key={control.id}
            className={cn(
              "p-5 hover:shadow-md transition-shadow border-l-4",
              control.status === 'compliant' && "border-l-green-500",
              control.status === 'partial' && "border-l-yellow-500",
              control.status === 'non-compliant' && "border-l-red-500"
            )}
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className={cn("text-xs uppercase", categoryColors[control.category])}>
                      {control.category}
                    </Badge>
                    <span className="text-xs text-gray-500 font-mono">{control.id}</span>
                  </div>
                  <h3 className="text-gray-900 mb-1">{control.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {control.description}
                  </p>
                </div>
                {getStatusBadge(control.status)}
              </div>

              {/* Compliance Progress */}
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Compliance</span>
                  <span className="font-mono text-gray-900">{control.compliancePercentage}%</span>
                </div>
                <Progress value={control.compliancePercentage} />
              </div>

              {/* Metadata */}
              <div className="flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center gap-4">
                  <span>
                    <FileText className="h-3 w-3 inline mr-1" />
                    {control.evidenceCount} evidence
                  </span>
                  {control.findings > 0 && (
                    <span className="text-red-600">
                      <AlertTriangle className="h-3 w-3 inline mr-1" />
                      {control.findings} findings
                    </span>
                  )}
                </div>
                <span>{formatDate(control.lastReview)}</span>
              </div>

              {/* Owner */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-600">Owner: {control.owner}</span>
                <Button variant="ghost" size="sm" className="h-8">
                  View Details
                  <ExternalLink className="h-3 w-3 ml-1.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Import placeholders for missing icons
import { Database, Users, Archive, Lock } from 'lucide-react';
