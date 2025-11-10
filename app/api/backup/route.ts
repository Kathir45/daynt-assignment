import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Backup from '@/models/Backup';
import DataFile from '@/models/DataFile';
import RunRecord from '@/models/RunRecord';
import Goal from '@/models/Goal';
import Achievement from '@/models/Achievement';
import { requireAuth } from '@/lib/auth-middleware';

// GET - List all backups
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req);
    if (authResult instanceof NextResponse) return authResult;
    if ('error' in authResult) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }
    const { userId } = authResult.user;

    await connectDB();

    const backups = await Backup.find({ userId, status: { $ne: 'deleted' } })
      .select('-dataSnapshot') // Don't return full data snapshot in list
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ backups });
  } catch (error: any) {
    console.error('Error fetching backups:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Create new backup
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
    const { backupName, description } = body;

    // Get all user data
    const files = await DataFile.find({ userId }).lean();
    const records = await RunRecord.find({ userId }).lean();
    const goals = await Goal.find({ userId }).lean();
    const achievements = await Achievement.find({ userId }).lean();

    const totalSize = files.reduce((sum, f) => sum + (f.fileSize || 0), 0);

    // Create backup
    const backup = await Backup.create({
      userId,
      backupName: backupName || `Backup ${new Date().toLocaleDateString()}`,
      fileCount: files.length,
      totalRecords: records.length,
      totalSize,
      dataSnapshot: {
        files: files.map(f => ({ ...f, _id: (f._id as any).toString() })),
        records: records.map(r => ({ ...r, _id: r._id.toString() })),
        goals: goals.map(g => ({ ...g, _id: g._id.toString() })),
        achievements: achievements.map(a => ({ ...a, _id: (a._id as any).toString() }))
      },
      status: 'active',
      description
    });

    return NextResponse.json({
      success: true,
      backup: {
        ...backup.toObject(),
        dataSnapshot: undefined // Don't return in response
      }
    });
  } catch (error: any) {
    console.error('Error creating backup:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - Restore backup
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
    const { backupId, mode = 'replace' } = body; // 'replace' or 'merge'

    const backup = await Backup.findOne({ _id: backupId, userId });
    if (!backup) {
      return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
    }

    if (mode === 'replace') {
      // Delete existing data
      await Promise.all([
        DataFile.deleteMany({ userId }),
        RunRecord.deleteMany({ userId }),
        Goal.deleteMany({ userId }),
        Achievement.deleteMany({ userId })
      ]);
    }

    // Restore data
    const { files, records, goals, achievements } = backup.dataSnapshot;

    if (files?.length) {
      await DataFile.insertMany(files.map((f: any) => {
        const { _id, ...rest } = f;
        return rest;
      }));
    }

    if (records?.length) {
      await RunRecord.insertMany(records.map((r: any) => {
        const { _id, ...rest } = r;
        return rest;
      }));
    }

    if (goals?.length) {
      await Goal.insertMany(goals.map((g: any) => {
        const { _id, ...rest } = g;
        return rest;
      }));
    }

    if (achievements?.length) {
      await Achievement.insertMany(achievements.map((a: any) => {
        const { _id, ...rest } = a;
        return rest;
      }));
    }

    // Mark backup as restored
    backup.status = 'restored';
    backup.restoredAt = new Date();
    await backup.save();

    return NextResponse.json({
      success: true,
      restored: {
        files: files?.length || 0,
        records: records?.length || 0,
        goals: goals?.length || 0,
        achievements: achievements?.length || 0
      }
    });
  } catch (error: any) {
    console.error('Error restoring backup:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - Delete backup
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
    const backupId = searchParams.get('backupId');

    if (!backupId) {
      return NextResponse.json({ error: 'Backup ID required' }, { status: 400 });
    }

    const backup = await Backup.findOne({ _id: backupId, userId });
    if (!backup) {
      return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
    }

    backup.status = 'deleted';
    await backup.save();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting backup:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
