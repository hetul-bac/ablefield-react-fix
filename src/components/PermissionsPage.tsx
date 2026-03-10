import { Card } from "./ui/card";
import {
  ShieldCheck,
  Check,
  Eye,
  AlertCircle,
  Lock,
  Minus,
  BarChart3,
  FileText,
  Globe,
  Plug,
  CreditCard,
  Users,
  UserCircle,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { FeaturesHeader } from "./FeaturesHeader";

export function PermissionsPage() {
  return (
    <div className='min-h-screen bg-white dark:bg-[#171717]'>
      <FeaturesHeader />
      <div className='max-w-[1600px] mx-auto px-6 py-8'>
        {/* Permissions Table */}
        <Card className='p-6 md:p-8'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='min-w-[200px]'>
                    Feature / Permission
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Super Admin
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Company Admin
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Billing Admin
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Team Lead
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Team Member
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Compliance Officer
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Auditor
                  </TableHead>
                  <TableHead className='text-center min-w-[140px]'>
                    Dev
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Dashboard Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <BarChart3 className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Dashboard & Analytics
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View Dashboard</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View audit logs</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                </TableRow>

                {/* Reports Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <FileText className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Reports & Compliance
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View historical reports</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Generate new reports</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Download reports</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                {/* <TableRow>
                  <TableCell>Share reports externally</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Lock className='w-5 h-5 mx-auto text-orange-600 dark:text-orange-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow> */}

                {/* Avatar Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <UserCircle className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Avatar
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Platform Advisor</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Super Admin</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Audit Avatar</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Compliance Avatar</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Developer Avatar</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                {/* Accessibility Testing Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <Globe className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Accessibility Testing
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Website Scanner</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Manual Check</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>PDF Check</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                {/* Compliance Pages Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <ShieldCheck className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Compliance Pages
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View Financials compliance</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View Healthcare compliance</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View Workforce compliance</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Update compliance data</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                {/* Connectors Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <Plug className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Connectors & Integration
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View connectors</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Eye className='w-5 h-5 mx-auto text-blue-600 dark:text-blue-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Add new connectors</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Lock className='w-5 h-5 mx-auto text-orange-600 dark:text-orange-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Configure connectors</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Test connector connections</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                {/* Billing Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <CreditCard className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        Billing & Subscription
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View billing information</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Update payment methods</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Manage subscriptions</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View invoices</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                {/* User Management Section */}
                <TableRow className='bg-gray-50 dark:bg-gray-900/50'>
                  <TableCell colSpan={9}>
                    <div className='flex items-center gap-2'>
                      <Users className='w-4 h-4 text-brand-blue dark:text-brand-teal' />
                      <span className='text-brand-blue dark:text-white'>
                        User Management & Settings
                      </span>
                    </div>
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>View own profile</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Edit own profile</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Manage team members</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell>Assign user roles</TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Check className='w-5 h-5 mx-auto text-green-600 dark:text-green-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <AlertCircle className='w-5 h-5 mx-auto text-yellow-600 dark:text-yellow-400' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                  <TableCell className='text-center'>
                    <Minus className='w-4 h-4 mx-auto text-gray-300' />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Legend */}
          <div className='mt-6 pt-6 border-t border-border'>
            <div className='flex flex-wrap gap-4'>
              <div className='flex items-center gap-2'>
                <Check className='w-4 h-4 text-green-600 dark:text-green-400' />
                <span className='text-sm text-muted-foreground'>
                  Full Access
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <Eye className='w-4 h-4 text-blue-600 dark:text-blue-400' />
                <span className='text-sm text-muted-foreground'>View Only</span>
              </div>
              <div className='flex items-center gap-2'>
                <AlertCircle className='w-4 h-4 text-yellow-600 dark:text-yellow-400' />
                <span className='text-sm text-muted-foreground'>
                  Limited Access
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <Lock className='w-4 h-4 text-orange-600 dark:text-orange-400' />
                <span className='text-sm text-muted-foreground'>
                  Requires Approval
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <Minus className='w-4 h-4 text-gray-300' />
                <span className='text-sm text-muted-foreground'>No Access</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
