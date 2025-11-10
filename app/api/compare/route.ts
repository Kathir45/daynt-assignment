import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import { requireAuth } from '@/lib/auth-middleware';

// Helper: Calculate percentage change
function calculateGrowth(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

// Helper: Calculate date ranges
function getDateRanges(period: string) {
  const now = new Date();
  const ranges: any = {};

  switch (period) {
    case 'week':
      // This week
      const thisWeekStart = new Date(now);
      thisWeekStart.setDate(now.getDate() - now.getDay());
      thisWeekStart.setHours(0, 0, 0, 0);
      
      const thisWeekEnd = new Date(thisWeekStart);
      thisWeekEnd.setDate(thisWeekStart.getDate() + 7);
      
      // Last week
      const lastWeekStart = new Date(thisWeekStart);
      lastWeekStart.setDate(thisWeekStart.getDate() - 7);
      
      const lastWeekEnd = new Date(thisWeekStart);
      
      ranges.current = { start: thisWeekStart, end: thisWeekEnd, label: 'This Week' };
      ranges.previous = { start: lastWeekStart, end: lastWeekEnd, label: 'Last Week' };
      break;

    case 'month':
      // This month
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      // Last month
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      
      ranges.current = { start: thisMonthStart, end: thisMonthEnd, label: 'This Month' };
      ranges.previous = { start: lastMonthStart, end: lastMonthEnd, label: 'Last Month' };
      break;

    case 'year':
      // This year
      const thisYearStart = new Date(now.getFullYear(), 0, 1);
      const thisYearEnd = new Date(now.getFullYear(), 11, 31);
      
      // Last year
      const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
      const lastYearEnd = new Date(now.getFullYear() - 1, 11, 31);
      
      ranges.current = { start: thisYearStart, end: thisYearEnd, label: `${now.getFullYear()}` };
      ranges.previous = { start: lastYearStart, end: lastYearEnd, label: `${now.getFullYear() - 1}` };
      break;

    default:
      // Last 30 days vs previous 30 days
      const last30End = new Date();
      const last30Start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const prev30End = new Date(last30Start);
      const prev30Start = new Date(prev30End.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      ranges.current = { start: last30Start, end: last30End, label: 'Last 30 Days' };
      ranges.previous = { start: prev30Start, end: prev30End, label: 'Previous 30 Days' };
  }

  return ranges;
}

// Helper: Aggregate stats for a period
async function getStatsForPeriod(userId: string, startDate: Date, endDate: Date) {
  const records = await RunRecord.find({
    userId,
    date: { $gte: startDate, $lte: endDate }
  }).lean();

  const totalMiles = records.reduce((sum, r) => sum + r.miles, 0);
  const totalRuns = records.length;
  const avgMiles = totalRuns > 0 ? totalMiles / totalRuns : 0;
  const maxMiles = totalRuns > 0 ? Math.max(...records.map(r => r.miles)) : 0;
  const minMiles = totalRuns > 0 ? Math.min(...records.map(r => r.miles)) : 0;

  // Calculate days with runs
  const uniqueDays = new Set(records.map(r => new Date(r.date).toDateString())).size;
  
  // Calculate consistency (runs per week)
  const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const weeks = daysDiff / 7;
  const runsPerWeek = weeks > 0 ? totalRuns / weeks : 0;

  return {
    totalMiles: parseFloat(totalMiles.toFixed(2)),
    totalRuns,
    avgMiles: parseFloat(avgMiles.toFixed(2)),
    maxMiles: parseFloat(maxMiles.toFixed(2)),
    minMiles: parseFloat(minMiles.toFixed(2)),
    activeDays: uniqueDays,
    runsPerWeek: parseFloat(runsPerWeek.toFixed(2)),
    records
  };
}

// Helper: Compare two runners
async function compareRunners(userId: string, runner1: string, runner2: string, startDate?: Date, endDate?: Date) {
  const filter: any = { userId };
  if (startDate && endDate) {
    filter.date = { $gte: startDate, $lte: endDate };
  }

  const allRecords = await RunRecord.find(filter).lean();
  
  const runner1Records = allRecords.filter(r => r.person === runner1);
  const runner2Records = allRecords.filter(r => r.person === runner2);

  const calculateRunnerStats = (records: any[]) => {
    const totalMiles = records.reduce((sum, r) => sum + r.miles, 0);
    const totalRuns = records.length;
    const avgMiles = totalRuns > 0 ? totalMiles / totalRuns : 0;
    const maxMiles = totalRuns > 0 ? Math.max(...records.map(r => r.miles)) : 0;
    
    return {
      totalMiles: parseFloat(totalMiles.toFixed(2)),
      totalRuns,
      avgMiles: parseFloat(avgMiles.toFixed(2)),
      maxMiles: parseFloat(maxMiles.toFixed(2))
    };
  };

  const stats1 = calculateRunnerStats(runner1Records);
  const stats2 = calculateRunnerStats(runner2Records);

  return {
    runner1: { name: runner1, ...stats1 },
    runner2: { name: runner2, ...stats2 },
    comparison: {
      milesDifference: parseFloat((stats1.totalMiles - stats2.totalMiles).toFixed(2)),
      runsDifference: stats1.totalRuns - stats2.totalRuns,
      avgDifference: parseFloat((stats1.avgMiles - stats2.avgMiles).toFixed(2)),
      leader: stats1.totalMiles > stats2.totalMiles ? runner1 : 
              stats1.totalMiles < stats2.totalMiles ? runner2 : 'Tie'
    }
  };
}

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
    const type = searchParams.get('type') || 'period'; // period, runners, benchmark
    const period = searchParams.get('period') || '30days'; // week, month, year, 30days

    await connectDB();

    if (type === 'period') {
      // Time period comparison
      const ranges = getDateRanges(period);
      
      const currentStats = await getStatsForPeriod(userId, ranges.current.start, ranges.current.end);
      const previousStats = await getStatsForPeriod(userId, ranges.previous.start, ranges.previous.end);

      // Calculate growth metrics
      const growth = {
        totalMiles: calculateGrowth(currentStats.totalMiles, previousStats.totalMiles),
        totalRuns: calculateGrowth(currentStats.totalRuns, previousStats.totalRuns),
        avgMiles: calculateGrowth(currentStats.avgMiles, previousStats.avgMiles),
        activeDays: calculateGrowth(currentStats.activeDays, previousStats.activeDays),
        runsPerWeek: calculateGrowth(currentStats.runsPerWeek, previousStats.runsPerWeek)
      };

      // Format growth values
      Object.keys(growth).forEach(key => {
        growth[key as keyof typeof growth] = parseFloat(growth[key as keyof typeof growth].toFixed(1));
      });

      return NextResponse.json({
        type: 'period',
        current: {
          label: ranges.current.label,
          stats: currentStats
        },
        previous: {
          label: ranges.previous.label,
          stats: previousStats
        },
        growth,
        insights: {
          trend: growth.totalMiles > 10 ? 'significant_improvement' :
                 growth.totalMiles > 0 ? 'improving' :
                 growth.totalMiles < -10 ? 'significant_decline' : 'stable',
          message: growth.totalMiles > 0 
            ? `Great job! You've increased your mileage by ${growth.totalMiles.toFixed(1)}%`
            : growth.totalMiles < 0
            ? `Your mileage decreased by ${Math.abs(growth.totalMiles).toFixed(1)}%`
            : 'Your performance is consistent'
        }
      });

    } else if (type === 'runners') {
      // Runner vs Runner comparison
      const runner1 = searchParams.get('runner1');
      const runner2 = searchParams.get('runner2');

      if (!runner1 || !runner2) {
        return NextResponse.json(
          { error: 'Both runner1 and runner2 parameters required' },
          { status: 400 }
        );
      }

      const comparison = await compareRunners(userId, runner1, runner2);
      
      return NextResponse.json({
        type: 'runners',
        ...comparison
      });

    } else if (type === 'benchmark') {
      // Benchmark against overall averages
      const allRecords = await RunRecord.find({ userId }).lean();
      
      const overallTotal = allRecords.reduce((sum, r) => sum + r.miles, 0);
      const overallAvg = allRecords.length > 0 ? overallTotal / allRecords.length : 0;
      
      const ranges = getDateRanges(period);
      const currentStats = await getStatsForPeriod(userId, ranges.current.start, ranges.current.end);
      
      const benchmark = {
        yourAverage: currentStats.avgMiles,
        overallAverage: parseFloat(overallAvg.toFixed(2)),
        difference: parseFloat((currentStats.avgMiles - overallAvg).toFixed(2)),
        percentageDiff: calculateGrowth(currentStats.avgMiles, overallAvg),
        performance: currentStats.avgMiles > overallAvg ? 'above' : 
                    currentStats.avgMiles < overallAvg ? 'below' : 'equal'
      };

      return NextResponse.json({
        type: 'benchmark',
        period: ranges.current.label,
        benchmark,
        message: benchmark.performance === 'above'
          ? `You're running ${benchmark.percentageDiff.toFixed(1)}% above your overall average!`
          : benchmark.performance === 'below'
          ? `You're ${Math.abs(benchmark.percentageDiff).toFixed(1)}% below your overall average`
          : "You're matching your overall average"
      });
    }

    return NextResponse.json({ error: 'Invalid comparison type' }, { status: 400 });

  } catch (error) {
    console.error('Comparison Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comparison data' },
      { status: 500 }
    );
  }
}
