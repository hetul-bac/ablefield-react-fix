import { Database, ShieldCheck, Lightbulb } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      number: "1",
      title: "CONNECT",
      subtitle: "Plug In Your Systems",
      description: "Link AWS, Okta, SAP, Salesforce, and 50+ sources to start collecting evidence automatically.",
      icon: Database,
      color: "from-blue-500 to-cyan-500",
      timeEstimate: "5 min setup",
    },
    {
      number: "2",
      title: "VALIDATE",
      subtitle: "AI Checks Everything",
      description: "Explainable AI validates every control against HIPAA, SOX, and DCAA standards in real-time.",
      icon: ShieldCheck,
      color: "from-purple-500 to-pink-500",
      timeEstimate: "Real-time validation",
    },
    {
      number: "3",
      title: "STAY READY",
      subtitle: "Always Audit-Prepared",
      description: "Receive drift alerts, download audit packs instantly, and resolve issues before your next audit.",
      icon: Lightbulb,
      color: "from-orange-500 to-red-500",
      timeEstimate: "Instant reports",
    },
  ];

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-brand-blue dark:text-white mb-3">
            From Setup to Audit-Ready in 3 Steps
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Connect your systems, let AI validate compliance controls, and stay audit-ready—automatically and continuously
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector Line (hidden on mobile) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-gray-300 to-transparent dark:from-gray-700" />
              )}

              {/* Step Card */}
              <div className="relative bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-shadow">
                {/* Icon Circle */}
                <div className="relative mb-4">
                  <div
                    className={`w-16 h-16 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center mx-auto`}
                  >
                    <step.icon className="h-8 w-8 text-white" />
                  </div>
                  {/* Step Number Badge */}
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-brand-blue dark:bg-white text-white dark:text-brand-blue flex items-center justify-center text-sm font-bold">
                    {step.number}
                  </div>
                </div>

                {/* Content */}
                <div className="text-center">
                  <h3 className="text-xl font-bold text-brand-blue dark:text-white mb-1">
                    {step.title}
                  </h3>
                  <div className="text-sm font-medium text-brand-teal mb-3">
                    {step.subtitle}
                  </div>
                  <p className="text-muted-foreground mb-3">
                    {step.description}
                  </p>
                  <div className="inline-block px-3 py-1 bg-brand-teal/10 rounded-full">
                    <span className="text-xs text-brand-teal">
                      ⏱️ {step.timeEstimate}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-gradient-to-r from-brand-blue/5 to-brand-teal/5 dark:from-brand-blue/10 dark:to-brand-teal/10 rounded-lg p-6 text-center border border-brand-teal/20">
          <p className="text-lg text-brand-blue dark:text-white">
            <span className="font-bold">Complete automation:</span>{" "}
            From evidence collection to audit-ready reports in minutes, not weeks
          </p>
        </div>
      </div>
    </div>
  );
}