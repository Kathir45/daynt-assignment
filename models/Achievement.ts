import mongoose from 'mongoose';

export interface IAchievement {
  userId: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: Date;
  metadata?: {
    value?: number;
    rank?: number;
    period?: string;
  };
}

const achievementSchema = new mongoose.Schema<IAchievement>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'streak_bronze', 'streak_silver', 'streak_gold', 'streak_platinum',
      'distance_bronze', 'distance_silver', 'distance_gold', 'distance_platinum',
      'consistency_bronze', 'consistency_silver', 'consistency_gold',
      'speed_demon', 'early_bird', 'night_owl', 'weekend_warrior',
      'first_run', 'champion_weekly', 'champion_monthly',
      'milestone_10', 'milestone_50', 'milestone_100', 'milestone_500', 'milestone_1000'
    ]
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  earnedAt: {
    type: Date,
    default: Date.now
  },
  metadata: {
    value: Number,
    rank: Number,
    period: String
  }
}, {
  timestamps: true
});

achievementSchema.index({ userId: 1, type: 1 }, { unique: true });

export default mongoose.models.Achievement || mongoose.model<IAchievement>('Achievement', achievementSchema);
