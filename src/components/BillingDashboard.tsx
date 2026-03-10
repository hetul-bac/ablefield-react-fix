import {
  DollarSign,
  CreditCard,
  FileText,
  TrendingUp,
  ArrowRight,
  Users,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { PageHeader } from "./PageHeader";

interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  buttonText: string;
  onAction: () => void;
  buttonVariant?: "default" | "secondary";
}

function QuickActionCard({
  title,
  description,
  icon,
  buttonText,
  onAction,
  buttonVariant = "default",
}: QuickActionCardProps) {
  return (
    <Card className='p-6 hover:shadow-lg transition-all border-gray-200 dark:border-[oklch(0.269_0_0)] bg-white dark:bg-[oklch(0.205_0_0)] group'>
      <div className='flex items-start gap-4'>
        <div className='p-3 rounded-lg bg-brand-teal/10 dark:bg-brand-teal/20 group-hover:bg-brand-teal/20 dark:group-hover:bg-brand-teal/30 transition-colors'>
          {icon}
        </div>
        <div className='flex-1'>
          <h3 className='text-brand-blue dark:text-white mb-2'>{title}</h3>
          <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
            {description}
          </p>
          <Button
            onClick={onAction}
            variant={buttonVariant === "secondary" ? "outline" : "default"}
            className={
              buttonVariant === "secondary"
                ? "border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white dark:border-brand-teal dark:text-brand-teal dark:hover:bg-brand-teal dark:hover:text-white group-hover:gap-3 gap-2 transition-all"
                : "bg-brand-teal hover:bg-brand-teal/90 text-white group-hover:gap-3 gap-2 transition-all"
            }
            aria-label={buttonText}
            aria-hidden={true}
          >
            {buttonText}
            <ArrowRight className='h-4 w-4' />
          </Button>
        </div>
      </div>
    </Card>
  );
}

interface BillingDashboardProps {
  userName: string;
}

export function BillingDashboard({ userName }: BillingDashboardProps) {
  const navigate = useNavigate();

  return (
    <>
      {/* Page Header */}
      <PageHeader
        title={`Welcome ${userName.split(" ")[0]},`}
        description='Manage billing, subscriptions, and financial operations'
      />

      {/* Main Content */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8'>
        {/* Key Billing Metrics */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6'>
          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm text-muted-foreground'>Monthly Revenue</p>
                <p className='text-2xl mt-1 text-brand-blue'>$24,580</p>
                <p className='text-xs text-green-600 dark:text-green-400 mt-1'>
                  +12.5% from last month
                </p>
              </div>
              <div className='w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
                <DollarSign className='w-6 h-6 text-green-600 dark:text-green-400' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm text-muted-foreground'>
                  Active Subscriptions
                </p>
                <p className='text-2xl mt-1 text-brand-blue'>156</p>
                <p className='text-xs text-green-600 dark:text-green-400 mt-1'>
                  +8 new this month
                </p>
              </div>
              <div className='w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center'>
                <Users className='w-6 h-6 text-blue-600 dark:text-blue-400' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm text-muted-foreground'>
                  Pending Invoices
                </p>
                <p className='text-2xl mt-1 text-brand-blue'>12</p>
                <p className='text-xs text-amber-600 dark:text-amber-400 mt-1'>
                  $5,988 total
                </p>
              </div>
              <div className='w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center'>
                <AlertCircle className='w-6 h-6 text-amber-600 dark:text-amber-400' />
              </div>
            </div>
          </Card>

          <Card className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm text-muted-foreground'>Payment Success</p>
                <p className='text-2xl mt-1 text-brand-blue'>98.4%</p>
                <p className='text-xs text-green-600 dark:text-green-400 mt-1'>
                  Above industry avg
                </p>
              </div>
              <div className='w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center'>
                <CheckCircle className='w-6 h-6 text-green-600 dark:text-green-400' />
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Billing Activity */}
        <div>
          <h2 className='text-xl text-brand-blue dark:text-white mb-4'>
            Recent Billing Activity
          </h2>
          <Card className='p-6'>
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead>
                  <tr className='border-b'>
                    <th className='text-left p-3 text-sm text-muted-foreground'>
                      Invoice
                    </th>
                    <th className='text-left p-3 text-sm text-muted-foreground'>
                      Customer
                    </th>
                    <th className='text-left p-3 text-sm text-muted-foreground'>
                      Date
                    </th>
                    <th className='text-left p-3 text-sm text-muted-foreground'>
                      Amount
                    </th>
                    <th className='text-left p-3 text-sm text-muted-foreground'>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className='border-b hover:bg-muted/50'>
                    <td className='p-3 text-sm text-brand-blue'>
                      #INV-2025-156
                    </td>
                    <td className='p-3 text-sm'>TechCorp Inc.</td>
                    <td className='p-3 text-sm'>Oct 28, 2025</td>
                    <td className='p-3 text-sm'>$499.00</td>
                    <td className='p-3 text-sm'>
                      <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
                        Paid
                      </Badge>
                    </td>
                  </tr>
                  <tr className='border-b hover:bg-muted/50'>
                    <td className='p-3 text-sm text-brand-blue'>
                      #INV-2025-155
                    </td>
                    <td className='p-3 text-sm'>Global Solutions Ltd.</td>
                    <td className='p-3 text-sm'>Oct 27, 2025</td>
                    <td className='p-3 text-sm'>$299.00</td>
                    <td className='p-3 text-sm'>
                      <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
                        Paid
                      </Badge>
                    </td>
                  </tr>
                  <tr className='border-b hover:bg-muted/50'>
                    <td className='p-3 text-sm text-brand-blue'>
                      #INV-2025-154
                    </td>
                    <td className='p-3 text-sm'>StartupXYZ</td>
                    <td className='p-3 text-sm'>Oct 26, 2025</td>
                    <td className='p-3 text-sm'>$99.00</td>
                    <td className='p-3 text-sm'>
                      <Badge className='bg-amber-100 text-amber-700 border-0 text-xs'>
                        Pending
                      </Badge>
                    </td>
                  </tr>
                  <tr className='border-b hover:bg-muted/50'>
                    <td className='p-3 text-sm text-brand-blue'>
                      #INV-2025-153
                    </td>
                    <td className='p-3 text-sm'>Enterprise Co.</td>
                    <td className='p-3 text-sm'>Oct 25, 2025</td>
                    <td className='p-3 text-sm'>$999.00</td>
                    <td className='p-3 text-sm'>
                      <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
                        Paid
                      </Badge>
                    </td>
                  </tr>
                  <tr className='border-b hover:bg-muted/50'>
                    <td className='p-3 text-sm text-brand-blue'>
                      #INV-2025-152
                    </td>
                    <td className='p-3 text-sm'>Digital Agency</td>
                    <td className='p-3 text-sm'>Oct 24, 2025</td>
                    <td className='p-3 text-sm'>$199.00</td>
                    <td className='p-3 text-sm'>
                      <Badge className='bg-green-100 text-green-700 border-0 text-xs'>
                        Paid
                      </Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className='mt-4 pt-4 border-t'>
              <Button
                variant='outline'
                className='border-brand-teal text-brand-teal hover:bg-brand-teal hover:text-white'
                onClick={() => navigate("/billing")}
              >
                View All Billing History
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
