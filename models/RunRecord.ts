import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRunRecord extends Document {
  userId: string;
  date: Date;
  person: string;
  miles: number;
  createdAt: Date;
  fileId?: string; // Reference to DataFile
  source?: string; // Source of the data
}

const RunRecordSchema = new Schema<IRunRecord>({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  date: {
    type: Date,
    required: true,
  },
  person: {
    type: String,
    required: true,
    trim: true,
  },
  miles: {
    type: Number,
    required: true,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  fileId: {
    type: String,
    index: true,
  },
  source: {
    type: String,
  },
});

// Create index for better query performance
RunRecordSchema.index({ userId: 1, person: 1, date: 1 });

const RunRecord: Model<IRunRecord> = 
  mongoose.models.RunRecord || mongoose.model<IRunRecord>('RunRecord', RunRecordSchema);

export default RunRecord;
