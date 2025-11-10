'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

interface RunRecord {
  id: string;
  date: string;
  person: string;
  miles: number;
}

interface PerPersonChartProps {
  records: RunRecord[];
}

const COLORS = [
  '#8884d8',
  '#82ca9d',
  '#ffc658',
  '#ff8042',
  '#a4de6c',
  '#d0ed57',
  '#83a6ed',
  '#8dd1e1',
];

export default function PerPersonChart({ records }: PerPersonChartProps) {
  const [selectedPerson, setSelectedPerson] = useState<string>('all');
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');

  // Get unique persons
  const persons = Array.from(new Set(records.map(r => r.person))).sort();

  // Prepare data for total miles per person
  const personTotals = new Map<string, number>();
  records.forEach(record => {
    personTotals.set(record.person, (personTotals.get(record.person) || 0) + record.miles);
  });

  const totalsByPerson = Array.from(personTotals.entries())
    .map(([person, miles]) => ({
      person,
      miles: Math.round(miles * 100) / 100,
    }))
    .sort((a, b) => b.miles - a.miles);

  // Prepare data for individual person timeline
  const getPersonData = (person: string) => {
    return records
      .filter(r => r.person === person)
      .map(r => ({
        date: new Date(r.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        miles: r.miles,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  if (records.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Per-Person Activity</CardTitle>
          <CardDescription>Miles run by each person</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden group animate-slide-up shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      <CardHeader>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
              <span className="text-xl">👤</span>
            </div>
            <div className="min-w-0">
              <CardTitle className="text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Per-Person Activity
              </CardTitle>
              <CardDescription className="truncate">
                {selectedPerson === 'all' 
                  ? 'Total miles by person' 
                  : `Running activity for ${selectedPerson}`}
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Select value={selectedPerson} onValueChange={setSelectedPerson}>
              <SelectTrigger className="w-[180px] bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                <SelectValue placeholder="Select person" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                <SelectItem value="all" className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950/30 dark:hover:to-purple-950/30">
                  All (Totals)
                </SelectItem>
                {persons.map(person => (
                  <SelectItem 
                    key={person} 
                    value={person}
                    className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950/30 dark:hover:to-purple-950/30"
                  >
                    {person}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPerson !== 'all' && (
              <Select value={chartType} onValueChange={(v) => setChartType(v as 'bar' | 'line')}>
                <SelectTrigger className="w-[120px] bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                  <SelectItem value="bar" className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950/30 dark:hover:to-purple-950/30">📊 Bar</SelectItem>
                  <SelectItem value="line" className="hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950/30 dark:hover:to-purple-950/30">📈 Line</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative">
        <ResponsiveContainer width="100%" height={300}>
          {selectedPerson === 'all' ? (
            <BarChart data={totalsByPerson}>
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#a855f7" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
              <XAxis 
                dataKey="person" 
                tick={{ fontSize: 12, fill: '#64748b' }}
                angle={-45}
                textAnchor="end"
                height={80}
                stroke="#cbd5e1"
              />
              <YAxis 
                label={{ value: 'Total Miles', angle: -90, position: 'insideLeft', fill: '#64748b' }}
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
              <Legend iconType="circle" />
              <Bar 
                dataKey="miles" 
                fill="url(#colorBar)"
                name="Total Miles"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          ) : chartType === 'bar' ? (
            <BarChart data={getPersonData(selectedPerson)}>
              <defs>
                <linearGradient id="colorBarPerson" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.8}/>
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
                formatter={(value: number) => [`${value.toFixed(2)} miles`, 'Miles']}
                contentStyle={{ 
                  background: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Legend iconType="circle" />
              <Bar 
                dataKey="miles" 
                fill="url(#colorBarPerson)"
                name="Miles Run"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          ) : (
            <LineChart data={getPersonData(selectedPerson)}>
              <defs>
                <linearGradient id="colorLinePerson" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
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
                formatter={(value: number) => [`${value.toFixed(2)} miles`, 'Miles']}
                contentStyle={{ 
                  background: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Legend iconType="circle" />
              <Line 
                type="monotone" 
                dataKey="miles" 
                stroke="#10b981" 
                strokeWidth={3}
                name="Miles Run"
                dot={{ r: 5, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 7, fill: '#059669', strokeWidth: 2, stroke: '#fff' }}
                fill="url(#colorLinePerson)"
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
