import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import { requireAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  // Authenticate user
  const authResult = requireAuth(request);
  if ('error' in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    await connectDB();

    // Filter records by userId
    const records = await RunRecord.find({ userId: authResult.user.userId })
      .sort({ date: 1 })
      .lean();

    return NextResponse.json({
      records: records.map(record => ({
        id: record._id.toString(),
        date: record.date,
        person: record.person,
        miles: record.miles,
      })),
    });

  } catch (error) {
    console.error('Fetch error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch records',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
