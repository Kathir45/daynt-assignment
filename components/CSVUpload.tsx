'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';

interface UploadError {
  row: number;
  field: string;
  value: string;
  message: string;
}

interface UploadResponse {
  message?: string;
  recordCount?: number;
  error?: string;
  errors?: UploadError[];
  details?: string | string[];
}

interface CSVUploadProps {
  onUploadSuccess: () => void;
}

export default function CSVUpload({ onUploadSuccess }: CSVUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<UploadError[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setValidationErrors([]);
      setSuccess(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError(null);
    setValidationErrors([]);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const token = localStorage.getItem('token');
      console.log('CSVUpload - Token from localStorage:', token ? 'Token exists' : 'No token');
      
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        console.log('CSVUpload - Authorization header set');
      } else {
        console.log('CSVUpload - No token, uploading without auth');
      }

      console.log('CSVUpload - Uploading file...');
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers,
        body: formData,
      });

      console.log('CSVUpload - Response status:', response.status);
      const data: UploadResponse = await response.json();
      console.log('CSVUpload - Response data:', data);

      if (!response.ok) {
        if (data.errors) {
          setValidationErrors(data.errors);
          setError('CSV validation failed. Please fix the errors below.');
        } else if (data.details) {
          const details = Array.isArray(data.details) 
            ? data.details.join(', ') 
            : data.details;
          setError(`${data.error}: ${details}`);
        } else {
          setError(data.error || 'Upload failed');
        }
      } else {
        setSuccess(`Successfully uploaded ${data.recordCount} records!`);
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('csv-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        // Notify parent component
        onUploadSuccess();
      }
    } catch (err) {
      setError('Failed to upload file. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="overflow-hidden border-none shadow-xl bg-white dark:bg-slate-900 hover:shadow-2xl transition-shadow duration-500">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 pointer-events-none"></div>
      <CardHeader className="relative pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
            <Upload className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl">Upload CSV File</CardTitle>
            <CardDescription className="text-base mt-1">
              Upload a CSV file with columns: <span className="font-mono text-blue-600 dark:text-blue-400">date</span>, <span className="font-mono text-indigo-600 dark:text-indigo-400">person</span>, <span className="font-mono text-purple-600 dark:text-purple-400">miles</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 relative">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <Input
            id="csv-file"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={uploading}
            className="flex-1 cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-blue-600 file:to-indigo-600 file:text-white hover:file:from-blue-700 hover:file:to-indigo-700 file:cursor-pointer transition-all file:shadow-md"
          />
          <Button 
            onClick={handleUpload} 
            disabled={!file || uploading}
            className="min-w-[140px] h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Uploading...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload
              </div>
            )}
          </Button>
        </div>

        {success && (
          <Alert className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 text-green-900 dark:text-green-100 border-2 border-green-400 dark:border-green-600 shadow-md animate-slide-up">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <AlertDescription className="font-semibold text-base">{success}</AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" className="border-2 border-l-4 border-l-red-600 shadow-md animate-slide-up">
            <AlertCircle className="h-5 w-5" />
            <AlertDescription className="font-semibold">{error}</AlertDescription>
          </Alert>
        )}

        {validationErrors.length > 0 && (
          <div className="space-y-3 animate-slide-up">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-red-500 rounded-full"></div>
              <h4 className="font-bold text-base text-red-600 dark:text-red-400">Validation Errors ({validationErrors.length})</h4>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {validationErrors.map((err, idx) => (
                <Alert key={idx} variant="destructive" className="py-3 border-l-4 border-l-red-600 shadow-sm hover:shadow-md transition-shadow">
                  <AlertDescription className="text-sm">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong className="block text-base">Row {err.row} • Field: {err.field}</strong>
                        <span className="text-muted-foreground">{err.message}</span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </div>
        )}

        {/* Format Guide */}
        <div className="rounded-xl bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900/50 dark:to-blue-950/50 p-6 border border-slate-200 dark:border-slate-700 shadow-inner">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xl">📋</span>
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-3">Required CSV Format</h4>
              
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                    📊 <span>Headers</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs font-mono font-bold border border-blue-200 dark:border-blue-800">date</span>
                    <span className="px-3 py-1.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200 rounded-full text-xs font-mono font-bold border border-indigo-200 dark:border-indigo-800">person</span>
                    <span className="px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full text-xs font-mono font-bold border border-purple-200 dark:border-purple-800">miles</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
                    📅 <span>Date Formats</span>
                  </p>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">2024-01-15</code>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">01/15/2024</code>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded font-mono">15/01/2024</code>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <span><strong>Person:</strong> Any text</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <span><strong>Miles:</strong> 0-1000</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
