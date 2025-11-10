'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Upload, Archive, Trash2, Merge, Database, 
  Download, RefreshCw, FolderOpen, Tag, Clock, HardDrive,
  CheckCircle2, AlertCircle, FileCheck, Package
} from 'lucide-react';

interface DataFile {
  _id: string;
  filename: string;
  originalName: string;
  fileSize: number;
  recordCount: number;
  uploadedAt: string;
  source: string;
  status: string;
  version: number;
  metadata?: {
    dateRange?: {
      start: string;
      end: string;
    };
    totalMiles?: number;
    totalRuns?: number;
    uniqueRunners?: string[];
  };
  tags?: string[];
  description?: string;
}

interface FileStats {
  total: number;
  active: number;
  archived: number;
  totalRecords: number;
  totalSize: number;
  bySources: {
    csv: number;
    google_sheets: number;
    strava: number;
    fitbit: number;
    manual: number;
  };
}

interface Backup {
  _id: string;
  backupName: string;
  createdAt: string;
  fileCount: number;
  totalRecords: number;
  totalSize: number;
  status: string;
  description?: string;
}

export default function FileManagementSection() {
  const [files, setFiles] = useState<DataFile[]>([]);
  const [backups, setBackups] = useState<Backup[]>([]);
  const [stats, setStats] = useState<FileStats | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('active');

  useEffect(() => {
    fetchFiles();
    fetchBackups();
  }, [statusFilter]);

  const fetchFiles = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/files?status=${statusFilter}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setFiles(data.files);
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBackups = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/backup', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBackups(data.backups);
      }
    } catch (error) {
      console.error('Failed to fetch backups:', error);
    }
  };

  const handleArchiveFile = async (fileId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/files', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fileId, status: 'archived' })
      });
      if (response.ok) {
        fetchFiles();
      }
    } catch (error) {
      console.error('Failed to archive file:', error);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure? This will delete the file and all associated records.')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/files?fileId=${fileId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchFiles();
      }
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  };

  const handleMergeFiles = async () => {
    if (selectedFiles.size < 2) {
      alert('Please select at least 2 files to merge');
      return;
    }

    const newFileName = prompt('Enter name for merged file:');
    if (!newFileName) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/files/merge', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fileIds: Array.from(selectedFiles),
          newFileName,
          removeDuplicates: true
        })
      });
      if (response.ok) {
        setSelectedFiles(new Set());
        fetchFiles();
        alert('Files merged successfully!');
      }
    } catch (error) {
      console.error('Failed to merge files:', error);
    }
  };

  const handleCreateBackup = async () => {
    const backupName = prompt('Enter backup name:');
    if (!backupName) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ backupName })
      });
      if (response.ok) {
        fetchBackups();
        alert('Backup created successfully!');
      }
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    if (!confirm('This will replace all current data. Continue?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/backup', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ backupId, mode: 'replace' })
      });
      if (response.ok) {
        fetchFiles();
        fetchBackups();
        alert('Backup restored successfully!');
      }
    } catch (error) {
      console.error('Failed to restore backup:', error);
    }
  };

  const toggleFileSelection = (fileId: string) => {
    const newSelection = new Set(selectedFiles);
    if (newSelection.has(fileId)) {
      newSelection.delete(fileId);
    } else {
      newSelection.add(fileId);
    }
    setSelectedFiles(newSelection);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'google_sheets': return '📊';
      case 'strava': return '🏃';
      case 'fitbit': return '⌚';
      case 'csv': return '📄';
      default: return '📝';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 dark:bg-green-950/30">Active</Badge>;
      case 'archived':
        return <Badge className="bg-slate-100 text-slate-700 dark:bg-slate-900">Archived</Badge>;
      case 'merged':
        return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950/30">Merged</Badge>;
      case 'deleted':
        return <Badge className="bg-red-100 text-red-700 dark:bg-red-950/30">Deleted</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <Database className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            File Management & History
          </CardTitle>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreateBackup} size="sm" className="bg-gradient-to-r from-emerald-600 to-teal-600">
            <Package className="w-4 h-4 mr-2" />
            Create Backup
          </Button>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-6">
        {/* Stats Overview */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-muted-foreground">Total Files</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-xs text-muted-foreground">Active</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{stats.active}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Database className="w-4 h-4 text-purple-600" />
                <span className="text-xs text-muted-foreground">Records</span>
              </div>
              <p className="text-2xl font-bold text-purple-600">{stats.totalRecords.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <HardDrive className="w-4 h-4 text-orange-600" />
                <span className="text-xs text-muted-foreground">Storage</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">{formatBytes(stats.totalSize)}</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-900/30 dark:to-gray-900/30 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Archive className="w-4 h-4 text-slate-600" />
                <span className="text-xs text-muted-foreground">Archived</span>
              </div>
              <p className="text-2xl font-bold text-slate-600">{stats.archived}</p>
            </div>
          </div>
        )}

        <Tabs defaultValue="files" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="files">
              <FolderOpen className="w-4 h-4 mr-2" />
              Files
            </TabsTrigger>
            <TabsTrigger value="backups">
              <Package className="w-4 h-4 mr-2" />
              Backups
            </TabsTrigger>
          </TabsList>

          {/* Files Tab */}
          <TabsContent value="files" className="space-y-4">
            {/* File Actions */}
            <div className="flex gap-2 flex-wrap items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={statusFilter === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('active')}
                  className={statusFilter === 'active' ? 'bg-gradient-to-r from-emerald-600 to-teal-600' : ''}
                >
                  Active
                </Button>
                <Button
                  variant={statusFilter === 'archived' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('archived')}
                  className={statusFilter === 'archived' ? 'bg-gradient-to-r from-emerald-600 to-teal-600' : ''}
                >
                  Archived
                </Button>
                <Button
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                  className={statusFilter === 'all' ? 'bg-gradient-to-r from-emerald-600 to-teal-600' : ''}
                >
                  All
                </Button>
              </div>
              {selectedFiles.size > 0 && (
                <Button onClick={handleMergeFiles} size="sm" variant="outline">
                  <Merge className="w-4 h-4 mr-2" />
                  Merge Selected ({selectedFiles.size})
                </Button>
              )}
            </div>

            {/* File List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
              {isLoading ? (
                <p className="text-center py-8 text-muted-foreground">Loading files...</p>
              ) : files.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-muted-foreground">No files found</p>
                </div>
              ) : (
                files.map(file => (
                  <div
                    key={file._id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedFiles.has(file._id)
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <input
                          type="checkbox"
                          checked={selectedFiles.has(file._id)}
                          onChange={() => toggleFileSelection(file._id)}
                          className="mt-1 w-4 h-4"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">{getSourceIcon(file.source)}</span>
                            <h4 className="font-semibold truncate">{file.originalName}</h4>
                            {getStatusBadge(file.status)}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Database className="w-3 h-3" />
                              {file.recordCount} records
                            </div>
                            <div className="flex items-center gap-1">
                              <HardDrive className="w-3 h-3" />
                              {formatBytes(file.fileSize)}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(file.uploadedAt).toLocaleDateString()}
                            </div>
                            {file.metadata?.totalMiles && (
                              <div className="flex items-center gap-1">
                                <FileCheck className="w-3 h-3" />
                                {file.metadata.totalMiles.toFixed(1)} miles
                              </div>
                            )}
                          </div>
                          {file.description && (
                            <p className="text-xs text-muted-foreground mt-2">{file.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {file.status === 'active' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleArchiveFile(file._id)}
                          >
                            <Archive className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteFile(file._id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Backups Tab */}
          <TabsContent value="backups" className="space-y-4">
            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
              {backups.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No backups yet</p>
                  <Button onClick={handleCreateBackup} className="bg-gradient-to-r from-emerald-600 to-teal-600">
                    Create First Backup
                  </Button>
                </div>
              ) : (
                backups.map(backup => (
                  <div
                    key={backup._id}
                    className="p-4 rounded-lg border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="w-5 h-5 text-emerald-600" />
                          <h4 className="font-semibold">{backup.backupName}</h4>
                          {backup.status === 'restored' && (
                            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-950/30">Restored</Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
                          <div>{backup.fileCount} files</div>
                          <div>{backup.totalRecords} records</div>
                          <div>{formatBytes(backup.totalSize)}</div>
                          <div>{new Date(backup.createdAt).toLocaleString()}</div>
                        </div>
                        {backup.description && (
                          <p className="text-xs text-muted-foreground mt-2">{backup.description}</p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestoreBackup(backup._id)}
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Restore
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
