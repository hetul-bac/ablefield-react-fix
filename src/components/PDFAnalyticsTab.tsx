import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { useState } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { Button } from "./ui/button";

// Generate mock historical data for the last 30 days
const generateHistoricalData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate realistic trending data (improving over time)
    const baseScore = 55 + (29 - i) * 1.2; // Gradually improving
    const randomVariation = Math.random() * 10 - 5;
    const score = Math.min(95, Math.max(40, Math.round(baseScore + randomVariation)));
    
    const criticalIssues = Math.max(0, Math.round((100 - score) / 15));
    const warnings = Math.max(0, Math.round((100 - score) / 10));
    const passed = Math.round(score / 8);
    
    data.push({
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      fullDate: date,
      score: score,
      criticalIssues: criticalIssues,
      warnings: warnings,
      passed: passed,
      scans: Math.round(Math.random() * 5) + 1,
    });
  }
  
  return data;
};

export function PDFAnalyticsTab() {
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d");
  const [historicalData] = useState(generateHistoricalData());
  
  // Calculate summary metrics
  const avgScore = Math.round(
    historicalData.reduce((sum, item) => sum + item.score, 0) / historicalData.length
  );
  const totalScans = historicalData.reduce((sum, item) => sum + item.scans, 0);
  const totalCritical = historicalData.reduce((sum, item) => sum + item.criticalIssues, 0);
  const totalWarnings = historicalData.reduce((sum, item) => sum + item.warnings, 0);
  
  // Calculate trend (comparing first half vs second half)
  const midpoint = Math.floor(historicalData.length / 2);
  const firstHalfAvg = historicalData
    .slice(0, midpoint)
    .reduce((sum, item) => sum + item.score, 0) / midpoint;
  const secondHalfAvg = historicalData
    .slice(midpoint)
    .reduce((sum, item) => sum + item.score, 0) / (historicalData.length - midpoint);
  const trend = secondHalfAvg - firstHalfAvg;
  const trendPercentage = Math.abs(Math.round((trend / firstHalfAvg) * 100));
  
  // Filter data based on date range
  const filteredData = historicalData.slice(-parseInt(dateRange));

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl text-brand-blue dark:text-white mb-1">
            Accessibility Analytics
          </h3>
          <p className="text-sm text-muted-foreground">
            Track your PDF accessibility improvements over time
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={dateRange === "7d" ? "default" : "outline"}
            size="sm"
            onClick={() => setDateRange("7d")}
            className={dateRange === "7d" ? "bg-brand-teal hover:bg-brand-teal/90" : ""}
          >
            7 Days
          </Button>
          <Button
            variant={dateRange === "30d" ? "default" : "outline"}
            size="sm"
            onClick={() => setDateRange("30d")}
            className={dateRange === "30d" ? "bg-brand-teal hover:bg-brand-teal/90" : ""}
          >
            30 Days
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Average Score */}
        <Card className="p-4 border border-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Average Score</p>
              <p className="text-2xl text-brand-blue dark:text-white">{avgScore}</p>
            </div>
            <div className={`flex items-center gap-1 text-sm ${trend > 0 ? "text-green-600" : "text-red-600"}`}>
              {trend > 0 ? (
                <>
                  <TrendingUp className="w-4 h-4" />
                  <span>+{trendPercentage}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-4 h-4" />
                  <span>-{trendPercentage}%</span>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Total Scans */}
        <Card className="p-4 border border-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Scans</p>
              <p className="text-2xl text-brand-blue dark:text-white">{totalScans}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-brand-teal/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-brand-teal" />
            </div>
          </div>
        </Card>

        {/* Total Critical */}
        <Card className="p-4 border border-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Critical Issues</p>
              <p className="text-2xl text-brand-blue dark:text-white">{totalCritical}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </Card>

        {/* Total Warnings */}
        <Card className="p-4 border border-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Warnings</p>
              <p className="text-2xl text-brand-blue dark:text-white">{totalWarnings}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Score Trend Line Chart */}
      <Card className="p-6 border border-border">
        <div className="mb-4">
          <h4 className="text-brand-blue dark:text-white mb-1">
            Accessibility Score Trend
          </h4>
          <p className="text-sm text-muted-foreground">
            Track how your average accessibility scores improve over time
          </p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#14b8a6"
              strokeWidth={2}
              dot={{ fill: "#14b8a6", r: 4 }}
              activeDot={{ r: 6 }}
              name="Accessibility Score"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Issues Breakdown Area Chart */}
      <Card className="p-6 border border-border">
        <div className="mb-4">
          <h4 className="text-brand-blue dark:text-white mb-1">
            Issues Breakdown Over Time
          </h4>
          <p className="text-sm text-muted-foreground">
            Monitor the distribution of critical issues, warnings, and passed checks
          </p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="passed"
              stackId="1"
              stroke="#16a34a"
              fill="#16a34a"
              fillOpacity={0.6}
              name="Passed"
            />
            <Area
              type="monotone"
              dataKey="warnings"
              stackId="1"
              stroke="#ca8a04"
              fill="#ca8a04"
              fillOpacity={0.6}
              name="Warnings"
            />
            <Area
              type="monotone"
              dataKey="criticalIssues"
              stackId="1"
              stroke="#dc2626"
              fill="#dc2626"
              fillOpacity={0.6}
              name="Critical Issues"
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Scan Volume Bar Chart */}
      <Card className="p-6 border border-border">
        <div className="mb-4">
          <h4 className="text-brand-blue dark:text-white mb-1">
            Scan Volume
          </h4>
          <p className="text-sm text-muted-foreground">
            Daily scan activity and usage patterns
          </p>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <YAxis 
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
              }}
            />
            <Legend />
            <Bar 
              dataKey="scans" 
              fill="#14b8a6" 
              radius={[4, 4, 0, 0]}
              name="Number of Scans"
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Key Insights */}
      <Card className="p-6 border border-border">
        <h4 className="text-brand-blue dark:text-white mb-4">
          Key Insights
        </h4>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              trend > 0 ? "bg-green-100 dark:bg-green-900/20" : "bg-red-100 dark:bg-red-900/20"
            }`}>
              {trend > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
            </div>
            <div>
              <p className="text-sm text-brand-blue dark:text-white">
                {trend > 0 ? "Improving Trend" : "Declining Trend"}
              </p>
              <p className="text-xs text-muted-foreground">
                Your average accessibility score has {trend > 0 ? "increased" : "decreased"} by {trendPercentage}% 
                compared to the previous period
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-brand-teal/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-brand-teal" />
            </div>
            <div>
              <p className="text-sm text-brand-blue dark:text-white">
                Scan Activity
              </p>
              <p className="text-xs text-muted-foreground">
                You've completed {totalScans} PDF accessibility scans in the last {dateRange === "7d" ? "7" : "30"} days
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-brand-blue dark:text-white">
                Most Common Success
              </p>
              <p className="text-xs text-muted-foreground">
                Document structure validation passes most frequently across your scans
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}