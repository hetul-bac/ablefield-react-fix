import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Shield,
  Lock,
  Eye,
  FileCheck,
  Server,
  Key,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
} from "lucide-react";

export function SecurityPostureSection() {
  const securityFeatures = [
    {
      icon: Shield,
      title: "FedRAMP Li-SaaS Compliance",
      description:
        "Built following Federal Risk and Authorization Management Program standards for government-grade security",
    },
    {
      icon: FileCheck,
      title: "SOC 2 Type II Certified",
      description:
        "Independently audited security controls for availability, confidentiality, and processing integrity",
    },
    {
      icon: Lock,
      title: "HIPAA-Compliant Infrastructure",
      description:
        "End-to-end encryption with secure handling of protected health information across all systems",
    },
    {
      icon: Key,
      title: "AES-256 Military-Grade Encryption",
      description:
        "Bank-level encryption protecting all data at rest and in transit across global infrastructure",
    },
    {
      icon: Eye,
      title: "Advanced Role-Based Access Control",
      description:
        "Granular permission system with 7 user roles, 28-feature matrix, and complete audit trails",
    },
    {
      icon: Server,
      title: "Secure Multi-Tenant Architecture",
      description:
        "Complete data isolation between organizations with comprehensive audit logging and monitoring",
    },
  ];

  const certifications = [
    {
      name: "SOC 2 Type II",
      color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    },
    {
      name: "HIPAA",
      color:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    },
    {
      name: "FedRAMP Ready",
      color:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    },
    {
      name: "ISO 27001",
      color:
        "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    },
  ];

  const securityDocuments = [
    {
      name: "Security White Paper",
      description: "Detailed architecture and security controls",
      icon: FileText,
      size: "2.4 MB",
    },
    {
      name: "SOC 2 Type II Report",
      description: "Latest independent audit results",
      icon: FileCheck,
      size: "1.8 MB",
    },
    {
      name: "Penetration Test Results",
      description: "Annual third-party security assessment",
      icon: Shield,
      size: "950 KB",
    },
  ];

  const complianceHighlights = [
    {
      title: "99.99% Uptime Guarantee",
    },
    {
      title: "Multi-Region Data Redundancy",
    },
    {
      title: "24/7 Security Operations Center",
    },
    {
      title: "Dedicated Enterprise Support",
    },
    {
      title: "Continuous Threat Monitoring",
    },
    {
      title: "Annual Third-Party Security Audits",
    },
    {
      title: "Sub-1-Hour Incident Response",
    },
    {
      title: "US-Based Infrastructure & Data Residency",
    },
    {
      title: "Quarterly Penetration Testing",
    },
    {
      title: "Automatic Regulatory Compliance Updates",
    },
  ];

  return (
    <div
      id='security'
      className='py-16 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900'
    >
      <div className='max-w-7xl mx-auto'>
        {/* Section Header */}
        <div className='text-center mb-12'>
          <h2 className='text-4xl font-bold text-brand-blue dark:text-white mb-3'>
            Built for the Most Regulated Industries
          </h2>
          <p className='text-lg text-muted-foreground max-w-2xl mx-auto'>
            SOC 2, HIPAA, FedRAMP-ready—your compliance data is protected by the
            same enterprise-grade standards you need to meet
          </p>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Left Column - Security Features */}
          <div className='lg:col-span-2 space-y-6'>
            {/* Certifications Card */}
            <Card className='p-6'>
              {/* <h3 className='text-brand-blue dark:text-white mb-4 flex items-center gap-2'>
                <Shield className='h-5 w-5' />
                Security Certifications & Compliance
              </h3> */}

              {/* <div className="flex flex-wrap gap-3 mb-6">
                {certifications.map((cert, index) => (
                  <Badge
                    key={index}
                    className={`px-4 py-2 text-sm ${cert.color} border-0`}
                  >
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {cert.name}
                  </Badge>
                ))}
              </div> */}

              <div className='space-y-6'>
                {securityFeatures.map((feature, index) => (
                  <div key={index} className='flex items-start gap-4'>
                    <div className='flex-shrink-0 w-12 h-12 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex items-center justify-center'>
                      <feature.icon className='h-6 w-6 text-brand-teal' />
                    </div>
                    <div>
                      <h3 className='text-brand-blue dark:text-white mb-2'>
                        {feature.title}
                      </h3>
                      <p className='text-muted-foreground'>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column - Documentation */}
          <div>
            {/* Enterprise Security Operations */}
            <Card className='p-6'>
              <h3 className='text-brand-blue dark:text-white mb-4'>
                Enterprise Security Operations
              </h3>

              <div className='space-y-3'>
                {complianceHighlights.map((highlight, index) => (
                  <div key={index} className='flex items-center gap-3'>
                    <CheckCircle2 className='h-5 w-5 text-green-500 flex-shrink-0' />
                    <span className='text-sm text-brand-blue dark:text-white'>
                      {highlight.title}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
