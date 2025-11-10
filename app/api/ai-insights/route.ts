import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import { requireAuth } from '@/lib/auth-middleware';

// Helper: Linear Regression for trend prediction
function linearRegression(xValues: number[], yValues: number[]) {
  const n = xValues.length;
  const sumX = xValues.reduce((a, b) => a + b, 0);
  const sumY = yValues.reduce((a, b) => a + b, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
  const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept };
}

// Helper: Calculate moving average
function movingAverage(data: number[], windowSize: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    const avg = window.reduce((a, b) => a + b, 0) / window.length;
    result.push(avg);
  }
  return result;
}

// Helper: Detect anomalies using standard deviation
function detectAnomalies(data: number[], threshold: number = 2) {
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
  const stdDev = Math.sqrt(variance);
  
  return data.map((val, idx) => ({
    index: idx,
    value: val,
    isAnomaly: Math.abs(val - mean) > threshold * stdDev,
    zScore: (val - mean) / stdDev
  }));
}

// Helper: Find day of week patterns
function analyzeDayPatterns(records: any[]) {
  const dayTotals: { [key: string]: { miles: number; count: number } } = {
    Sunday: { miles: 0, count: 0 },
    Monday: { miles: 0, count: 0 },
    Tuesday: { miles: 0, count: 0 },
    Wednesday: { miles: 0, count: 0 },
    Thursday: { miles: 0, count: 0 },
    Friday: { miles: 0, count: 0 },
    Saturday: { miles: 0, count: 0 }
  };
  
  records.forEach(record => {
    const date = new Date(record.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    dayTotals[dayName].miles += record.miles;
    dayTotals[dayName].count += 1;
  });
  
  const dayAverages = Object.entries(dayTotals).map(([day, data]) => ({
    day,
    averageMiles: data.count > 0 ? data.miles / data.count : 0,
    runCount: data.count
  }));
  
  return dayAverages.sort((a, b) => b.averageMiles - a.averageMiles);
}

// Helper: Predict next week's performance
function predictNextWeek(historicalData: { date: Date; miles: number }[]) {
  if (historicalData.length < 7) {
    return null;
  }
  
  // Use last 30 days for prediction
  const recentData = historicalData.slice(-30);
  const xValues = recentData.map((_, idx) => idx);
  const yValues = recentData.map(d => d.miles);
  
  const { slope, intercept } = linearRegression(xValues, yValues);
  
  // Predict next 7 days
  const predictions = [];
  for (let i = 1; i <= 7; i++) {
    const predictedMiles = slope * (recentData.length + i) + intercept;
    predictions.push({
      dayOffset: i,
      predictedMiles: Math.max(0, parseFloat(predictedMiles.toFixed(2))),
      confidence: slope > 0 ? 'improving' : slope < 0 ? 'declining' : 'stable'
    });
  }
  
  return {
    predictions,
    trend: slope > 0.1 ? 'upward' : slope < -0.1 ? 'downward' : 'stable',
    weeklyEstimate: parseFloat((predictions.reduce((sum, p) => sum + p.predictedMiles, 0)).toFixed(2))
  };
}

// Helper: Generate recommendations
function generateRecommendations(
  records: any[],
  dayPatterns: any[],
  anomalies: any[],
  trend: string
) {
  const recommendations: string[] = [];
  
  // Check for consistency
  const last7Days = records.slice(-7);
  if (last7Days.length < 7) {
    recommendations.push("Try to run more consistently. Aim for at least 3-4 runs per week.");
  }
  
  // Best day suggestion
  const bestDay = dayPatterns[0];
  if (bestDay && bestDay.averageMiles > 0) {
    recommendations.push(`You perform best on ${bestDay.day}s! Consider scheduling longer runs on this day.`);
  }
  
  // Trend-based advice
  if (trend === 'downward') {
    recommendations.push("Your performance is declining. Consider adding rest days or cross-training to avoid burnout.");
  } else if (trend === 'upward') {
    recommendations.push("Great progress! Keep up the momentum but don't forget to include recovery days.");
  }
  
  // Low activity days
  const lowDays = dayPatterns.filter(d => d.runCount === 0);
  if (lowDays.length > 0) {
    recommendations.push(`You rarely run on ${lowDays.map(d => d.day).join(', ')}. These could be good days for easy recovery runs.`);
  }
  
  // Recent anomalies
  const recentAnomalies = anomalies.filter(a => a.isAnomaly && a.index >= records.length - 14);
  if (recentAnomalies.length > 0) {
    const highAnomalies = recentAnomalies.filter(a => a.zScore > 2);
    if (highAnomalies.length > 0) {
      recommendations.push("You've had some unusually high-mileage days recently. Make sure to balance with adequate rest.");
    }
  }
  
  // Weekly mileage advice
  const totalMiles = records.reduce((sum, r) => sum + r.miles, 0);
  const avgWeeklyMiles = (totalMiles / records.length) * 7;
  
  if (avgWeeklyMiles < 10) {
    recommendations.push("Consider gradually increasing your weekly mileage for better fitness gains.");
  } else if (avgWeeklyMiles > 50) {
    recommendations.push("High weekly mileage detected! Ensure proper nutrition, hydration, and recovery.");
  }
  
  return recommendations;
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

    await connectDB();

    // Fetch all user records
    const records = await RunRecord.find({ userId })
      .sort({ date: 1 })
      .lean();

    if (records.length === 0) {
      return NextResponse.json({
        message: "Not enough data for AI insights. Upload more running data!",
        insights: null
      });
    }

    // Prepare data
    const historicalData = records.map(r => ({
      date: new Date(r.date),
      miles: r.miles
    }));

    const milesData = records.map(r => r.miles);

    // 1. Trend Analysis
    const xValues = records.map((_, idx) => idx);
    const { slope, intercept } = linearRegression(xValues, milesData);
    const trendDirection = slope > 0.05 ? 'upward' : slope < -0.05 ? 'downward' : 'stable';
    
    // 2. Moving Average (7-day)
    const smoothedData = movingAverage(milesData, 7);

    // 3. Pattern Recognition
    const dayPatterns = analyzeDayPatterns(records);

    // 4. Anomaly Detection
    const anomalyAnalysis = detectAnomalies(milesData);
    const anomalies = anomalyAnalysis.filter(a => a.isAnomaly).map(a => ({
      date: records[a.index].date,
      miles: a.value,
      zScore: parseFloat(a.zScore.toFixed(2)),
      type: a.zScore > 0 ? 'unusually_high' : 'unusually_low'
    }));

    // 5. Future Predictions
    const prediction = predictNextWeek(historicalData);

    // 6. Performance Metrics
    const totalMiles = milesData.reduce((a, b) => a + b, 0);
    const avgMiles = totalMiles / records.length;
    const maxMiles = Math.max(...milesData);
    const minMiles = Math.min(...milesData);

    // Calculate streak
    let currentStreak = 0;
    const today = new Date();
    const sortedDates = records.map(r => new Date(r.date)).sort((a, b) => b.getTime() - a.getTime());
    
    for (let i = 0; i < sortedDates.length; i++) {
      const daysDiff = Math.floor((today.getTime() - sortedDates[i].getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff === i) {
        currentStreak++;
      } else {
        break;
      }
    }

    // 7. Generate AI Recommendations
    const recommendations = generateRecommendations(records, dayPatterns, anomalyAnalysis, trendDirection);

    // 8. Weekly Pattern Strength
    const weekendMiles = records.filter(r => {
      const day = new Date(r.date).getDay();
      return day === 0 || day === 6;
    }).reduce((sum, r) => sum + r.miles, 0);
    
    const weekdayMiles = totalMiles - weekendMiles;
    const weekendPercentage = (weekendMiles / totalMiles) * 100;

    const insights = {
      summary: {
        totalRuns: records.length,
        totalMiles: parseFloat(totalMiles.toFixed(2)),
        averageMiles: parseFloat(avgMiles.toFixed(2)),
        maxMiles: parseFloat(maxMiles.toFixed(2)),
        minMiles: parseFloat(minMiles.toFixed(2)),
        currentStreak: currentStreak
      },
      trend: {
        direction: trendDirection,
        slope: parseFloat(slope.toFixed(4)),
        message: slope > 0 
          ? `You're improving! Your mileage is increasing by ~${(slope * 7).toFixed(2)} miles per week.`
          : slope < 0 
          ? `Your mileage is decreasing by ~${Math.abs(slope * 7).toFixed(2)} miles per week.`
          : "Your performance is stable."
      },
      patterns: {
        bestDay: dayPatterns[0],
        worstDay: dayPatterns[dayPatterns.length - 1],
        allDays: dayPatterns,
        weekendVsWeekday: {
          weekendPercentage: parseFloat(weekendPercentage.toFixed(1)),
          pattern: weekendPercentage > 60 ? 'weekend_warrior' : weekendPercentage < 40 ? 'weekday_focused' : 'balanced'
        }
      },
      anomalies: {
        detected: anomalies.length,
        recent: anomalies.slice(-5),
        message: anomalies.length > 0 
          ? `Found ${anomalies.length} unusual activities in your running history.`
          : "Your running pattern is consistent!"
      },
      predictions: prediction || {
        message: "Need more data for predictions. Upload at least 7 days of running data."
      },
      recommendations,
      insights: [
        dayPatterns[0].averageMiles > 0 
          ? `💪 You run ${dayPatterns[0].averageMiles.toFixed(1)} miles on average on ${dayPatterns[0].day}s - your best day!`
          : null,
        currentStreak > 3 
          ? `🔥 Amazing ${currentStreak}-day streak! Keep it up!`
          : null,
        weekendPercentage > 60 
          ? "📅 You're a weekend warrior! 60% of your miles are on weekends."
          : null,
        trendDirection === 'upward' 
          ? "📈 Your performance trend is upward - you're getting stronger!"
          : null
      ].filter(Boolean)
    };

    return NextResponse.json({ insights });

  } catch (error) {
    console.error('AI Insights Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
