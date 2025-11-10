'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, FileSpreadsheet, Activity, Watch, 
  CheckCircle, XCircle, Loader2, AlertCircle
} from 'lucide-react';

interface ImportResult {
  success: boolean;
  records: any[];
  source: string;
  originalName: string;
  metadata?: any;
  error?: string;
}

export default function ImportIntegrationsSection({ onImportComplete }: { onImportComplete?: () => void }) {
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [activeTab, setActiveTab] = useState('google-sheets');

  const [googleSheetsForm, setGoogleSheetsForm] = useState({
    spreadsheetUrl: '',
    sheetName: 'Sheet1',
    apiKey: ''
  });

  const [stravaForm, setStravaForm] = useState({
    accessToken: '',
    startDate: '',
    endDate: ''
  });

  const [fitbitForm, setFitbitForm] = useState({
    accessToken: '',
    startDate: '',
    endDate: ''
  });

  const handleGoogleSheetsImport = async () => {
    setIsImporting(true);
    setImportResult(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/import/google-sheets', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(googleSheetsForm)
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        // Save the imported data
        await saveImportedData(data);
        setImportResult(data);
      } else {
        setImportResult({ ...data, success: false });
      }
    } catch (error: any) {
      setImportResult({ 
        success: false, 
        error: error.message,
        records: [],
        source: 'google_sheets',
        originalName: ''
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleStravaImport = async () => {
    setIsImporting(true);
    setImportResult(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/import/strava', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(stravaForm)
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        await saveImportedData(data);
        setImportResult(data);
      } else {
        setImportResult({ ...data, success: false });
      }
    } catch (error: any) {
      setImportResult({ 
        success: false, 
        error: error.message,
        records: [],
        source: 'strava',
        originalName: ''
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleFitbitImport = async () => {
    setIsImporting(true);
    setImportResult(null);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/import/fitbit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(fitbitForm)
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        await saveImportedData(data);
        setImportResult(data);
      } else {
        setImportResult({ ...data, success: false });
      }
    } catch (error: any) {
      setImportResult({ 
        success: false, 
        error: error.message,
        records: [],
        source: 'fitbit',
        originalName: ''
      });
    } finally {
      setIsImporting(false);
    }
  };

  const saveImportedData = async (importData: ImportResult) => {
    const token = localStorage.getItem('token');
    const response = await fetch('/api/files', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filename: `${importData.source}-${Date.now()}.csv`,
        originalName: importData.originalName,
        fileSize: JSON.stringify(importData.records).length,
        records: importData.records,
        source: importData.source,
        description: `Imported from ${importData.source}`
      })
    });

    if (response.ok && onImportComplete) {
      onImportComplete();
    }
  };

  return (
    <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Upload className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Import from External Sources
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="google-sheets">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Google Sheets
            </TabsTrigger>
            <TabsTrigger value="strava">
              <Activity className="w-4 h-4 mr-2" />
              Strava
            </TabsTrigger>
            <TabsTrigger value="fitbit">
              <Watch className="w-4 h-4 mr-2" />
              Fitbit
            </TabsTrigger>
          </TabsList>

          {/* Google Sheets Tab */}
          <TabsContent value="google-sheets" className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">Spreadsheet URL</label>
                <input
                  type="text"
                  value={googleSheetsForm.spreadsheetUrl}
                  onChange={(e) => setGoogleSheetsForm({ ...googleSheetsForm, spreadsheetUrl: e.target.value })}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Sheet Name</label>
                <input
                  type="text"
                  value={googleSheetsForm.sheetName}
                  onChange={(e) => setGoogleSheetsForm({ ...googleSheetsForm, sheetName: e.target.value })}
                  placeholder="Sheet1"
                  className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">API Key</label>
                <input
                  type="password"
                  value={googleSheetsForm.apiKey}
                  onChange={(e) => setGoogleSheetsForm({ ...googleSheetsForm, apiKey: e.target.value })}
                  placeholder="Your Google API Key"
                  className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                />
              </div>
              <Button
                onClick={handleGoogleSheetsImport}
                disabled={isImporting || !googleSheetsForm.spreadsheetUrl || !googleSheetsForm.apiKey}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    Import from Google Sheets
                  </>
                )}
              </Button>
            </div>
            <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 inline mr-1" />
              Make sure your spreadsheet is publicly accessible or you have the right API permissions.
            </div>
          </TabsContent>

          {/* Strava Tab */}
          <TabsContent value="strava" className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">Access Token</label>
                <input
                  type="password"
                  value={stravaForm.accessToken}
                  onChange={(e) => setStravaForm({ ...stravaForm, accessToken: e.target.value })}
                  placeholder="Your Strava Access Token"
                  className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Date (Optional)</label>
                  <input
                    type="date"
                    value={stravaForm.startDate}
                    onChange={(e) => setStravaForm({ ...stravaForm, startDate: e.target.value })}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">End Date (Optional)</label>
                  <input
                    type="date"
                    value={stravaForm.endDate}
                    onChange={(e) => setStravaForm({ ...stravaForm, endDate: e.target.value })}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
              <Button
                onClick={handleStravaImport}
                disabled={isImporting || !stravaForm.accessToken}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4 mr-2" />
                    Import from Strava
                  </>
                )}
              </Button>
            </div>
            <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 inline mr-1" />
              Get your access token from Strava's API settings. Only running activities will be imported.
            </div>
          </TabsContent>

          {/* Fitbit Tab */}
          <TabsContent value="fitbit" className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-2 block">Access Token</label>
                <input
                  type="password"
                  value={fitbitForm.accessToken}
                  onChange={(e) => setFitbitForm({ ...fitbitForm, accessToken: e.target.value })}
                  placeholder="Your Fitbit Access Token"
                  className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Date (Optional)</label>
                  <input
                    type="date"
                    value={fitbitForm.startDate}
                    onChange={(e) => setFitbitForm({ ...fitbitForm, startDate: e.target.value })}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">End Date (Optional)</label>
                  <input
                    type="date"
                    value={fitbitForm.endDate}
                    onChange={(e) => setFitbitForm({ ...fitbitForm, endDate: e.target.value })}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
              <Button
                onClick={handleFitbitImport}
                disabled={isImporting || !fitbitForm.accessToken}
                className="w-full bg-gradient-to-r from-teal-600 to-cyan-600"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Watch className="w-4 h-4 mr-2" />
                    Import from Fitbit
                  </>
                )}
              </Button>
            </div>
            <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 inline mr-1" />
              Get your access token from Fitbit's Developer Portal. Running activities from last 30 days by default.
            </div>
          </TabsContent>
        </Tabs>

        {/* Import Result */}
        {importResult && (
          <div className={`p-4 rounded-lg border-2 ${
            importResult.success 
              ? 'bg-green-50 dark:bg-green-950/20 border-green-500' 
              : 'bg-red-50 dark:bg-red-950/20 border-red-500'
          }`}>
            <div className="flex items-start gap-3">
              {importResult.success ? (
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              )}
              <div className="flex-1">
                <h4 className="font-semibold mb-2">
                  {importResult.success ? 'Import Successful!' : 'Import Failed'}
                </h4>
                {importResult.success ? (
                  <div className="text-sm space-y-1">
                    <p>✓ Imported {importResult.records.length} running records</p>
                    <p>✓ Source: {importResult.originalName}</p>
                    {importResult.metadata && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {JSON.stringify(importResult.metadata, null, 2)}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-red-700 dark:text-red-400">
                    {importResult.error || 'An error occurred during import'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
