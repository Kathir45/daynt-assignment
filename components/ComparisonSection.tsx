'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowUpRight, ArrowDownRight, Minus, TrendingUp, TrendingDown,
  Users, Calendar, Target, BarChart3, Activity, Zap
} from 'lucide-react';

interface PeriodStats {
  totalMiles: number;
  totalRuns: number;
  avgMiles: number;
  maxMiles: number;
  minMiles: number;
  activeDays: number;
  runsPerWeek: number;
}

interface PeriodComparison {
  type: 'period';
  current: { label: string; stats: PeriodStats };
  previous: { label: string; stats: PeriodStats };
  growth: {
    totalMiles: number;
    totalRuns: number;
    avgMiles: number;
    activeDays: number;
    runsPerWeek: number;
  };
  insights: {
    trend: string;
    message: string;
  };
}

interface RunnerComparison {
  type: 'runners';
  runner1: {
    name: string;
    totalMiles: number;
    totalRuns: number;
    avgMiles: number;
    maxMiles: number;
  };
  runner2: {
    name: string;
    totalMiles: number;
    totalRuns: number;
    avgMiles: number;
    maxMiles: number;
  };
  comparison: {
    milesDifference: number;
    runsDifference: number;
    avgDifference: number;
    leader: string;
  };
}

interface BenchmarkComparison {
  type: 'benchmark';
  period: string;
  benchmark: {
    yourAverage: number;
    overallAverage: number;
    difference: number;
    percentageDiff: number;
    performance: 'above' | 'below' | 'equal';
  };
  message: string;
}

interface ComparisonSectionProps {
  availableRunners: string[];
}

