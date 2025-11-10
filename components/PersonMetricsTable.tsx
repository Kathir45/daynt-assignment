'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trophy, Award, Medal } from 'lucide-react';

interface PersonMetrics {
  person: string;
  average: number;
  min: number;
  max: number;
  total: number;
  count: number;
}

interface PersonMetricsTableProps {
  metrics: PersonMetrics[];
}

export default function PersonMetricsTable({ metrics }: PersonMetricsTableProps) {
  if (metrics.length === 0) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle>Per-Person Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">No data available</p>
        </CardContent>
      </Card>
    );
  }

  // Sort by total miles for ranking
  const sortedMetrics = [...metrics].sort((a, b) => b.total - a.total);

  const getRankBadge = (index: number) => {
    if (index === 0) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg">
            <Trophy className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400">1st</span>
        </div>
      );
    } else if (index === 1) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-slate-300 to-slate-500 flex items-center justify-center shadow-lg">
            <Award className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">2nd</span>
        </div>
      );
    } else if (index === 2) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg">
            <Medal className="w-4 h-4 text-white" />
          </div>
          <span className="text-xs font-bold text-orange-600 dark:text-orange-400">3rd</span>
        </div>
      );
    }
    return (
      <span className="text-sm font-semibold text-muted-foreground w-8 text-center">
        #{index + 1}
      </span>
    );
  };

  return (
    <Card className="relative overflow-hidden group animate-slide-up shadow-lg hover:shadow-xl transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Per-Person Statistics
          </CardTitle>
        </div>
        <div className="h-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full mt-2 animate-scale-in"></div>
      </CardHeader>
      <CardContent className="relative">
        <div className="overflow-x-auto custom-scrollbar">
          <Table>
            <TableHeader>
              <TableRow className="border-b-2 border-slate-200 dark:border-slate-800">
                <TableHead className="font-bold text-slate-900 dark:text-slate-100">Rank</TableHead>
                <TableHead className="font-bold text-slate-900 dark:text-slate-100">Person</TableHead>
                <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100">Total Miles</TableHead>
                <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100">Runs</TableHead>
                <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100">Avg/Run</TableHead>
                <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100">Min</TableHead>
                <TableHead className="text-right font-bold text-slate-900 dark:text-slate-100">Max</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedMetrics.map((metric, index) => (
                <TableRow 
                  key={metric.person}
                  className="group/row hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-950/20 dark:hover:to-pink-950/20 transition-all duration-200"
                >
                  <TableCell className="py-4">
                    {getRankBadge(index)}
                  </TableCell>
                  <TableCell className="font-semibold text-slate-900 dark:text-slate-100 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">👤</span>
                      {metric.person}
                    </div>
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <span className="font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {metric.total.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-semibold">
                      {metric.count}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-900 dark:text-slate-100 py-4">
                    {metric.average.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <span className="px-2 py-1 rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium">
                      {metric.min.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right py-4">
                    <span className="px-2 py-1 rounded bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-sm font-medium">
                      {metric.max.toFixed(2)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
