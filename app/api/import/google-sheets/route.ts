import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth-middleware';

// POST - Import from Google Sheets
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    const body = await req.json();
    const { spreadsheetUrl, sheetName, apiKey } = body;

    // Extract spreadsheet ID from URL
    const match = spreadsheetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      return NextResponse.json(
        { error: 'Invalid Google Sheets URL' },
        { status: 400 }
      );
    }

    const spreadsheetId = match[1];
    const range = sheetName || 'Sheet1';

    // Fetch data from Google Sheets API
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?key=${apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch Google Sheets data');
    }

    const data = await response.json();
    const values = data.values;

    if (!values || values.length === 0) {
      return NextResponse.json(
        { error: 'No data found in spreadsheet' },
        { status: 404 }
      );
    }

    // Parse data (assuming first row is headers)
    const headers = values[0].map((h: string) => h.toLowerCase().trim());
    const dateIndex = headers.findIndex((h: string) => h.includes('date'));
    const personIndex = headers.findIndex((h: string) => h.includes('person') || h.includes('name'));
    const milesIndex = headers.findIndex((h: string) => h.includes('mile') || h.includes('distance'));

    if (dateIndex === -1 || personIndex === -1 || milesIndex === -1) {
      return NextResponse.json(
        { error: 'Could not find required columns (date, person, miles)' },
        { status: 400 }
      );
    }

    const records = values.slice(1).map((row: any[]) => ({
      date: row[dateIndex],
      person: row[personIndex],
      miles: parseFloat(row[milesIndex])
    })).filter((r: any) => r.date && r.person && !isNaN(r.miles));

    return NextResponse.json({
      success: true,
      records,
      source: 'google_sheets',
      originalName: `Google Sheets: ${sheetName || 'Sheet1'}`,
      metadata: {
        spreadsheetId,
        sheetName: range,
        rowCount: records.length
      }
    });
  } catch (error: any) {
    console.error('Error importing from Google Sheets:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
