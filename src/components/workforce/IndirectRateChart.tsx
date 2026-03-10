import React from 'react';
import { DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from 'recharts';

interface IndirectRate {
  category: string;
  actualRate: number;
  approvedRate: number;
  variance: number;
  status: 'compliant' | 'warning' | 'over';
}

const indirectRatesData: IndirectRate[] = [
  {
    category: 'Fringe Benefits',
    actualRate: 28.5,
    approvedRate: 30.0,
    variance: -1.5,
    status: 'compliant',
  },
  {
    category: 'Overhead',
    actualRate: 45.2,
    approvedRate: 48.0,
    variance: -2.8,
    status: 'compliant',
  },
  {
    category: 'G&A',
    actualRate: 12.8,
    approvedRate: 12.0,
    variance: 0.8,
    status: 'warning',
  },
  {
    category: 'Material Handling',
    actualRate: 5.5,
    approvedRate: 5.0,
    variance: 0.5,
    status: 'warning',
  },
];

const monthlyTrendData = [
  { month: 'Jan', fringe: 27.8, overhead: 44.2, ga: 11.9 },
  { month: 'Feb', fringe: 28.1, overhead: 44.8, ga: 12.1 },
  { month: 'Mar', fringe: 28.3, overhead: 45.0, ga: 12.3 },
  { month: 'Apr', fringe: 28.4, overhead: 45.1, ga: 12.5 },
  { month: 'May', fringe: 28.5, overhead: 45.2, ga: 12.7 },
  { month: 'Jun', fringe: 28.5, overhead: 45.2, ga: 12.8 },
];

export function IndirectRateChart() {
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm text-gray-900 mb-1">{payload[0].payload.month}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-xs" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(1)}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-5 w-5 text-brand-blue" />
            <h3 className="text-gray-900">Indirect Rate Analysis</h3>
          </div>
          <p className="text-sm text-gray-600">
            Comparison of actual vs. approved indirect rates for government contracts
          </p>
        </div>

        {/* Rate Comparison Table */}
        <div>
          <h4 className="text-sm text-gray-700 mb-3">Current Rates vs. Approved Rates</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-2 px-3 text-xs text-gray-600">Category</th>
                  <th className="text-right py-2 px-3 text-xs text-gray-600">Actual Rate</th>
                  <th className="text-right py-2 px-3 text-xs text-gray-600">Approved Rate</th>
                  <th className="text-right py-2 px-3 text-xs text-gray-600">Variance</th>
                  <th className="text-center py-2 px-3 text-xs text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {indirectRatesData.map((rate, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="py-3 px-3 text-gray-900">{rate.category}</td>
                    <td className="py-3 px-3 text-right font-mono text-gray-900">
                      {rate.actualRate.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-gray-600">
                      {rate.approvedRate.toFixed(1)}%
                    </td>
                    <td className={`py-3 px-3 text-right font-mono ${
                      rate.variance > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {rate.variance > 0 ? '+' : ''}{rate.variance.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-center">
                      {rate.status === 'compliant' && (
                        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300 text-xs">
                          Within Range
                        </Badge>
                      )}
                      {rate.status === 'warning' && (
                        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300 text-xs">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Exceeds Approved
                        </Badge>
                      )}
                      {rate.status === 'over' && (
                        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300 text-xs">
                          Over Limit
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly Trend Chart */}
        <div>
          <h4 className="text-sm text-gray-700 mb-4">6-Month Trend</h4>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                stroke="#9ca3af"
              />
              <YAxis
                label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft', fontSize: 12, fill: '#6b7280' }}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                stroke="#9ca3af"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '12px' }}
                iconType="circle"
              />
              <Bar dataKey="fringe" name="Fringe Benefits" fill="#0891B2" radius={[4, 4, 0, 0]} />
              <Bar dataKey="overhead" name="Overhead" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
              <Line
                type="monotone"
                dataKey="ga"
                name="G&A"
                stroke="#f97316"
                strokeWidth={3}
                dot={{ fill: '#f97316', r: 4 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Key Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-900">Fringe Benefits</span>
            </div>
            <p className="text-xs text-green-700">
              1.5% below approved rate. Strong cost control.
            </p>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-900">Overhead</span>
            </div>
            <p className="text-xs text-green-700">
              2.8% below approved rate. Excellent efficiency.
            </p>
          </div>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-900">G&A</span>
            </div>
            <p className="text-xs text-yellow-700">
              0.8% above approved. Monitor closely.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
          <Button variant="default" size="sm">
            Request Rate Adjustment
          </Button>
          <Button variant="outline" size="sm">
            Export Analysis
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto">
            View DCMO Rates
          </Button>
        </div>
      </div>
    </Card>
  );
}
