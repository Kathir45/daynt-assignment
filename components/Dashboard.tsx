'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import CSVUpload from '@/components/CSVUpload';
import GoalsSection from '@/components/GoalsSection';
import AIInsightsSection from '@/components/AIInsightsSection';
import LeaderboardSection from '@/components/LeaderboardSection';
import ExportReportsSection from '@/components/ExportReportsSection';
import ComparisonSection from '@/components/ComparisonSection';
import FileManagementSection from '@/components/FileManagementSection';
import ImportIntegrationsSection from '@/components/ImportIntegrationsSection';
import MetricsCards from '@/components/MetricsCards';
import OverallChart from '@/components/OverallChart';
import PerPersonChart from '@/components/PerPersonChart';
import PersonMetricsTable from '@/components/PersonMetricsTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface RunRecord {
  id: string;
  date: string;
  person: string;
  miles: number;
}

interface Metrics {
  average: number;
  min: number;
  max: number;
  total: number;
  count: number;
}

interface PersonMetrics extends Metrics {
  person: string;
}

interface MetricsData {
  overall: Metrics;
  perPerson: PersonMetrics[];
}

export default function Dashboard() {
  const [records, setRecords] = useState<RunRecord[]>([]);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      console.log('Fetching records with token:', token ? 'Token present' : 'No token');

      // Fetch records
      const recordsRes = await fetch('/api/records', { headers });
      console.log('Records response status:', recordsRes.status);
      
      if (!recordsRes.ok) {
        const errorData = await recordsRes.json();
        console.error('Records fetch error:', errorData);
        throw new Error(errorData.error || 'Failed to fetch records');
      }
      
      const recordsData = await recordsRes.json();
      console.log('Records data:', recordsData);
      console.log('Number of records:', recordsData.records?.length || 0);
      console.log('Records array:', recordsData.records);
      setRecords(recordsData.records || []);

      // Fetch metrics
      const metricsRes = await fetch('/api/metrics', { headers });
      console.log('Metrics response status:', metricsRes.status);
      
      if (!metricsRes.ok) {
        const errorData = await metricsRes.json();
        console.error('Metrics fetch error:', errorData);
        throw new Error(errorData.error || 'Failed to fetch metrics');
      }
      
      const metricsData = await metricsRes.json();
      console.log('Metrics data:', metricsData);
      setMetrics(metricsData);
    } catch (err) {
      console.error('Fetch data error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  const handleUploadSuccess = () => {
    // Add a small delay to ensure data is saved
    setTimeout(() => {
      fetchData();
    }, 500);
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <div className="container mx-auto py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">CSV Runner Dashboard</h1>
          <p className="text-muted-foreground">
            Upload and analyze running data from CSV files
          </p>
        </div>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/30 dark:to-indigo-950/30">
      <div className="container mx-auto py-8 px-4 space-y-8">
        {/* Header Section */}
        <div className="space-y-4 text-center md:text-left animate-slide-up">
          <div className="inline-block">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              CSV Runner Dashboard
            </h1>
            <div className="h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full mt-2 animate-scale-in"></div>
          </div>
          <p className="text-lg text-muted-foreground">
            📊 Upload and analyze running data with beautiful visualizations
          </p>
        </div>

        {/* Upload Section */}
        <div className="animate-slide-up delay-100">
          <CSVUpload onUploadSuccess={handleUploadSuccess} />
        </div>

        {/* Goals Section */}
        <div className="animate-slide-up delay-150">
          <GoalsSection />
        </div>

        {/* AI Insights Section */}
        <div className="animate-slide-up delay-200">
          <AIInsightsSection />
        </div>

        {/* Leaderboard Section */}
        <div className="animate-slide-up delay-250">
          <LeaderboardSection />
        </div>

        {/* Export & Reports Section */}
        <div className="animate-slide-up delay-300">
          <ExportReportsSection records={records} metrics={metrics} />
        </div>

        {/* Data Comparison Section */}
        <div className="animate-slide-up delay-350">
          <ComparisonSection availableRunners={metrics?.perPerson.map(p => p.person) || []} />
        </div>

        {/* File Management Section */}
        <div className="animate-slide-up delay-400">
          <FileManagementSection />
        </div>

        {/* Import Integrations Section */}
        <div className="animate-slide-up delay-450">
          <ImportIntegrationsSection onImportComplete={fetchData} />
        </div>

      {/* Error Display */}
      {error && (
        <div className="animate-slide-up">
          <Alert variant="destructive" className="border-l-4 border-l-red-600">
            <AlertCircle className="h-5 w-5" />
            <AlertDescription className="font-medium">{error}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-20 animate-fade-in">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-indigo-600 dark:border-indigo-400 border-b-transparent rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.75s' }}></div>
            </div>
          </div>
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-20 animate-scale-in">
          <div className="inline-flex flex-col items-center gap-4 p-10 rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 shadow-lg">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center">
              <span className="text-5xl">📊</span>
            </div>
            <div className="space-y-2">
              <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                No data yet
              </p>
              <p className="text-muted-foreground">
                Upload a CSV file above to get started with your analysis
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="animate-slide-up delay-200">
          <Tabs defaultValue="overview" className="space-y-6">
            <div className="flex justify-center">
              <TabsList className="inline-flex p-1 bg-white dark:bg-slate-900 shadow-lg border border-slate-200 dark:border-slate-800 rounded-xl">
                <TabsTrigger 
                  value="overview"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-300 rounded-lg px-6"
                >
                  <span className="mr-2">📈</span> Overview
                </TabsTrigger>
            <TabsTrigger 
              value="per-person"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-300 rounded-lg px-6"
            >
              <span className="mr-2">👤</span> Per Person
            </TabsTrigger>
            <TabsTrigger 
              value="statistics"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all duration-300 rounded-lg px-6"
            >
              <span className="mr-2">📊</span> Statistics
            </TabsTrigger>
          </TabsList>
        </div>

          <TabsContent value="overview" className="space-y-4">
            {metrics && <MetricsCards metrics={metrics.overall} />}
            <OverallChart records={records} />
          </TabsContent>

          <TabsContent value="per-person" className="space-y-4">
            <PerPersonChart records={records} />
            {metrics && <PersonMetricsTable metrics={metrics.perPerson} />}
          </TabsContent>

          <TabsContent value="statistics" className="space-y-4">
            {metrics && (
              <>
                <MetricsCards metrics={metrics.overall} title="Overall Metrics" />
                <PersonMetricsTable metrics={metrics.perPerson} />
              </>
            )}
          </TabsContent>
        </Tabs>
        </div>
      )}
      </div>
    </div>
  );
}
