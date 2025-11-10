'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Target, X, Loader2, Plus } from 'lucide-react';

interface SetGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoalCreated: () => void;
}

export default function SetGoalModal({ isOpen, onClose, onGoalCreated }: SetGoalModalProps) {
  const [type, setType] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [targetMiles, setTargetMiles] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          type,
          targetMiles: parseFloat(targetMiles),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create goal');
      }

      setTargetMiles('');
      onGoalCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create goal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <Card className="w-full max-w-md relative overflow-hidden shadow-2xl animate-scale-in">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-emerald-500/10 to-teal-500/10 pointer-events-none"></div>
        
        <CardHeader className="relative flex flex-row items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
              <Target className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              Set New Goal
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 hover:bg-red-100 dark:hover:bg-red-950/30"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="relative">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Goal Type</label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant={type === 'daily' ? 'default' : 'outline'}
                  onClick={() => setType('daily')}
                  className={type === 'daily' ? 'bg-gradient-to-r from-green-600 to-emerald-600' : ''}
                >
                  📅 Daily
                </Button>
                <Button
                  type="button"
                  variant={type === 'weekly' ? 'default' : 'outline'}
                  onClick={() => setType('weekly')}
                  className={type === 'weekly' ? 'bg-gradient-to-r from-green-600 to-emerald-600' : ''}
                >
                  📊 Weekly
                </Button>
                <Button
                  type="button"
                  variant={type === 'monthly' ? 'default' : 'outline'}
                  onClick={() => setType('monthly')}
                  className={type === 'monthly' ? 'bg-gradient-to-r from-green-600 to-emerald-600' : ''}
                >
                  📈 Monthly
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="targetMiles" className="text-sm font-medium">
                Target Miles
              </label>
              <Input
                id="targetMiles"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="e.g., 10"
                value={targetMiles}
                onChange={(e) => setTargetMiles(e.target.value)}
                required
                disabled={isLoading}
                className="text-lg"
              />
              <p className="text-xs text-muted-foreground">
                {type === 'daily' && 'How many miles do you want to run today?'}
                {type === 'weekly' && 'How many miles do you want to run this week?'}
                {type === 'monthly' && 'How many miles do you want to run this month?'}
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !targetMiles}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Goal
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
