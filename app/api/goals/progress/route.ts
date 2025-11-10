import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Goal from '@/models/Goal';
import RunRecord from '@/models/RunRecord';
import { requireAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    await connectDB();

    // Get active goals
    const goals = await Goal.find({ 
      userId: authResult.user.userId,
      isActive: true 
    });

    // Calculate progress for each goal
    const goalsWithProgress = await Promise.all(
      goals.map(async (goal) => {
        // Get records within the goal period
        const records = await RunRecord.find({
          userId: authResult.user.userId,
          date: {
            $gte: goal.startDate,
            $lte: goal.endDate,
          },
        });

        const currentMiles = records.reduce((sum, record) => sum + record.miles, 0);
        const progressPercentage = Math.min((currentMiles / goal.targetMiles) * 100, 100);
        const isCompleted = currentMiles >= goal.targetMiles;

        // Update goal completion status if achieved
        if (isCompleted && !goal.isCompleted) {
          await Goal.findByIdAndUpdate(goal._id, {
            isCompleted: true,
            completedAt: new Date(),
            updatedAt: new Date(),
          });
        }

        return {
          id: (goal._id as any).toString(),
          type: goal.type,
          targetMiles: goal.targetMiles,
          currentMiles: Math.round(currentMiles * 100) / 100,
          progressPercentage: Math.round(progressPercentage * 100) / 100,
          remainingMiles: Math.max(goal.targetMiles - currentMiles, 0),
          isCompleted: isCompleted || goal.isCompleted,
          completedAt: goal.completedAt,
          startDate: goal.startDate,
          endDate: goal.endDate,
          daysRemaining: Math.ceil((goal.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
        };
      })
    );

    return NextResponse.json({ goals: goalsWithProgress });
  } catch (error) {
    console.error('Get goals progress error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch goals progress' },
      { status: 500 }
    );
  }
}
