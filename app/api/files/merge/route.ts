import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DataFile from '@/models/DataFile';
import RunRecord from '@/models/RunRecord';
import { requireAuth } from '@/lib/auth-middleware';

// POST - Merge multiple files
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
    const { fileIds, newFileName, description, removeDuplicates = true } = body;

    if (!fileIds || fileIds.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 files required for merging' }, 
        { status: 400 }
      );
    }

    // Get all files to merge
    const files = await DataFile.find({ 
      _id: { $in: fileIds }, 
      userId,
      status: 'active' 
    });

    if (files.length !== fileIds.length) {
      return NextResponse.json(
        { error: 'Some files not found or already merged' }, 
        { status: 404 }
      );
    }

    // Get all records from these files
    let records = await RunRecord.find({ 
      fileId: { $in: fileIds }, 
      userId 
    }).lean();

    // Remove duplicates if requested
    if (removeDuplicates) {
      const uniqueRecords = new Map();
      records.forEach(record => {
        const key = `${record.date.toISOString()}-${record.person}-${record.miles}`;
        if (!uniqueRecords.has(key)) {
          uniqueRecords.set(key, record);
        }
      });
      records = Array.from(uniqueRecords.values());
    }

    // Calculate merged metadata
    const dates = records.map(r => new Date(r.date));
    const uniqueRunners = [...new Set(records.map(r => r.person))];
    const totalMiles = records.reduce((sum, r) => sum + r.miles, 0);
    const totalSize = files.reduce((sum, f) => sum + f.fileSize, 0);

    // Create merged file entry
    const mergedFile = await DataFile.create({
      userId,
      filename: newFileName || `merged-${Date.now()}.csv`,
      originalName: `Merged from ${files.length} files`,
      fileSize: totalSize,
      recordCount: records.length,
      source: 'csv',
      status: 'active',
      version: 1,
      metadata: {
        dateRange: {
          start: new Date(Math.min(...dates.map(d => d.getTime()))),
          end: new Date(Math.max(...dates.map(d => d.getTime())))
        },
        totalMiles,
        totalRuns: records.length,
        uniqueRunners
      },
      description: description || `Merged from: ${files.map(f => f.originalName).join(', ')}`
    });

    // Update existing records to point to merged file
    await RunRecord.updateMany(
      { fileId: { $in: fileIds }, userId },
      { $set: { fileId: mergedFile._id.toString() } }
    );

    // Mark original files as merged
    await DataFile.updateMany(
      { _id: { $in: fileIds }, userId },
      { 
        $set: { 
          status: 'merged',
          mergedInto: mergedFile._id.toString()
        } 
      }
    );

    return NextResponse.json({
      success: true,
      mergedFile,
      sourceFiles: files.length,
      totalRecords: records.length,
      duplicatesRemoved: removeDuplicates ? (fileIds.reduce((sum: number, id: string) => {
        const file = files.find(f => f._id.toString() === id);
        return sum + (file?.recordCount || 0);
      }, 0) - records.length) : 0
    });
  } catch (error: any) {
    console.error('Error merging files:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
