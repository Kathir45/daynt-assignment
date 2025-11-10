'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Trophy, Crown, Medal, Award, Star, Zap, Target, TrendingUp,
  Calendar, Users, Share2, Flame, Sparkles
} from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  email: string;
  totalMiles: number;
  totalRuns: number;
  averageMiles: number;
  maxMiles: number;
  lastRun: string;
  isCurrentUser: boolean;
}

interface Achievement {
  _id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
  metadata?: {
    value?: number;
    rank?: number;
  };
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  achievements: {
    earned: Achievement[];
    new: Achievement[];
    total: number;
    available: number;
  };
  topAchievers: {
    rank: number;
    userId: string;
    email: string;
    achievementCount: number;
    isCurrentUser: boolean;
  }[];
  recentAchievements: (Achievement & { email: string; isCurrentUser: boolean })[];
  currentUserRank: number;
}

export default function LeaderboardSection() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState<'all-time' | 'weekly' | 'monthly'>('all-time');
  const [showNewAchievements, setShowNewAchievements] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, [period]);

  useEffect(() => {
    if (data?.achievements.new && data.achievements.new.length > 0) {
      setShowNewAchievements(true);
      setTimeout(() => setShowNewAchievements(false), 5000);
    }
  }, [data?.achievements.new]);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/leaderboard?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const leaderboardData = await response.json();
        setData(leaderboardData);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Medal className="w-6 h-6 text-amber-600" />;
      default: return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const shareAchievement = (achievement: Achievement) => {
    const text = `🎉 I just earned "${achievement.title}" on my Running Dashboard! ${achievement.description}`;
    if (navigator.share) {
      navigator.share({
        title: 'Achievement Unlocked!',
        text: text,
      });
    } else {
      navigator.clipboard.writeText(text);
      alert('Achievement copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-600" />
            Leaderboard & Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-12">
            <Trophy className="w-12 h-12 text-yellow-600 animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-4 animate-slide-up">
      {/* New Achievements Notification */}
      {showNewAchievements && data.achievements.new.length > 0 && (
        <Card className="border-2 border-yellow-500 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30 animate-bounce">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Sparkles className="w-12 h-12 text-yellow-500 animate-spin" />
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-2">🎉 New Achievement{data.achievements.new.length > 1 ? 's' : ''} Unlocked!</h3>
                <div className="space-y-1">
                  {data.achievements.new.map((ach, idx) => (
                    <p key={idx} className="text-sm font-medium">{ach.icon} {ach.title}</p>
                  ))}
                </div>
              </div>
              <Button
                onClick={() => setShowNewAchievements(false)}
                variant="ghost"
                size="sm"
              >
                Dismiss
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Leaderboard Card */}
      <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-xl bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
              Leaderboard & Achievements
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-yellow-100 dark:bg-yellow-950/30">
              Your Rank: #{data.currentUserRank}
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="leaderboard" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="leaderboard">
                <Trophy className="w-4 h-4 mr-2" />
                Rankings
              </TabsTrigger>
              <TabsTrigger value="achievements">
                <Award className="w-4 h-4 mr-2" />
                Achievements
              </TabsTrigger>
              <TabsTrigger value="activity">
                <Flame className="w-4 h-4 mr-2" />
                Activity Feed
              </TabsTrigger>
            </TabsList>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="space-y-4">
              {/* Period Selector */}
              <div className="flex gap-2 justify-center">
                <Button
                  variant={period === 'all-time' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPeriod('all-time')}
                  className={period === 'all-time' ? 'bg-gradient-to-r from-yellow-600 to-orange-600' : ''}
                >
                  <Star className="w-4 h-4 mr-2" />
                  All-Time
                </Button>
                <Button
                  variant={period === 'monthly' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPeriod('monthly')}
                  className={period === 'monthly' ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : ''}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Monthly
                </Button>
                <Button
                  variant={period === 'weekly' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPeriod('weekly')}
                  className={period === 'weekly' ? 'bg-gradient-to-r from-green-600 to-emerald-600' : ''}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Weekly
                </Button>
              </div>

              {/* Top 3 Podium */}
              {data.leaderboard.length >= 3 && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {/* 2nd Place */}
                  <div className="flex flex-col items-center pt-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center mb-2 shadow-lg">
                      <Medal className="w-8 h-8 text-white" />
                    </div>
                    <Badge className="mb-2 bg-gray-400">2nd</Badge>
                    <p className="text-sm font-semibold text-center truncate w-full">{data.leaderboard[1].email.split('@')[0]}</p>
                    <p className="text-xs text-muted-foreground">{data.leaderboard[1].totalMiles} mi</p>
                  </div>

                  {/* 1st Place */}
                  <div className="flex flex-col items-center">
                    <Crown className="w-8 h-8 text-yellow-500 animate-bounce mb-2" />
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mb-2 shadow-xl ring-4 ring-yellow-300">
                      <Trophy className="w-10 h-10 text-white" />
                    </div>
                    <Badge className="mb-2 bg-yellow-500">🥇 Champion</Badge>
                    <p className="text-sm font-bold text-center truncate w-full">{data.leaderboard[0].email.split('@')[0]}</p>
                    <p className="text-xs text-muted-foreground font-semibold">{data.leaderboard[0].totalMiles} mi</p>
                  </div>

                  {/* 3rd Place */}
                  <div className="flex flex-col items-center pt-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center mb-2 shadow-lg">
                      <Medal className="w-8 h-8 text-white" />
                    </div>
                    <Badge className="mb-2 bg-amber-600">3rd</Badge>
                    <p className="text-sm font-semibold text-center truncate w-full">{data.leaderboard[2].email.split('@')[0]}</p>
                    <p className="text-xs text-muted-foreground">{data.leaderboard[2].totalMiles} mi</p>
                  </div>
                </div>
              )}

              {/* Full Leaderboard */}
              <div className="space-y-2">
                {data.leaderboard.map((entry) => (
                  <div
                    key={entry.userId}
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 ${
                      entry.isCurrentUser
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-2 border-blue-500 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 flex items-center justify-center">
                        {getRankIcon(entry.rank)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {entry.email.split('@')[0]}
                          </span>
                          {entry.isCurrentUser && (
                            <Badge variant="outline" className="text-xs">You</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {entry.totalRuns} runs • Avg: {entry.averageMiles} mi
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{entry.totalMiles}</p>
                      <p className="text-xs text-muted-foreground">miles</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {data.achievements.total} / {data.achievements.available} Achievements
                  </p>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-2">
                    <div
                      className="h-2 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full transition-all duration-500"
                      style={{ width: `${(data.achievements.total / data.achievements.available) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {data.achievements.earned.map((achievement) => (
                  <div
                    key={achievement._id}
                    className="relative group p-4 rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-2 border-yellow-300 dark:border-yellow-800 hover:scale-105 transition-transform duration-300 cursor-pointer"
                    onClick={() => shareAchievement(achievement)}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">{achievement.icon}</div>
                      <p className="text-xs font-bold mb-1">{achievement.title}</p>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      {achievement.metadata?.value && (
                        <Badge variant="outline" className="mt-2 text-xs">
                          {achievement.metadata.value.toFixed(0)}
                        </Badge>
                      )}
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Share2 className="w-4 h-4 text-yellow-600" />
                    </div>
                  </div>
                ))}
              </div>

              {data.achievements.earned.length === 0 && (
                <div className="text-center py-12">
                  <Award className="w-16 h-16 text-yellow-600 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No achievements yet. Keep running to unlock badges!</p>
                </div>
              )}
            </TabsContent>

            {/* Activity Feed Tab */}
            <TabsContent value="activity" className="space-y-4">
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Recent Achievements
                </h3>
                {data.recentAchievements.map((achievement, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-4 p-3 rounded-lg ${
                      achievement.isCurrentUser
                        ? 'bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900'
                        : 'bg-slate-50 dark:bg-slate-900'
                    }`}
                  >
                    <div className="text-3xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {achievement.isCurrentUser ? 'You' : achievement.email.split('@')[0]} earned{' '}
                        <span className="font-bold">{achievement.title}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(achievement.earnedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t">
                <h3 className="font-semibold flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-purple-600" />
                  Top Achievement Hunters
                </h3>
                {data.topAchievers.map((achiever, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      achiever.isCurrentUser
                        ? 'bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900'
                        : 'bg-slate-50 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Badge className={`${
                        achiever.rank === 1 ? 'bg-yellow-500' :
                        achiever.rank === 2 ? 'bg-gray-400' :
                        achiever.rank === 3 ? 'bg-amber-600' :
                        'bg-slate-500'
                      }`}>
                        {getRankBadge(achiever.rank)}
                      </Badge>
                      <p className="text-sm font-medium">
                        {achiever.isCurrentUser ? 'You' : achiever.email.split('@')[0]}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-600" />
                      <p className="font-bold">{achiever.achievementCount}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