export default function ComparisonSection({ availableRunners }: ComparisonSectionProps) {
  const [periodData, setPeriodData] = useState<PeriodComparison | null>(null);
  const [runnerData, setRunnerData] = useState<RunnerComparison | null>(null);
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkComparison | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'year' | '30days'>('week');
  const [selectedRunner1, setSelectedRunner1] = useState<string>('');
  const [selectedRunner2, setSelectedRunner2] = useState<string>('');

  useEffect(() => {
    fetchPeriodComparison();
    fetchBenchmark();
  }, [period]);

  useEffect(() => {
    if (availableRunners.length >= 2) {
      setSelectedRunner1(availableRunners[0]);
      setSelectedRunner2(availableRunners[1]);
    }
  }, [availableRunners]);

  useEffect(() => {
    if (selectedRunner1 && selectedRunner2 && selectedRunner1 !== selectedRunner2) {
      fetchRunnerComparison();
    }
  }, [selectedRunner1, selectedRunner2]);

  const fetchPeriodComparison = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/compare?type=period&period=${period}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPeriodData(data);
      }
    } catch (error) {
      console.error('Failed to fetch period comparison:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRunnerComparison = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/compare?type=runners&runner1=${encodeURIComponent(selectedRunner1)}&runner2=${encodeURIComponent(selectedRunner2)}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (response.ok) {
        const data = await response.json();
        setRunnerData(data);
      }
    } catch (error) {
      console.error('Failed to fetch runner comparison:', error);
    }
  };

  const fetchBenchmark = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/compare?type=benchmark&period=${period}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBenchmarkData(data);
      }
    } catch (error) {
      console.error('Failed to fetch benchmark:', error);
    }
  };

  const getGrowthIcon = (value: number) => {
    if (value > 5) return <ArrowUpRight className="w-4 h-4 text-green-600" />;
    if (value < -5) return <ArrowDownRight className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-yellow-600" />;
  };

  const getGrowthColor = (value: number) => {
    if (value > 5) return 'text-green-600 bg-green-50 dark:bg-green-950/20';
    if (value < -5) return 'text-red-600 bg-red-50 dark:bg-red-950/20';
    return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20';
  };

  if (isLoading) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle>Data Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">Loading comparisons...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
            Data Comparison & Analytics
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-4">
        <Tabs defaultValue="period" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="period">
              <Calendar className="w-4 h-4 mr-2" />
              Time Periods
            </TabsTrigger>
            <TabsTrigger value="runners">
              <Users className="w-4 h-4 mr-2" />
              Runners
            </TabsTrigger>
            <TabsTrigger value="benchmark">
              <Target className="w-4 h-4 mr-2" />
              Benchmark
            </TabsTrigger>
          </TabsList>

          {/* Period Comparison Tab */}
          <TabsContent value="period" className="space-y-4">
            {/* Period Selector */}
            <div className="flex gap-2 justify-center flex-wrap">
              <Button
                variant={period === 'week' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('week')}
                className={period === 'week' ? 'bg-gradient-to-r from-cyan-600 to-blue-600' : ''}
              >
                Week
              </Button>
              <Button
                variant={period === 'month' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('month')}
                className={period === 'month' ? 'bg-gradient-to-r from-cyan-600 to-blue-600' : ''}
              >
                Month
              </Button>
              <Button
                variant={period === 'year' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('year')}
                className={period === 'year' ? 'bg-gradient-to-r from-cyan-600 to-blue-600' : ''}
              >
                Year
              </Button>
              <Button
                variant={period === '30days' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod('30days')}
                className={period === '30days' ? 'bg-gradient-to-r from-cyan-600 to-blue-600' : ''}
              >
                30 Days
              </Button>
            </div>

            {periodData && (
              <>
                {/* Insight Banner */}
                <div className={`p-4 rounded-lg border-2 ${
                  periodData.insights.trend.includes('improvement') ? 'bg-green-50 dark:bg-green-950/20 border-green-500' :
                  periodData.insights.trend.includes('decline') ? 'bg-red-50 dark:bg-red-950/20 border-red-500' :
                  'bg-blue-50 dark:bg-blue-950/20 border-blue-500'
                }`}>
                  <div className="flex items-center gap-3">
                    {periodData.insights.trend.includes('improvement') ? <TrendingUp className="w-6 h-6 text-green-600" /> :
                     periodData.insights.trend.includes('decline') ? <TrendingDown className="w-6 h-6 text-red-600" /> :
                     <Activity className="w-6 h-6 text-blue-600" />}
                    <p className="font-semibold">{periodData.insights.message}</p>
                  </div>
                </div>

                {/* Side-by-Side Comparison */}
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Current Period */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-2 border-blue-300 dark:border-blue-800">
                    <h3 className="font-bold text-lg mb-3 text-blue-700 dark:text-blue-400">{periodData.current.label}</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Miles</span>
                        <span className="font-bold">{periodData.current.stats.totalMiles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Runs</span>
                        <span className="font-bold">{periodData.current.stats.totalRuns}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Avg Miles/Run</span>
                        <span className="font-bold">{periodData.current.stats.avgMiles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Active Days</span>
                        <span className="font-bold">{periodData.current.stats.activeDays}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Runs/Week</span>
                        <span className="font-bold">{periodData.current.stats.runsPerWeek}</span>
                      </div>
                    </div>
                  </div>

                  {/* Previous Period */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-900/30 dark:to-gray-900/30 border-2 border-slate-300 dark:border-slate-700">
                    <h3 className="font-bold text-lg mb-3 text-slate-700 dark:text-slate-400">{periodData.previous.label}</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Miles</span>
                        <span className="font-bold">{periodData.previous.stats.totalMiles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Runs</span>
                        <span className="font-bold">{periodData.previous.stats.totalRuns}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Avg Miles/Run</span>
                        <span className="font-bold">{periodData.previous.stats.avgMiles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Active Days</span>
                        <span className="font-bold">{periodData.previous.stats.activeDays}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Runs/Week</span>
                        <span className="font-bold">{periodData.previous.stats.runsPerWeek}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Growth Metrics */}
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-600" />
                    Growth Metrics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {Object.entries(periodData.growth).map(([key, value]) => (
                      <div key={key} className={`p-3 rounded-lg ${getGrowthColor(value)}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                          {getGrowthIcon(value)}
                        </div>
                        <p className="text-lg font-bold">{value > 0 ? '+' : ''}{value.toFixed(1)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          {/* Runner Comparison Tab */}
          <TabsContent value="runners" className="space-y-4">
            {availableRunners.length >= 2 ? (
              <>
                {/* Runner Selectors */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Runner 1</label>
                    <select
                      value={selectedRunner1}
                      onChange={(e) => setSelectedRunner1(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                    >
                      {availableRunners.map(runner => (
                        <option key={runner} value={runner}>{runner}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Runner 2</label>
                    <select
                      value={selectedRunner2}
                      onChange={(e) => setSelectedRunner2(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                    >
                      {availableRunners.map(runner => (
                        <option key={runner} value={runner}>{runner}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {runnerData && selectedRunner1 !== selectedRunner2 && (
                  <>
                    {/* Winner Banner */}
                    <div className="p-4 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-2 border-yellow-500">
                      <div className="flex items-center justify-center gap-3">
                        <Users className="w-6 h-6 text-yellow-600" />
                        <p className="font-bold text-lg">
                          {runnerData.comparison.leader === 'Tie' 
                            ? "It's a tie!" 
                            : `${runnerData.comparison.leader} is leading!`}
                        </p>
                      </div>
                    </div>

                    {/* Head-to-Head Stats */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border-2 border-purple-300 dark:border-purple-800">
                        <h3 className="font-bold text-lg mb-3 text-purple-700 dark:text-purple-400">{runnerData.runner1.name}</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Total Miles</span>
                            <span className="font-bold">{runnerData.runner1.totalMiles}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Total Runs</span>
                            <span className="font-bold">{runnerData.runner1.totalRuns}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Avg Miles</span>
                            <span className="font-bold">{runnerData.runner1.avgMiles}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Best Run</span>
                            <span className="font-bold">{runnerData.runner1.maxMiles}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-950/30 dark:to-blue-950/30 border-2 border-cyan-300 dark:border-cyan-800">
                        <h3 className="font-bold text-lg mb-3 text-cyan-700 dark:text-cyan-400">{runnerData.runner2.name}</h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Total Miles</span>
                            <span className="font-bold">{runnerData.runner2.totalMiles}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Total Runs</span>
                            <span className="font-bold">{runnerData.runner2.totalRuns}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Avg Miles</span>
                            <span className="font-bold">{runnerData.runner2.avgMiles}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Best Run</span>
                            <span className="font-bold">{runnerData.runner2.maxMiles}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Difference Summary */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-3 bg-slate-100 dark:bg-slate-900 rounded-lg">
                        <p className="text-xs text-muted-foreground">Miles Gap</p>
                        <p className="font-bold text-lg">{Math.abs(runnerData.comparison.milesDifference).toFixed(1)}</p>
                      </div>
                      <div className="text-center p-3 bg-slate-100 dark:bg-slate-900 rounded-lg">
                        <p className="text-xs text-muted-foreground">Runs Gap</p>
                        <p className="font-bold text-lg">{Math.abs(runnerData.comparison.runsDifference)}</p>
                      </div>
                      <div className="text-center p-3 bg-slate-100 dark:bg-slate-900 rounded-lg">
                        <p className="text-xs text-muted-foreground">Avg Gap</p>
                        <p className="font-bold text-lg">{Math.abs(runnerData.comparison.avgDifference).toFixed(1)}</p>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <p className="text-muted-foreground">Need at least 2 runners to compare</p>
              </div>
            )}
          </TabsContent>

          {/* Benchmark Tab */}
          <TabsContent value="benchmark" className="space-y-4">
            {benchmarkData && (
              <>
                <div className={`p-6 rounded-xl text-center ${
                  benchmarkData.benchmark.performance === 'above' ? 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-2 border-green-500' :
                  benchmarkData.benchmark.performance === 'below' ? 'bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 border-2 border-orange-500' :
                  'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-2 border-blue-500'
                }`}>
                  <Target className={`w-12 h-12 mx-auto mb-4 ${
                    benchmarkData.benchmark.performance === 'above' ? 'text-green-600' :
                    benchmarkData.benchmark.performance === 'below' ? 'text-orange-600' :
                    'text-blue-600'
                  }`} />
                  <p className="text-lg font-bold mb-2">{benchmarkData.message}</p>
                  <p className="text-sm text-muted-foreground">For {benchmarkData.period}</p>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
                    <p className="text-sm text-muted-foreground mb-2">Your Average</p>
                    <p className="text-3xl font-bold text-blue-600">{benchmarkData.benchmark.yourAverage.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-1">miles/run</p>
                  </div>
                  <div className="text-center p-4 bg-slate-100 dark:bg-slate-900 rounded-xl">
                    <p className="text-sm text-muted-foreground mb-2">Overall Average</p>
                    <p className="text-3xl font-bold text-slate-600">{benchmarkData.benchmark.overallAverage.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-1">miles/run</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-xl">
                    <p className="text-sm text-muted-foreground mb-2">Difference</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {benchmarkData.benchmark.difference > 0 ? '+' : ''}{benchmarkData.benchmark.difference.toFixed(2)}
                    </p>
                    <Badge className="mt-2">{benchmarkData.benchmark.percentageDiff > 0 ? '+' : ''}{benchmarkData.benchmark.percentageDiff.toFixed(1)}%</Badge>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
