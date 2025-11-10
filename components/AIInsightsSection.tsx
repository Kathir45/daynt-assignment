'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Sparkles, TrendingUp, TrendingDown, Minus, Brain, 
  Calendar, Award, AlertTriangle, Target, Lightbulb,
  BarChart3, Activity
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface AIInsights {
  summary: {
    totalRuns: number;
    totalMiles: number;
    averageMiles: number;
    maxMiles: number;
    minMiles: number;
    currentStreak: number;
  };
  trend: {
    direction: 'upward' | 'downward' | 'stable';
    slope: number;
    message: string;
  };
  patterns: {
    bestDay: { day: string; averageMiles: number; runCount: number };
    worstDay: { day: string; averageMiles: number; runCount: number };
    allDays: { day: string; averageMiles: number; runCount: number }[];
    weekendVsWeekday: {
      weekendPercentage: number;
      pattern: 'weekend_warrior' | 'weekday_focused' | 'balanced';
    };
  };
  anomalies: {
    detected: number;
    recent: { date: string; miles: number; zScore: number; type: string }[];
    message: string;
  };
  predictions?: {
    predictions: { dayOffset: number; predictedMiles: number; confidence: string }[];
    trend: string;
    weeklyEstimate: number;
  };
  recommendations: string[];
  insights: string[];
}

export default function AIInsightsSection() {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/ai-insights', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.insights) {
          setInsights(data.insights);
        } else {
          setError(data.message || 'Not enough data for insights');
        }
      } else {
        setError('Failed to load AI insights');
      }
    } catch (error) {
      console.error('Failed to fetch AI insights:', error);
      setError('Failed to load AI insights');
    } finally {
      setIsLoading(false);
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'upward': return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'downward': return <TrendingDown className="w-5 h-5 text-red-500" />;
      default: return <Minus className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getTrendColor = (direction: string) => {
    switch (direction) {
      case 'upward': return 'from-green-500 to-emerald-600';
      case 'downward': return 'from-red-500 to-orange-600';
      default: return 'from-yellow-500 to-amber-600';
    }
  };

  const getPatternEmoji = (pattern: string) => {
    switch (pattern) {
      case 'weekend_warrior': return '🏖️';
      case 'weekday_focused': return '💼';
      default: return '⚖️';
    }
  };

  if (isLoading) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-12">
            <div className="relative">
              <Sparkles className="w-12 h-12 text-purple-600 animate-pulse" />
              <p className="text-sm text-muted-foreground mt-4">Analyzing your data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !insights) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-600" />
            AI-Powered Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-muted-foreground">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Main Insights Card */}
      <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              AI-Powered Insights
            </CardTitle>
          </div>
          <Sparkles className="w-6 h-6 text-purple-600 animate-pulse" />
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-xl">
              <Activity className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold">{insights.summary.totalRuns}</p>
              <p className="text-xs text-muted-foreground">Total Runs</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-xl">
              <Target className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <p className="text-2xl font-bold">{insights.summary.totalMiles.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Total Miles</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-xl">
              <BarChart3 className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <p className="text-2xl font-bold">{insights.summary.averageMiles.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Avg Per Run</p>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 rounded-xl">
              <Award className="w-6 h-6 mx-auto mb-2 text-orange-600" />
              <p className="text-2xl font-bold">{insights.summary.currentStreak}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </div>

          {/* Key Insights */}
          {insights.insights.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                Key Insights
              </h3>
              <div className="space-y-2">
                {insights.insights.map((insight, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 rounded-lg border-l-4 border-yellow-500">
                    <span className="text-lg">{insight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trend & Predictions */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Performance Trend */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              {getTrendIcon(insights.trend.direction)}
              Performance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-xl bg-gradient-to-br ${getTrendColor(insights.trend.direction)}/10 border-l-4`}
                 style={{ borderLeftColor: insights.trend.direction === 'upward' ? '#10b981' : insights.trend.direction === 'downward' ? '#ef4444' : '#eab308' }}>
              <p className="text-sm font-medium mb-2 capitalize">{insights.trend.direction} Trend</p>
              <p className="text-xs text-muted-foreground">{insights.trend.message}</p>
            </div>
            {insights.predictions && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold mb-3">📈 Next Week Prediction</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-900 rounded">
                    <span className="text-sm">Estimated Weekly Miles</span>
                    <span className="font-bold text-lg">{insights.predictions.weeklyEstimate.toFixed(1)}</span>
                  </div>
                  <ResponsiveContainer width="100%" height={150}>
                    <LineChart data={insights.predictions.predictions.map((p, idx) => ({
                      day: `Day ${p.dayOffset}`,
                      miles: p.predictedMiles
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="miles" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Day Patterns */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Day Patterns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg">
                <span className="text-sm">Best Day</span>
                <div className="text-right">
                  <p className="font-bold">{insights.patterns.bestDay.day}</p>
                  <p className="text-xs text-muted-foreground">{insights.patterns.bestDay.averageMiles.toFixed(1)} mi avg</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg">
                <span className="text-sm">Pattern</span>
                <div className="text-right flex items-center gap-2">
                  <span className="text-2xl">{getPatternEmoji(insights.patterns.weekendVsWeekday.pattern)}</span>
                  <p className="font-bold capitalize">{insights.patterns.weekendVsWeekday.pattern.replace('_', ' ')}</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={insights.patterns.allDays}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="averageMiles" fill="url(#dayGradient)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="dayGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.6} />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {insights.recommendations.length > 0 && (
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-600" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {insights.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20 rounded-xl border border-green-200 dark:border-green-900">
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">{idx + 1}</span>
                  </div>
                  <p className="text-sm flex-1">{rec}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Anomalies */}
      {insights.anomalies.detected > 0 && (
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Activity Anomalies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{insights.anomalies.message}</p>
            <div className="grid gap-2">
              {insights.anomalies.recent.map((anomaly, idx) => (
                <div key={idx} className={`flex items-center justify-between p-3 rounded-lg ${
                  anomaly.type === 'unusually_high' 
                    ? 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900'
                    : 'bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900'
                }`}>
                  <div>
                    <p className="text-sm font-medium">{new Date(anomaly.date).toLocaleDateString()}</p>
                    <p className="text-xs text-muted-foreground capitalize">{anomaly.type.replace('_', ' ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{anomaly.miles.toFixed(1)} mi</p>
                    <p className="text-xs text-muted-foreground">Z-score: {anomaly.zScore}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
