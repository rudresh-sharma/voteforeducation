import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../src/db/index';
import { stories } from '../../../../src/db/schema';
import { verifyAdminRequest } from '../../../../lib/admin-verify';
import { desc, eq } from 'drizzle-orm';

// Admin GET: Returns all stories sorted by status/createdAt
export async function GET(req: NextRequest) {
  try {
    const isAdmin = await verifyAdminRequest(req);
    if (!isAdmin) {
      return NextResponse.json({ error: 'unauthorized', message: 'Admin access denied.' }, { status: 403 });
    }

    const list = await db.select()
      .from(stories)
      .orderBy(desc(stories.createdAt));

    return NextResponse.json(list);
  } catch (error) {
    console.error('Error fetching admin stories:', error);
    return NextResponse.json({ error: 'failed_to_fetch_stories' }, { status: 500 });
  }
}

// Admin POST: Moderates stories (Approve, Reject, Edit, Delete)
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await verifyAdminRequest(req);
    if (!isAdmin) {
      return NextResponse.json({ error: 'unauthorized', message: 'Admin access denied.' }, { status: 403 });
    }

    const { action, storyId, storyContent, storyName } = await req.json();

    if (!storyId || typeof storyId !== 'number') {
      return NextResponse.json({ error: 'invalid_id', message: 'Story ID is required.' }, { status: 400 });
    }

    if (action === 'approve') {
      await db.update(stories)
        .set({ status: 'approved' })
        .where(eq(stories.id, storyId));
      return NextResponse.json({ success: true, message: 'Story approved.' });
    }

    if (action === 'reject') {
      await db.update(stories)
        .set({ status: 'rejected' })
        .where(eq(stories.id, storyId));
      return NextResponse.json({ success: true, message: 'Story rejected.' });
    }

    if (action === 'delete') {
      await db.delete(stories)
        .where(eq(stories.id, storyId));
      return NextResponse.json({ success: true, message: 'Story deleted.' });
    }

    if (action === 'edit') {
      if (!storyContent || typeof storyContent !== 'string' || storyContent.trim() === '') {
        return NextResponse.json({ error: 'invalid_content', message: 'Story content cannot be empty.' }, { status: 400 });
      }

      await db.update(stories)
        .set({ 
          story: storyContent.trim(),
          name: storyName ? storyName.trim() : null 
        })
        .where(eq(stories.id, storyId));
      return NextResponse.json({ success: true, message: 'Story updated successfully.' });
    }

    return NextResponse.json({ error: 'invalid_action', message: 'Action not supported.' }, { status: 400 });

  } catch (error) {
    console.error('Error moderating story:', error);
    return NextResponse.json({ error: 'moderation_failed', message: 'Failed to complete moderation action.' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
