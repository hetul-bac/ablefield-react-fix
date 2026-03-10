import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  AlertCircle,
  Shield,
  Zap,
  Clock,
  Users,
  ExternalLink,
} from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { PageHeader } from "./PageHeader";
import { toast } from "sonner";

interface ConnectorDetailPageProps {
  connectorId: string;
  name: string;
  description: string;
  logo?: string;
  monthlyPrice: number;
  category: string;
  features: string[];
  requirements: string[];
  documentation?: string;
  supportedIntegrations?: string[];
}

export function ConnectorDetailPage({
  connectorId,
  name,
  description,
  logo,
  monthlyPrice,
  category,
  features,
  requirements,
  documentation,
  supportedIntegrations = [],
}: ConnectorDetailPageProps) {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Mock plans - in real app, fetch from API
  const availablePlans = [
    { id: "starter", name: "Starter", price: 49, period: "month" },
    { id: "expansion", name: "Expansion", price: 249, period: "month" },
    { id: "advanced", name: "Advanced", price: 1499, period: "month" },
    { id: "enterprise", name: "Enterprise", price: null, period: "month" },
  ];

  const handlePurchase = () => {
    if (!selectedPlan) {
      toast.error("Please select a pricing plan first");
      return;
    }

    const plan = availablePlans.find((p) => p.id === selectedPlan);
    toast.success(`Purchasing ${name} connector with ${plan?.name} plan...`);
    // Navigate to payment or show payment dialog
  };

  return (
    <div className='flex-1 bg-gray-50 dark:bg-gray-950/50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Back Button */}
        <Button
          variant='ghost'
          onClick={() => navigate("/connectors")}
          className='mb-4'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Connectors
        </Button>

        {/* Page Header */}
        <div className='mb-6'>
          <div className='flex items-start gap-4'>
            {logo && (
              <div className='w-16 h-16 rounded-lg border-2 border-brand-blue/30 bg-white dark:bg-card flex items-center justify-center p-3'>
                <img
                  src={logo}
                  alt={`${name} Connector Logo`}
                  className='w-full h-full object-contain'
                  aria-label={`${name} Connector Logo`}
                />
              </div>
            )}
            <div className='flex-1'>
              <div className='flex items-center gap-3 mb-2'>
                <h1 className='text-3xl text-brand-blue dark:text-white'>
                  {name} Connector
                </h1>
                <Badge className='bg-brand-teal text-white'>{category}</Badge>
              </div>
              <p className='text-muted-foreground'>{description}</p>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Left Column - Details */}
          <div className='lg:col-span-2 space-y-6'>
            <Tabs defaultValue='overview' className='w-full'>
              <TabsList className='grid w-full grid-cols-3'>
                <TabsTrigger value='overview'>Overview</TabsTrigger>
                <TabsTrigger value='features'>Features</TabsTrigger>
                <TabsTrigger value='requirements'>Requirements</TabsTrigger>
              </TabsList>

              <TabsContent value='overview' className='space-y-6'>
                <Card className='bg-white dark:bg-card'>
                  <CardHeader>
                    <CardTitle>About this Connector</CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <p className='text-sm text-muted-foreground'>
                      The {name} connector enables seamless integration between
                      Ablefield and your {name} environment. Automatically sync
                      compliance data, user access controls, and security
                      configurations.
                    </p>

                    {supportedIntegrations.length > 0 && (
                      <div>
                        <h4 className='text-sm mb-2'>Supported Integrations</h4>
                        <div className='flex flex-wrap gap-2'>
                          {supportedIntegrations.map((integration, idx) => (
                            <Badge key={idx} variant='outline'>
                              {integration}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {documentation && (
                      <Button
                        variant='outline'
                        className='w-full justify-start'
                      >
                        <ExternalLink className='w-4 h-4 mr-2' />
                        View Documentation
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value='features' className='space-y-6'>
                <Card className='bg-white dark:bg-card'>
                  <CardHeader>
                    <CardTitle>Key Features</CardTitle>
                    <CardDescription>
                      What this connector provides
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className='space-y-3' aria-label='Key features'>
                      {features.map((feature, idx) => (
                        <li
                          key={`feature-${idx}`}
                          className='flex items-start gap-3'
                        >
                          <Check className='w-5 h-5 text-brand-teal flex-shrink-0 mt-0.5' />
                          <span className='text-sm'>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value='requirements' className='space-y-6'>
                <Card className='bg-white dark:bg-card'>
                  <CardHeader>
                    <CardTitle>Requirements</CardTitle>
                    <CardDescription>
                      What you need to get started
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className='space-y-3' aria-label='Requirements'>
                      {requirements.map((requirement, idx) => (
                        <li
                          key={`requirement-${idx}`}
                          className='flex items-start gap-3'
                        >
                          <AlertCircle
                            className='w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5'
                            aria-label={`Requirement ${idx + 1}`}
                          />
                          <span className='text-sm'>{requirement}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Benefits */}
            <Card className='bg-white dark:bg-card'>
              <CardHeader>
                <CardTitle>Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                  <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                    <Clock
                      className='w-8 h-8 text-brand-blue mb-2'
                      aria-label='Save Time'
                    />
                    <h4 className='text-sm mb-1' aria-label='Save Time'>
                      Save Time
                    </h4>
                    <p className='text-xs text-muted-foreground'>
                      Automate data sync and reduce manual work
                    </p>
                  </div>
                  <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                    <Shield
                      className='w-8 h-8 text-brand-teal mb-2'
                      aria-label='Enhanced Security'
                    />
                    <h4 className='text-sm mb-1' aria-label='Enhanced Security'>
                      Enhanced Security
                    </h4>
                    <p className='text-xs text-muted-foreground'>
                      Enterprise-grade encryption and compliance
                    </p>
                  </div>
                  <div className='p-4 rounded-lg border bg-gray-50 dark:bg-gray-800'>
                    <Zap className='w-8 h-8 text-purple-600 mb-2' />
                    <h4 className='text-sm mb-1'>Real-time Sync</h4>
                    <p className='text-xs text-muted-foreground'>
                      Instant updates across platforms
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Purchase */}
          <div className='space-y-6'>
            {/* Pricing Card */}
            <Card className='bg-white dark:bg-card border-brand-teal/30 sticky top-6'>
              <CardHeader>
                <CardTitle>Purchase Connector</CardTitle>
                <CardDescription>Select your plan to continue</CardDescription>
              </CardHeader>
              <CardContent className='space-y-4'>
                {/* Connector Price */}
                <div className='p-4 rounded-lg border-2 border-brand-teal bg-brand-teal/5'>
                  <div className='flex items-baseline justify-between mb-1'>
                    <span className='text-sm text-muted-foreground'>
                      Connector Fee
                    </span>
                    <div className='flex items-baseline gap-1'>
                      <span className='text-2xl text-brand-blue dark:text-white'>
                        ${monthlyPrice}
                      </span>
                      <span className='text-sm text-muted-foreground'>
                        /month
                      </span>
                    </div>
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    Added to your monthly subscription
                  </p>
                </div>

                {/* Plan Selection Required */}
                <div className='space-y-3'>
                  <div className='flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800'>
                    <AlertCircle className='w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5' />
                    <p className='text-xs text-orange-900 dark:text-orange-200'>
                      You must have an active subscription plan to purchase
                      connectors
                    </p>
                  </div>

                  <div>
                    <label className='text-sm mb-2 block'>
                      Select Your Plan
                    </label>
                    <div className='space-y-2'>
                      {availablePlans.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => setSelectedPlan(plan.id)}
                          className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                            selectedPlan === plan.id
                              ? "border-brand-blue bg-brand-blue/10"
                              : "border-border hover:border-brand-blue/50"
                          }`}
                        >
                          <div className='flex items-center justify-between'>
                            <div className='flex items-center gap-2'>
                              <div
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                  selectedPlan === plan.id
                                    ? "border-brand-blue bg-brand-blue"
                                    : "border-muted-foreground"
                                }`}
                              >
                                {selectedPlan === plan.id && (
                                  <Check className='w-2.5 h-2.5 text-white' />
                                )}
                              </div>
                              <span className='text-sm'>{plan.name}</span>
                            </div>
                            <span className='text-sm text-muted-foreground'>
                              {plan.price
                                ? `$${plan.price}/${plan.period}`
                                : "Custom"}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  {selectedPlan &&
                    (() => {
                      const plan = availablePlans.find(
                        (p) => p.id === selectedPlan
                      );
                      const isCustomPlan = plan?.price === null;

                      return (
                        <div className='p-4 rounded-lg border-2 border-brand-blue bg-gradient-to-br from-white to-brand-blue/5 dark:from-card dark:to-brand-blue/5'>
                          {isCustomPlan ? (
                            <div className='text-center py-2'>
                              <p className='text-sm text-muted-foreground mb-2'>
                                Enterprise pricing is custom
                              </p>
                              <Button
                                variant='outline'
                                size='sm'
                                onClick={() => navigate("/pricing")}
                              >
                                Contact Sales
                              </Button>
                            </div>
                          ) : (
                            <>
                              <div className='flex items-center justify-between mb-2'>
                                <span className='text-sm text-muted-foreground'>
                                  Plan
                                </span>
                                <span className='text-sm'>${plan?.price}</span>
                              </div>
                              <div className='flex items-center justify-between mb-2'>
                                <span className='text-sm text-muted-foreground'>
                                  Connector
                                </span>
                                <span className='text-sm'>${monthlyPrice}</span>
                              </div>
                              <div className='flex items-center justify-between pt-2 border-t'>
                                <span className='text-brand-blue dark:text-white'>
                                  Total Monthly
                                </span>
                                <span className='text-xl text-brand-blue dark:text-white'>
                                  ${(plan?.price || 0) + monthlyPrice}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })()}

                  {/* Purchase Button */}
                  <Button
                    onClick={handlePurchase}
                    disabled={!selectedPlan}
                    className='w-full bg-brand-blue hover:bg-brand-blue/90 text-white'
                  >
                    {selectedPlan
                      ? "Continue to Payment"
                      : "Select a Plan First"}
                  </Button>

                  <Button
                    variant='outline'
                    className='w-full'
                    onClick={() => navigate("/billing")}
                  >
                    View All Plans
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Support */}
            <Card className='bg-white dark:bg-card'>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Users className='w-5 h-5 text-brand-teal' />
                  Need Help?
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <p className='text-sm text-muted-foreground'>
                  Our team is here to help you get connected
                </p>
                <Button variant='outline' className='w-full'>
                  Contact Support
                </Button>
                <Button variant='outline' className='w-full'>
                  Schedule Demo
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
