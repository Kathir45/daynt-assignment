import mongoose, { Schema, Document } from 'mongoose';

export interface IDataFile extends Document {
  userId: string;
  filename: string;
  originalName: string;
  fileSize: number;
  recordCount: number;
  uploadedAt: Date;
  source: 'csv' | 'google_sheets' | 'strava' | 'fitbit' | 'manual';
  status: 'active' | 'archived' | 'merged' | 'deleted';
  version: number;
  parentFileId?: string; // For version history
  metadata: {
    dateRange?: {
      start: Date;
      end: Date;
    };
    totalMiles?: number;
    totalRuns?: number;
    uniqueRunners?: string[];
  };
  tags?: string[];
  description?: string;
  mergedInto?: string; // ID of file this was merged into
  backupId?: string; // Reference to backup
}

const DataFileSchema = new Schema<IDataFile>({
  userId: { type: String, required: true, index: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  fileSize: { type: Number, required: true },
  recordCount: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now },
  source: { 
    type: String, 
    enum: ['csv', 'google_sheets', 'strava', 'fitbit', 'manual'],
    default: 'csv'
  },
  status: { 
    type: String, 
    enum: ['active', 'archived', 'merged', 'deleted'],
    default: 'active'
  },
  version: { type: Number, default: 1 },
  parentFileId: { type: String },
  metadata: {
    dateRange: {
      start: Date,
      end: Date
    },
    totalMiles: Number,
    totalRuns: Number,
    uniqueRunners: [String]
  },
  tags: [String],
  description: String,
  mergedInto: String,
  backupId: String
});

// Indexes for efficient queries
DataFileSchema.index({ userId: 1, status: 1 });
DataFileSchema.index({ userId: 1, uploadedAt: -1 });
DataFileSchema.index({ userId: 1, filename: 1 });

export default mongoose.models.DataFile || mongoose.model<IDataFile>('DataFile', DataFileSchema);
