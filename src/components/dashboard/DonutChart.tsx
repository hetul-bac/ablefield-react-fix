import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

interface DonutChartProps {
  data: {
    passed: {
      value: number;
      percentage: number;
      label: string;
      color: string;
    };
    failed: {
      value: number;
      percentage: number;
      label: string;
      color: string;
    };
  };
}

export function DonutChart({ data }: DonutChartProps) {
  const chartData = [
    { name: data.passed.label, value: data.passed.value, color: data.passed.color },
    { name: data.failed.label, value: data.failed.value, color: data.failed.color },
  ];

  return (
    <div className="h-48 relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      
      {/* Center Text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl text-brand-blue dark:text-white">
            {data.passed.percentage}%
          </div>
          <div className="text-xs text-muted-foreground">Passed</div>
        </div>
      </div>
    </div>
  );
}
