import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../src/db/index';
import { stories } from '../../../src/db/schema';
import { desc, eq } from 'drizzle-orm';

// Public GET: Fetches approved stories for display
export async function GET(req: NextRequest) {
  try {
    const list = await db.select()
      .from(stories)
      .where(eq(stories.status, 'approved'))
      .orderBy(desc(stories.createdAt))
      .limit(30);

    return NextResponse.json(list);
  } catch (error) {
    console.error('Error fetching stories:', error);
    return NextResponse.json({ error: 'Failed to load stories' }, { status: 500 });
  }
}

// Public POST: Submits a story for moderation (sets status to 'pending')
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, story, isAnonymous } = body;

    if (!story || typeof story !== 'string' || story.trim().length === 0) {
      return NextResponse.json({ error: 'invalid_story', message: 'Story content is required.' }, { status: 400 });
    }

    if (story.length > 2000) {
      return NextResponse.json({ error: 'invalid_story', message: 'Story must be under 2000 characters.' }, { status: 400 });
    }

    const inserted = await db.insert(stories).values({
      name: isAnonymous ? null : (name?.trim() || 'Anonymous Student'),
      story: story.trim(),
      isAnonymous: !!isAnonymous,
      status: 'pending', // Requires admin moderation
    }).returning();

    return NextResponse.json({ success: true, story: inserted[0] });

  } catch (error) {
    console.error('Error submitting story:', error);
    return NextResponse.json({ error: 'server_error', message: 'Failed to submit story. Please try again.' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
