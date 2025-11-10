import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Goal from '@/models/Goal';
import { requireAuth } from '@/lib/auth-middleware';

// GET - Fetch user's goals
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

    const goals = await Goal.find({ 
      userId: authResult.user.userId,
      isActive: true 
    }).sort({ createdAt: -1 });

    return NextResponse.json({ goals });
  } catch (error) {
    console.error('Get goals error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch goals' },
      { status: 500 }
    );
  }
}

// POST - Create a new goal
export async function POST(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const { type, targetMiles } = await request.json();

    if (!type || !targetMiles) {
      return NextResponse.json(
        { error: 'Type and target miles are required' },
        { status: 400 }
    );
    }

    if (!['daily', 'weekly', 'monthly'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid goal type' },
        { status: 400 }
      );
    }

    if (targetMiles <= 0) {
      return NextResponse.json(
        { error: 'Target miles must be positive' },
        { status: 400 }
      );
    }

    await connectDB();

    // Calculate start and end dates based on type
    const now = new Date();
    let startDate = new Date(now);
    let endDate = new Date(now);

    if (type === 'daily') {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (type === 'weekly') {
      const dayOfWeek = now.getDay();
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (type === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    // Deactivate any existing active goals of the same type
    await Goal.updateMany(
      { 
        userId: authResult.user.userId, 
        type, 
        isActive: true 
      },
      { isActive: false }
    );

    // Create new goal
    const goal = await Goal.create({
      userId: authResult.user.userId,
      type,
      targetMiles,
      startDate,
      endDate,
      isActive: true,
      isCompleted: false,
    });

    return NextResponse.json({ 
      message: 'Goal created successfully',
      goal 
    }, { status: 201 });
  } catch (error) {
    console.error('Create goal error:', error);
    return NextResponse.json(
      { error: 'Failed to create goal' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a goal
export async function DELETE(request: NextRequest) {
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get('id');

    if (!goalId) {
      return NextResponse.json(
        { error: 'Goal ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const goal = await Goal.findOneAndDelete({
      _id: goalId,
      userId: authResult.user.userId,
    });

    if (!goal) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    return NextResponse.json(
      { error: 'Failed to delete goal' },
      { status: 500 }
    );
  }
}
