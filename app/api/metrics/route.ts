import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import { calculateMetrics, calculatePerPersonMetrics, ParsedRow } from '@/lib/csv-validator';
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
    const records = await RunRecord.find({ userId: authResult.user.userId }).lean();

    if (records.length === 0) {
      return NextResponse.json({
        overall: {
          average: 0,
          min: 0,
          max: 0,
          total: 0,
          count: 0,
        },
        perPerson: [],
      });
    }

    // Calculate overall metrics
    const allMiles = records.map(r => r.miles);
    const overallMetrics = calculateMetrics(allMiles);

    // Calculate per-person metrics
    const parsedRecords: ParsedRow[] = records.map(r => ({
      date: r.date,
      person: r.person,
      miles: r.miles,
    }));
    const perPersonMetrics = calculatePerPersonMetrics(parsedRecords);

    return NextResponse.json({
      overall: overallMetrics,
      perPerson: perPersonMetrics,
    });

  } catch (error) {
    console.error('Metrics error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to calculate metrics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
