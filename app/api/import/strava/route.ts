import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// POST - Import from Strava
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
        { error: 'Strava access token required' },
        { status: 400 }
      );
    }

    // Fetch activities from Strava API
    const after = startDate ? Math.floor(new Date(startDate).getTime() / 1000) : undefined;
    const before = endDate ? Math.floor(new Date(endDate).getTime() / 1000) : undefined;

    let url = 'https://www.strava.com/api/v3/athlete/activities?per_page=200';
    if (after) url += `&after=${after}`;
    if (before) url += `&before=${before}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Strava activities');
    }

    const activities = await response.json();

    // Filter for running activities and convert to our format
    const records = activities
      .filter((activity: any) => activity.type === 'Run')
      .map((activity: any) => ({
        date: activity.start_date_local.split('T')[0],
        person: activity.athlete?.firstname && activity.athlete?.lastname 
          ? `${activity.athlete.firstname} ${activity.athlete.lastname}`
          : 'Strava User',
        miles: (activity.distance * 0.000621371).toFixed(2) // meters to miles
      }));

    return NextResponse.json({
      success: true,
      records,
      source: 'strava',
      originalName: 'Strava Activities',
      metadata: {
        totalActivities: activities.length,
        runActivities: records.length,
        dateRange: {
          start: startDate,
          end: endDate
        }
      }
    });
  } catch (error: any) {
    console.error('Error importing from Strava:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
