import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import Achievement from '@/models/Achievement';
import { requireAuth } from '@/lib/auth-middleware';
import { getAllUsers } from '@/lib/db-users';

// Achievement definitions
const ACHIEVEMENTS = {
  // Streak achievements
  streak_bronze: { title: '🔥 3-Day Streak', description: 'Run for 3 consecutive days', threshold: 3, icon: '🥉' },
  streak_silver: { title: '🔥 7-Day Streak', description: 'Run for 7 consecutive days', threshold: 7, icon: '🥈' },
  streak_gold: { title: '🔥 14-Day Streak', description: 'Run for 14 consecutive days', threshold: 14, icon: '🥇' },
  streak_platinum: { title: '🔥 30-Day Streak', description: 'Run for 30 consecutive days', threshold: 30, icon: '💎' },
  
  // Distance achievements
  distance_bronze: { title: '🏃 10 Miles Total', description: 'Reach 10 total miles', threshold: 10, icon: '🥉' },
  distance_silver: { title: '🏃 50 Miles Total', description: 'Reach 50 total miles', threshold: 50, icon: '🥈' },
  distance_gold: { title: '🏃 100 Miles Total', description: 'Reach 100 total miles', threshold: 100, icon: '🥇' },
  distance_platinum: { title: '🏃 500 Miles Total', description: 'Reach 500 total miles', threshold: 500, icon: '💎' },
  
  // Consistency achievements
  consistency_bronze: { title: '📅 Weekly Warrior', description: 'Run at least once a week for 4 weeks', threshold: 4, icon: '🥉' },
  consistency_silver: { title: '📅 Monthly Master', description: 'Run at least once a week for 12 weeks', threshold: 12, icon: '🥈' },
  consistency_gold: { title: '📅 Year-Long Legend', description: 'Run at least once a week for 52 weeks', threshold: 52, icon: '🥇' },
  
  // Special achievements
  first_run: { title: '🎉 First Steps', description: 'Complete your first run', icon: '🎊' },
  speed_demon: { title: '⚡ Speed Demon', description: 'Run 10+ miles in a single day', threshold: 10, icon: '⚡' },
  early_bird: { title: '🌅 Early Bird', description: 'Most runs before 8 AM', icon: '🌅' },
  night_owl: { title: '🌙 Night Owl', description: 'Most runs after 8 PM', icon: '🌙' },
  weekend_warrior: { title: '🏖️ Weekend Warrior', description: '70%+ of runs on weekends', icon: '🏖️' },
  
  // Champion achievements
  champion_weekly: { title: '👑 Weekly Champion', description: 'Top runner of the week', icon: '👑' },
  champion_monthly: { title: '🏆 Monthly Champion', description: 'Top runner of the month', icon: '🏆' },
  
  // Milestones
  milestone_10: { title: '🎯 10 Runs', description: 'Complete 10 runs', threshold: 10, icon: '🎯' },
  milestone_50: { title: '🎯 50 Runs', description: 'Complete 50 runs', threshold: 50, icon: '🎯' },
  milestone_100: { title: '🎯 100 Runs', description: 'Complete 100 runs', threshold: 100, icon: '🎯' },
  milestone_500: { title: '🎯 500 Runs', description: 'Complete 500 runs', threshold: 500, icon: '🎯' },
  milestone_1000: { title: '🎯 1000 Runs', description: 'Complete 1000 runs', threshold: 1000, icon: '🎯' }
};

