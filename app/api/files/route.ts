import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DataFile from '@/models/DataFile';
import RunRecord from '@/models/RunRecord';
import Backup from '@/models/Backup';
import Goal from '@/models/Goal';
import Achievement from '@/models/Achievement';
import { requireAuth } from '@/lib/auth-middleware';

// GET - List all files with filters
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'active';
    const source = searchParams.get('source');
    const limit = parseInt(searchParams.get('limit') || '50');

    const query: any = { userId };
    if (status !== 'all') {
      query.status = status;
    }
    if (source) {
      query.source = source;
    }

    const files = await DataFile.find(query)
      .sort({ uploadedAt: -1 })
      .limit(limit)
      .lean();

    // Get total stats
    const stats = {
      total: files.length,
      active: files.filter(f => f.status === 'active').length,
      archived: files.filter(f => f.status === 'archived').length,
      totalRecords: files.reduce((sum, f) => sum + (f.recordCount || 0), 0),
      totalSize: files.reduce((sum, f) => sum + (f.fileSize || 0), 0),
      bySources: {
        csv: files.filter(f => f.source === 'csv').length,
        google_sheets: files.filter(f => f.source === 'google_sheets').length,
        strava: files.filter(f => f.source === 'strava').length,
        fitbit: files.filter(f => f.source === 'fitbit').length,
        manual: files.filter(f => f.source === 'manual').length,
      }
    };

    return NextResponse.json({ files, stats });
  } catch (error: any) {
    console.error('Error fetching files:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Upload/Create new file entry
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    await connectDB();

    const body = await req.json();
    const { 
      filename, 
      originalName, 
      fileSize, 
      records, 
      source = 'csv',
      tags,
      description 
    } = body;

    // Calculate metadata
    const dates = records.map((r: any) => new Date(r.date));
    const uniqueRunners = [...new Set(records.map((r: any) => r.person))];
    const totalMiles = records.reduce((sum: number, r: any) => sum + r.miles, 0);

    // Create file entry
    const dataFile = await DataFile.create({
      userId,
      filename,
      originalName,
      fileSize,
      recordCount: records.length,
      source,
      status: 'active',
      version: 1,
      metadata: {
        dateRange: {
          start: new Date(Math.min(...dates)),
          end: new Date(Math.max(...dates))
        },
        totalMiles,
        totalRuns: records.length,
        uniqueRunners
      },
      tags,
      description
    });

    // Create run records with file reference
    const recordsWithFileId = records.map((record: any) => ({
      ...record,
      userId,
      fileId: dataFile._id.toString(),
      source,
      date: new Date(record.date)
    }));

    await RunRecord.insertMany(recordsWithFileId);

    return NextResponse.json({ 
      success: true, 
      file: dataFile,
      recordsCreated: recordsWithFileId.length
    });
  } catch (error: any) {
    console.error('Error creating file:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - Update file (archive, tag, describe)
export async function PUT(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    await connectDB();

    const body = await req.json();
    const { fileId, status, tags, description } = body;

    const file = await DataFile.findOne({ _id: fileId, userId });
    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Update fields
    if (status) file.status = status;
    if (tags !== undefined) file.tags = tags;
    if (description !== undefined) file.description = description;

    await file.save();

    return NextResponse.json({ success: true, file });
  } catch (error: any) {
    console.error('Error updating file:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - Delete file and associated records
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 });
    }

    const file = await DataFile.findOne({ _id: fileId, userId });
    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Delete associated records
    const deleteResult = await RunRecord.deleteMany({ fileId, userId });

    // Mark file as deleted
    file.status = 'deleted';
    await file.save();

    return NextResponse.json({ 
      success: true, 
      recordsDeleted: deleteResult.deletedCount 
    });
  } catch (error: any) {
    console.error('Error deleting file:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
