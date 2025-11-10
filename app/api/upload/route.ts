import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import connectDB from '@/lib/mongodb';
import RunRecord from '@/models/RunRecord';
import { validateCSVHeaders, validateAndParseCSV, CSVRow } from '@/lib/csv-validator';
import { requireAuth } from '@/lib/auth-middleware';

export async function POST(request: NextRequest) {
  // Authenticate user
  console.log('Upload API - Authorization header:', request.headers.get('authorization'));
  const authResult = requireAuth(request);
  console.log('Upload API - Auth result:', authResult);
  
  if ('error' in authResult) {
    console.log('Upload API - Authentication failed:', authResult.error);
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  console.log('Upload API - User authenticated:', authResult.user.userId);

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Check file type
    if (!file.name.endsWith('.csv')) {
      return NextResponse.json(
        { error: 'File must be a CSV file' },
        { status: 400 }
      );
    }

    // Read file content
    const text = await file.text();

    // Parse CSV
    const parseResult = Papa.parse<CSVRow>(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.toLowerCase().trim(),
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { 
          error: 'CSV parsing failed',
          details: parseResult.errors.map(e => e.message),
        },
        { status: 400 }
      );
    }

    // Validate headers
    const headers = Object.keys(parseResult.data[0] || {});
    const headerValidation = validateCSVHeaders(headers);
    
    if (!headerValidation.isValid) {
      return NextResponse.json(
        { error: headerValidation.message },
        { status: 400 }
      );
    }

    // Validate and parse data
    const validation = validateAndParseCSV(parseResult.data);

    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: 'CSV validation failed',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    // Connect to database and save records
    await connectDB();

    // Clear existing data for this user
    await RunRecord.deleteMany({ userId: authResult.user.userId });

    // Add userId to each record
    const recordsWithUserId = validation.data.map(record => ({
      ...record,
      userId: authResult.user.userId,
    }));

    // Insert new records
    const records = await RunRecord.insertMany(recordsWithUserId);

    return NextResponse.json({
      message: 'CSV uploaded successfully',
      recordCount: records.length,
      records: records,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process CSV file',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
