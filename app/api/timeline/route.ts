import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../src/db/index';
import { timelineEvents } from '../../../src/db/schema';
import { asc, desc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const list = await db.select()
      .from(timelineEvents)
      .orderBy(desc(timelineEvents.date)); // descending dates so latest is on top!

    return NextResponse.json(list);
  } catch (error) {
    console.error('Error fetching timeline events:', error);
    return NextResponse.json({ error: 'Failed to load timeline events' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
