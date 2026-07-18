import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../src/db/index';
import { timelineEvents } from '../../../../src/db/schema';
import { verifyAdminRequest } from '../../../../lib/admin-verify';
import { eq } from 'drizzle-orm';

// Admin POST: Timeline CRUD actions
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await verifyAdminRequest(req);
    if (!isAdmin) {
      return NextResponse.json({ error: 'unauthorized', message: 'Admin access denied.' }, { status: 403 });
    }

    const body = await req.json();
    const { action, eventId, title, date, description, sourceLink, tags } = body;

    if (action === 'create') {
      if (!title || !date || !description) {
        return NextResponse.json({ error: 'missing_fields', message: 'Title, Date, and Description are required.' }, { status: 400 });
      }

      const inserted = await db.insert(timelineEvents).values({
        title: title.trim(),
        date: date.trim(),
        description: description.trim(),
        sourceLink: sourceLink ? sourceLink.trim() : null,
        tags: tags ? tags.trim() : null,
      }).returning();

      return NextResponse.json({ success: true, event: inserted[0], message: 'Timeline event created successfully.' });
    }

    if (action === 'edit') {
      if (!eventId || typeof eventId !== 'number') {
        return NextResponse.json({ error: 'invalid_id', message: 'Event ID is required.' }, { status: 400 });
      }

      if (!title || !date || !description) {
        return NextResponse.json({ error: 'missing_fields', message: 'Title, Date, and Description are required.' }, { status: 400 });
      }

      const updated = await db.update(timelineEvents)
        .set({
          title: title.trim(),
          date: date.trim(),
          description: description.trim(),
          sourceLink: sourceLink ? sourceLink.trim() : null,
          tags: tags ? tags.trim() : null,
        })
        .where(eq(timelineEvents.id, eventId))
        .returning();

      return NextResponse.json({ success: true, event: updated[0], message: 'Timeline event updated successfully.' });
    }

    if (action === 'delete') {
      if (!eventId || typeof eventId !== 'number') {
        return NextResponse.json({ error: 'invalid_id', message: 'Event ID is required.' }, { status: 400 });
      }

      await db.delete(timelineEvents)
        .where(eq(timelineEvents.id, eventId));

      return NextResponse.json({ success: true, message: 'Timeline event deleted successfully.' });
    }

    return NextResponse.json({ error: 'invalid_action', message: 'Action not supported.' }, { status: 400 });

  } catch (error) {
    console.error('Error managing timeline event:', error);
    return NextResponse.json({ error: 'timeline_failed', message: 'Failed to execute timeline action.' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