// Check and award achievements
async function checkAchievements(userId: string, records: any[]) {
  const newAchievements = [];
  const existingAchievements = await Achievement.find({ userId }).lean();
  const earnedTypes = new Set(existingAchievements.map(a => a.type));

  // Calculate stats
  const totalMiles = records.reduce((sum, r) => sum + r.miles, 0);
  const totalRuns = records.length;
  
  // Calculate streak
  const sortedDates = records
    .map(r => new Date(r.date))
    .sort((a, b) => b.getTime() - a.getTime());
  
  let currentStreak = 0;
  const today = new Date();
  for (let i = 0; i < sortedDates.length; i++) {
    const daysDiff = Math.floor((today.getTime() - sortedDates[i].getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff === i) {
      currentStreak++;
    } else {
      break;
    }
  }

  // First run achievement
  if (totalRuns >= 1 && !earnedTypes.has('first_run')) {
    newAchievements.push({
      userId,
      type: 'first_run',
      title: ACHIEVEMENTS.first_run.title,
      description: ACHIEVEMENTS.first_run.description,
      icon: ACHIEVEMENTS.first_run.icon,
      earnedAt: new Date()
    });
  }

  // Streak achievements
  const streakAchievements = ['streak_bronze', 'streak_silver', 'streak_gold', 'streak_platinum'] as const;
  for (const type of streakAchievements) {
    const achievement = ACHIEVEMENTS[type];
    if (!earnedTypes.has(type) && achievement.threshold && currentStreak >= achievement.threshold) {
      newAchievements.push({
        userId,
        type,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        earnedAt: new Date(),
        metadata: { value: currentStreak }
      });
    }
  }

  // Distance achievements
  const distanceAchievements = ['distance_bronze', 'distance_silver', 'distance_gold', 'distance_platinum'] as const;
  for (const type of distanceAchievements) {
    const achievement = ACHIEVEMENTS[type];
    if (!earnedTypes.has(type) && achievement.threshold && totalMiles >= achievement.threshold) {
      newAchievements.push({
        userId,
        type,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        earnedAt: new Date(),
        metadata: { value: totalMiles }
      });
    }
  }

  // Milestone achievements
  const milestoneAchievements = ['milestone_10', 'milestone_50', 'milestone_100', 'milestone_500', 'milestone_1000'] as const;
  for (const type of milestoneAchievements) {
    const achievement = ACHIEVEMENTS[type];
    if (!earnedTypes.has(type) && achievement.threshold && totalRuns >= achievement.threshold) {
      newAchievements.push({
        userId,
        type,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        earnedAt: new Date(),
        metadata: { value: totalRuns }
      });
    }
  }

  // Speed demon achievement
  const maxSingleRun = Math.max(...records.map(r => r.miles));
  if (!earnedTypes.has('speed_demon') && maxSingleRun >= 10) {
    newAchievements.push({
      userId,
      type: 'speed_demon',
      title: ACHIEVEMENTS.speed_demon.title,
      description: ACHIEVEMENTS.speed_demon.description,
      icon: ACHIEVEMENTS.speed_demon.icon,
      earnedAt: new Date(),
      metadata: { value: maxSingleRun }
    });
  }

  // Weekend warrior achievement
  const weekendRuns = records.filter(r => {
    const day = new Date(r.date).getDay();
    return day === 0 || day === 6;
  }).length;
  const weekendPercentage = (weekendRuns / totalRuns) * 100;
  
  if (!earnedTypes.has('weekend_warrior') && weekendPercentage >= 70 && totalRuns >= 10) {
    newAchievements.push({
      userId,
      type: 'weekend_warrior',
      title: ACHIEVEMENTS.weekend_warrior.title,
      description: ACHIEVEMENTS.weekend_warrior.description,
      icon: ACHIEVEMENTS.weekend_warrior.icon,
      earnedAt: new Date(),
      metadata: { value: weekendPercentage }
    });
  }

  // Insert new achievements
  if (newAchievements.length > 0) {
    await Achievement.insertMany(newAchievements);
  }

  return newAchievements;
}

// GET - Fetch leaderboard and achievements
export async function GET(request: NextRequest) {
  try {
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }
    const userId = authResult.user.userId;

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all-time'; // all-time, weekly, monthly

    await connectDB();

    // Get all users
    const allUsers = await getAllUsers();
    
    // Calculate date range based on period
    let dateFilter = {};
    const now = new Date();
    
    if (period === 'weekly') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = { date: { $gte: weekAgo } };
    } else if (period === 'monthly') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFilter = { date: { $gte: monthAgo } };
    }

    // Get all records for leaderboard
    const allRecords = await RunRecord.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$userId',
          totalMiles: { $sum: '$miles' },
          totalRuns: { $sum: 1 },
          averageMiles: { $avg: '$miles' },
          maxMiles: { $max: '$miles' },
          lastRun: { $max: '$date' }
        }
      },
      { $sort: { totalMiles: -1 } }
    ]);

    // Enrich with user data
    const leaderboard = allRecords.map((record, index) => {
      const user = allUsers.find((u: any) => u.id === record._id);
      return {
        rank: index + 1,
        userId: record._id,
        email: user?.email || 'Unknown',
        totalMiles: parseFloat(record.totalMiles.toFixed(2)),
        totalRuns: record.totalRuns,
        averageMiles: parseFloat(record.averageMiles.toFixed(2)),
        maxMiles: parseFloat(record.maxMiles.toFixed(2)),
        lastRun: record.lastRun,
        isCurrentUser: record._id === userId
      };
    });

    // Get current user's achievements
    const userRecords = await RunRecord.find({ userId }).lean();
    const newAchievements = await checkAchievements(userId, userRecords);
    const allAchievements = await Achievement.find({ userId }).sort({ earnedAt: -1 }).lean();

    // Get top achievers (most achievements)
    const achievementCounts = await Achievement.aggregate([
      {
        $group: {
          _id: '$userId',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const topAchievers = achievementCounts.map((ac, index) => {
      const user = allUsers.find((u: any) => u.id === ac._id);
      return {
        rank: index + 1,
        userId: ac._id,
        email: user?.email || 'Unknown',
        achievementCount: ac.count,
        isCurrentUser: ac._id === userId
      };
    });

    // Get recent achievements across all users
    const recentAchievements = await Achievement.find()
      .sort({ earnedAt: -1 })
      .limit(10)
      .lean();

    const recentAchievementsWithUsers = recentAchievements.map(ach => {
      const user = allUsers.find((u: any) => u.id === ach.userId);
      return {
        ...ach,
        email: user?.email || 'Unknown',
        isCurrentUser: ach.userId === userId
      };
    });

    return NextResponse.json({
      leaderboard,
      achievements: {
        earned: allAchievements,
        new: newAchievements,
        total: allAchievements.length,
        available: Object.keys(ACHIEVEMENTS).length
      },
      topAchievers,
      recentAchievements: recentAchievementsWithUsers,
      currentUserRank: leaderboard.findIndex(l => l.userId === userId) + 1
    });

  } catch (error) {
    console.error('Leaderboard Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
