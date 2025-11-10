import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGoal extends Document {
  userId: string;
  type: 'daily' | 'weekly' | 'monthly';
  targetMiles: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  isCompleted: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GoalSchema = new Schema<IGoal>({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true,
  },
  targetMiles: {
    type: Number,
    required: true,
    min: 0,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Create index for better query performance
GoalSchema.index({ userId: 1, isActive: 1, type: 1 });

const Goal: Model<IGoal> = 
  mongoose.models.Goal || mongoose.model<IGoal>('Goal', GoalSchema);

export default Goal;
