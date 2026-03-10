import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { FileText, BookOpen, Code, Video, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";

export function DocsPage() {
  return (
    <div className='space-y-6'>
      {/* Quick Links */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
        <Card className='p-6 hover:shadow-md transition-shadow cursor-pointer'>
          <div className='flex flex-col items-center text-center'>
            <div className='w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-3'>
              <BookOpen className='w-6 h-6 text-blue-600 dark:text-blue-400' />
            </div>
            <h3 className='text-brand-blue dark:text-white mb-1'>
              Getting Started
            </h3>
            <p className='text-sm text-muted-foreground'>Quick start guide</p>
          </div>
        </Card>

        <Card className='p-6 hover:shadow-md transition-shadow cursor-pointer'>
          <div className='flex flex-col items-center text-center'>
            <div className='w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3'>
              <Code className='w-6 h-6 text-green-600 dark:text-green-400' />
            </div>
            <h3 className='text-brand-blue dark:text-white mb-1'>
              API Reference
            </h3>
            <p className='text-sm text-muted-foreground'>Developer docs</p>
          </div>
        </Card>

        <Card className='p-6 hover:shadow-md transition-shadow cursor-pointer'>
          <div className='flex flex-col items-center text-center'>
            <div className='w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-3'>
              <Video className='w-6 h-6 text-purple-600 dark:text-purple-400' />
            </div>
            <h3 className='text-brand-blue dark:text-white mb-1'>
              Video Tutorials
            </h3>
            <p className='text-sm text-muted-foreground'>Watch & learn</p>
          </div>
        </Card>

        <Card className='p-6 hover:shadow-md transition-shadow cursor-pointer'>
          <div className='flex flex-col items-center text-center'>
            <div className='w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-3'>
              <FileText className='w-6 h-6 text-orange-600 dark:text-orange-400' />
            </div>
            <h3 className='text-brand-blue dark:text-white mb-1'>
              Release Notes
            </h3>
            <p className='text-sm text-muted-foreground'>What's new</p>
          </div>
        </Card>
      </div>

      {/* Documentation Sections */}
      <Card className='p-6'>
        <h2 className='text-2xl text-brand-blue dark:text-white mb-4'>
          Documentation
        </h2>
        <div className='space-y-4'>
          {/* Compliance Section */}
          <div className='p-4 border rounded-lg'>
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <div className='flex items-center gap-2 mb-2'>
                  <h3 className='text-lg text-brand-blue dark:text-white'>
                    Compliance Integration Guide
                  </h3>
                  <Badge className='bg-blue-100 text-blue-700 border-0'>
                    New
                  </Badge>
                </div>
                <p className='text-sm text-muted-foreground mb-3'>
                  Learn how to integrate compliance data from AWS, Okta, ERP
                  systems, and more to create a unified evidence store for
                  regulatory compliance.
                </p>
                <div className='flex flex-wrap gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    HIPAA §164.312
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    DCAA
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    AWS
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Okta
                  </Badge>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                className='text-brand-teal hover:text-brand-blue ml-4'
                aria-label='Compliance Integration Guide'
              >
                <ExternalLink className='w-4 h-4' />
              </Button>
            </div>
          </div>

          {/* Accessibility Section */}
          <div className='p-4 border rounded-lg'>
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
                  WCAG Accessibility Testing
                </h3>
                <p className='text-sm text-muted-foreground mb-3'>
                  Complete guide to website, manual, and PDF accessibility
                  testing following WCAG 2.1 Level AA standards.
                </p>
                <div className='flex flex-wrap gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    WCAG 2.1
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Level AA
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Automated Scans
                  </Badge>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                className='text-brand-teal hover:text-brand-blue ml-4'
                aria-label='WCAG Accessibility Testing'
              >
                <ExternalLink className='w-4 h-4' />
              </Button>
            </div>
          </div>

          {/* Connectors Section */}
          <div className='p-4 border rounded-lg'>
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
                  Connector Configuration
                </h3>
                <p className='text-sm text-muted-foreground mb-3'>
                  Setup guides for AWS Compliance Suite, Okta, SAP S/4HANA,
                  Salesforce Health Cloud, and more.
                </p>
                <div className='flex flex-wrap gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    OAuth
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Webhooks
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    API Keys
                  </Badge>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                className='text-brand-teal hover:text-brand-blue ml-4'
                aria-label='Connector Configuration'
              >
                <ExternalLink className='w-4 h-4' />
              </Button>
            </div>
          </div>

          {/* API Section */}
          <div className='p-4 border rounded-lg'>
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <h3 className='text-lg text-brand-blue dark:text-white mb-2'>
                  REST API Documentation
                </h3>
                <p className='text-sm text-muted-foreground mb-3'>
                  Complete API reference with authentication, endpoints, and
                  code examples in multiple languages.
                </p>
                <div className='flex flex-wrap gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    REST API
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Authentication
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    Rate Limits
                  </Badge>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                className='text-brand-teal hover:text-brand-blue ml-4'
                aria-label='REST API Documentation'
              >
                <ExternalLink className='w-4 h-4' />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Code Examples */}
      <Card className='p-6'>
        <h2 className='text-2xl text-brand-blue dark:text-white mb-4'>
          Popular Code Examples
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div className='p-4 border rounded-lg'>
            <div className='flex items-center gap-2 mb-2'>
              <Code className='w-5 h-5 text-brand-teal' />
              <h3 className='text-brand-blue dark:text-white'>
                Scan a Website via API
              </h3>
            </div>
            <p className='text-sm text-muted-foreground mb-3'>
              Initiate an accessibility scan programmatically
            </p>
            <Badge variant='outline' className='text-xs'>
              JavaScript
            </Badge>
          </div>

          <div className='p-4 border rounded-lg'>
            <div className='flex items-center gap-2 mb-2'>
              <Code className='w-5 h-5 text-brand-teal' />
              <h3 className='text-brand-blue dark:text-white'>
                AWS Compliance Setup
              </h3>
            </div>
            <p className='text-sm text-muted-foreground mb-3'>
              Connect to AWS IAM, KMS, and CloudTrail
            </p>
            <Badge variant='outline' className='text-xs'>
              Python
            </Badge>
          </div>

          <div className='p-4 border rounded-lg'>
            <div className='flex items-center gap-2 mb-2'>
              <Code className='w-5 h-5 text-brand-teal' />
              <h3 className='text-brand-blue dark:text-white'>
                Okta Integration
              </h3>
            </div>
            <p className='text-sm text-muted-foreground mb-3'>
              Sync identity logs and access data
            </p>
            <Badge variant='outline' className='text-xs'>
              Node.js
            </Badge>
          </div>

          <div className='p-4 border rounded-lg'>
            <div className='flex items-center gap-2 mb-2'>
              <Code className='w-5 h-5 text-brand-teal' />
              <h3 className='text-brand-blue dark:text-white'>
                Webhook Configuration
              </h3>
            </div>
            <p className='text-sm text-muted-foreground mb-3'>
              Receive real-time compliance notifications
            </p>
            <Badge variant='outline' className='text-xs'>
              cURL
            </Badge>
          </div>
        </div>
      </Card>

      {/* Support */}
      <Card className='p-6 bg-gradient-to-br from-brand-blue/5 to-brand-teal/5 border-brand-blue/20'>
        <div className='flex items-center justify-between'>
          <div>
            <h2 className='text-xl text-brand-blue dark:text-white mb-2'>
              Need Help?
            </h2>
            <p className='text-muted-foreground'>
              Our support team is available 24/7 to assist you with any
              questions.
            </p>
          </div>
          <Button className='bg-brand-blue hover:bg-brand-blue/90 text-white'>
            Contact Support
          </Button>
        </div>
      </Card>
    </div>
  );
}
