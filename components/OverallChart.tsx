'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface RunRecord {
  id: string;
  date: string;
  person: string;
  miles: number;
}

interface OverallChartProps {
  records: RunRecord[];
}

export default function OverallChart({ records }: OverallChartProps) {
  // Group data by date for overall view
  const dateMap = new Map<string, number>();
  
  records.forEach(record => {
    const dateStr = new Date(record.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    dateMap.set(dateStr, (dateMap.get(dateStr) || 0) + record.miles);
  });

  const chartData = Array.from(dateMap.entries())
    .map(([date, miles]) => ({
      date,
      miles: Math.round(miles * 100) / 100,
    }))
    .sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });

  if (chartData.length === 0) {
    return (
      <Card className="relative overflow-hidden group animate-slide-up">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Overall Running Activity</CardTitle>
              <CardDescription>Total miles run per day</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden group animate-slide-up shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Overall Running Activity
            </CardTitle>
            <CardDescription>Total miles run per day (all participants)</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <defs>
              <linearGradient id="colorMiles" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12, fill: '#64748b' }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#cbd5e1"
            />
            <YAxis 
              label={{ value: 'Miles', angle: -90, position: 'insideLeft', fill: '#64748b' }}
              tick={{ fill: '#64748b' }}
              stroke="#cbd5e1"
            />
            <Tooltip 
              formatter={(value: number) => [`${value.toFixed(2)} miles`, 'Total Miles']}
              contentStyle={{ 
                background: 'rgba(255, 255, 255, 0.95)', 
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Line 
              type="monotone" 
              dataKey="miles" 
              stroke="#3b82f6" 
              strokeWidth={3}
              name="Total Miles"
              dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }}
              fill="url(#colorMiles)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
