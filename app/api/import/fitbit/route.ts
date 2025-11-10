import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// POST - Import from Fitbit
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    const body = await req.json();
    const { accessToken, startDate, endDate } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Fitbit access token required' },
        { status: 400 }
      );
    }

    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];

    // Fetch activities from Fitbit API
    const url = `https://api.fitbit.com/1/user/-/activities/list.json?afterDate=${start}&sort=asc&limit=100&offset=0`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Fitbit activities');
    }

    const data = await response.json();
    const activities = data.activities || [];

    // Filter for running activities and convert to our format
    const records = activities
      .filter((activity: any) => 
        activity.activityName?.toLowerCase().includes('run') ||
        activity.activityTypeId === 90009 // Running activity type
      )
      .map((activity: any) => ({
        date: activity.startTime.split('T')[0],
        person: 'Fitbit User',
        miles: activity.distance ? (activity.distance * 0.621371).toFixed(2) : '0' // km to miles
      }))
      .filter((r: any) => parseFloat(r.miles) > 0);

    return NextResponse.json({
      success: true,
      records,
      source: 'fitbit',
      originalName: 'Fitbit Activities',
      metadata: {
        totalActivities: activities.length,
        runActivities: records.length,
        dateRange: {
          start,
          end
        }
      }
    });
  } catch (error: any) {
    console.error('Error importing from Fitbit:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
