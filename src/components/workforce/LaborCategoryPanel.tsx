import React from 'react';
import { Briefcase, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { cn } from '../ui/utils';

interface LaborCategory {
  category: string;
  level: 'I' | 'II' | 'III' | 'IV' | 'V';
  employees: number;
  approvedRate: number;
  certificationRequired: boolean;
  certificationCompliance: number;
  educationRequirement: string;
  experienceRequirement: string;
  contract: string;
  issues: number;
}

const laborCategories: LaborCategory[] = [
  {
    category: 'Software Engineer',
    level: 'III',
    employees: 45,
    approvedRate: 125.50,
    certificationRequired: true,
    certificationCompliance: 100,
    educationRequirement: "Bachelor's in CS or related",
    experienceRequirement: '5+ years',
    contract: 'DOD-2024-001',
    issues: 0,
  },
  {
    category: 'Senior System Architect',
    level: 'V',
    employees: 8,
    approvedRate: 185.75,
    certificationRequired: true,
    certificationCompliance: 87.5,
    educationRequirement: "Master's in CS or equivalent",
    experienceRequirement: '10+ years',
    contract: 'DOD-2024-001',
    issues: 1,
  },
  {
    category: 'Project Manager',
    level: 'IV',
    employees: 12,
    approvedRate: 145.00,
    certificationRequired: true,
    certificationCompliance: 91.7,
    educationRequirement: "Bachelor's in any field",
    experienceRequirement: '7+ years',
    contract: 'NASA-2025-012',
    issues: 1,
  },
  {
    category: 'Quality Assurance Analyst',
    level: 'II',
    employees: 18,
    approvedRate: 95.25,
    certificationRequired: false,
    certificationCompliance: 100,
    educationRequirement: "Associate's or Bachelor's",
    experienceRequirement: '2+ years',
    contract: 'DOD-2024-001',
    issues: 0,
  },
  {
    category: 'Technical Writer',
    level: 'III',
    employees: 6,
    approvedRate: 85.50,
    certificationRequired: false,
    certificationCompliance: 100,
    educationRequirement: "Bachelor's in English or Technical Writing",
    experienceRequirement: '3+ years',
    contract: 'NASA-2025-012',
    issues: 0,
  },
];

export function LaborCategoryPanel() {
  const totalEmployees = laborCategories.reduce((sum, cat) => sum + cat.employees, 0);
  const totalIssues = laborCategories.reduce((sum, cat) => sum + cat.issues, 0);
  const avgCompliance = Math.round(
    laborCategories.reduce((sum, cat) => sum + cat.certificationCompliance, 0) / laborCategories.length
  );

  const getLevelColor = (level: string) => {
    const colors = {
      'I': 'bg-gray-100 text-gray-800',
      'II': 'bg-blue-100 text-blue-800',
      'III': 'bg-green-100 text-green-800',
      'IV': 'bg-purple-100 text-purple-800',
      'V': 'bg-orange-100 text-orange-800',
    };
    return colors[level as keyof typeof colors];
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Briefcase className="h-5 w-5 text-brand-blue" />
            <h3 className="text-gray-900">Labor Category Compliance</h3>
          </div>
          <p className="text-sm text-gray-600">
            Employee assignments and qualification verification
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl text-blue-900">{laborCategories.length}</div>
            <div className="text-xs text-blue-700">Categories</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl text-green-900">{totalEmployees}</div>
            <div className="text-xs text-green-700">Total Employees</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl text-orange-900">{totalIssues}</div>
            <div className="text-xs text-orange-700">Compliance Issues</div>
          </div>
        </div>

        {/* Average Compliance */}
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-700">Average Certification Compliance</span>
            <span className="font-mono text-gray-900">{avgCompliance}%</span>
          </div>
          <Progress value={avgCompliance} />
        </div>

        {/* Labor Categories */}
        <div>
          <h4 className="text-sm text-gray-700 mb-3">Active Labor Categories</h4>
          <div className="space-y-3">
            {laborCategories.map((category, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-4 rounded-lg border transition-colors",
                  category.issues > 0
                    ? "bg-orange-50 border-orange-200"
                    : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm text-gray-900">{category.category}</h4>
                      <Badge className={cn("text-xs", getLevelColor(category.level))}>
                        Level {category.level}
                      </Badge>
                      {category.certificationRequired && (
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          Cert Required
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span>{category.employees} employees</span>
                      <span className="text-gray-300">•</span>
                      <span className="font-mono">${Number(category.approvedRate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / hr</span>
                      <span className="text-gray-300">•</span>
                      <span>{category.contract}</span>
                    </div>
                  </div>
                  {category.issues > 0 ? (
                    <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300 text-xs">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      {category.issues} Issue{category.issues > 1 ? 's' : ''}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300 text-xs">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  )}
                </div>

                {/* Requirements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-600">Education: </span>
                    <span className="text-gray-900">{category.educationRequirement}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Experience: </span>
                    <span className="text-gray-900">{category.experienceRequirement}</span>
                  </div>
                </div>

                {/* Certification Compliance */}
                {category.certificationRequired && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Certification Compliance</span>
                      <span className="font-mono text-gray-900">{category.certificationCompliance}%</span>
                    </div>
                    <Progress value={category.certificationCompliance} className="h-1.5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
          <Button variant="default" size="sm">
            <TrendingUp className="h-3 w-3 mr-1.5" />
            Run Compliance Check
          </Button>
          <Button variant="outline" size="sm">
            Export Report
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto">
            View Contracts
          </Button>
        </div>
      </div>
    </Card>
  );
}
