'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target, Trophy, TrendingUp, Calendar, Trash2, Plus } from 'lucide-react';
import SetGoalModal from './SetGoalModal';
import Confetti from 'react-confetti';

interface Goal {
  id: string;
  type: 'daily' | 'weekly' | 'monthly';
  targetMiles: number;
  currentMiles: number;
  progressPercentage: number;
  remainingMiles: number;
  isCompleted: boolean;
  completedAt?: string;
  daysRemaining: number;
}

export default function GoalsSection() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/goals/progress', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setGoals(data.goals);
        
        // Check for newly completed goals
        const hasCompleted = data.goals.some((g: Goal) => g.isCompleted && g.progressPercentage >= 100);
        if (hasCompleted) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/goals?id=${goalId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchGoals();
      }
    } catch (error) {
      console.error('Failed to delete goal:', error);
    }
  };

  const getTypeEmoji = (type: string) => {
    switch (type) {
      case 'daily': return '📅';
      case 'weekly': return '📊';
      case 'monthly': return '📈';
      default: return '🎯';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'from-blue-500 to-cyan-600';
      case 'weekly': return 'from-green-500 to-emerald-600';
      case 'monthly': return 'from-purple-500 to-pink-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  if (isLoading) {
    return (
      <Card className="animate-slide-up">
        <CardHeader>
          <CardTitle>🎯 Your Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">Loading goals...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
        />
      )}

      <Card className="relative overflow-hidden group animate-slide-up shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Target className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              Your Goals
            </CardTitle>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Goal
          </Button>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {goals.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                <Target className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-lg font-semibold mb-2">No goals set yet</p>
              <p className="text-muted-foreground mb-4">Set your first goal to start tracking your progress!</p>
              <Button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Set Your First Goal
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className={`relative overflow-hidden rounded-xl border-2 p-4 transition-all duration-300 ${
                    goal.isCompleted
                      ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-green-300 dark:hover:border-green-700'
                  }`}
                >
                  {goal.isCompleted && (
                    <div className="absolute top-2 right-2 animate-bounce">
                      <Trophy className="w-6 h-6 text-yellow-500" />
                    </div>
                  )}

                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getTypeEmoji(goal.type)}</span>
                      <div>
                        <h3 className="font-semibold capitalize">{goal.type} Goal</h3>
                        <p className="text-xs text-muted-foreground">
                          {goal.daysRemaining > 0 ? `${goal.daysRemaining} days left` : 'Ended'}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="h-8 w-8 p-0 hover:bg-red-100 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-semibold">{goal.progressPercentage}%</span>
                    </div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${getTypeColor(goal.type)} transition-all duration-1000 ease-out rounded-full ${
                          goal.isCompleted ? 'animate-pulse' : ''
                        }`}
                        style={{ width: `${Math.min(goal.progressPercentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-center p-2 bg-white dark:bg-slate-900 rounded-lg">
                      <p className="text-xs text-muted-foreground">Current</p>
                      <p className="font-bold text-lg">{goal.currentMiles}</p>
                    </div>
                    <div className="text-center p-2 bg-white dark:bg-slate-900 rounded-lg">
                      <p className="text-xs text-muted-foreground">Target</p>
                      <p className="font-bold text-lg">{goal.targetMiles}</p>
                    </div>
                  </div>

                  {!goal.isCompleted && goal.remainingMiles > 0 && (
                    <div className="mt-3 text-center">
                      <p className="text-xs text-muted-foreground">
                        <TrendingUp className="w-3 h-3 inline mr-1" />
                        {goal.remainingMiles.toFixed(1)} miles to go!
                      </p>
                    </div>
                  )}

                  {goal.isCompleted && (
                    <div className="mt-3 text-center">
                      <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                        🎉 Goal Achieved!
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <SetGoalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGoalCreated={fetchGoals}
      />
    </>
  );
}
