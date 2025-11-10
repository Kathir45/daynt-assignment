import mongoose, { Schema, Document } from 'mongoose';

export interface IBackup extends Document {
  userId: string;
  backupName: string;
  createdAt: Date;
  fileCount: number;
  totalRecords: number;
  totalSize: number;
  dataSnapshot: {
    files: any[];
    records: any[];
    goals: any[];
    achievements: any[];
  };
  status: 'active' | 'restored' | 'deleted';
  restoredAt?: Date;
  description?: string;
}

const BackupSchema = new Schema<IBackup>({
  userId: { type: String, required: true, index: true },
  backupName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  fileCount: { type: Number, default: 0 },
  totalRecords: { type: Number, default: 0 },
  totalSize: { type: Number, default: 0 },
  dataSnapshot: {
    files: [Schema.Types.Mixed],
    records: [Schema.Types.Mixed],
    goals: [Schema.Types.Mixed],
    achievements: [Schema.Types.Mixed]
  },
  status: { 
    type: String, 
    enum: ['active', 'restored', 'deleted'],
    default: 'active'
  },
  restoredAt: Date,
  description: String
});

BackupSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Backup || mongoose.model<IBackup>('Backup', BackupSchema);
