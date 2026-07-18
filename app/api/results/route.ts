import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../src/db/index';
import { voteCounters } from '../../../src/db/schema';

// In-memory cache for aggregated vote totals
let cachedResults: any = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 5000; // Cache results for 5 seconds

export async function GET(req: NextRequest) {
  try {
    const now = Date.now();
    
    // Serve from cache if fresh to shield the database during viral traffic spikes
    if (cachedResults && (now - lastCacheTime < CACHE_TTL_MS)) {
      return NextResponse.json(cachedResults, {
        headers: {
          'Cache-Control': 'public, max-age=5, stale-while-revalidate=15',
        },
      });
    }

    // Fetch the counters
    const rows = await db.select().from(voteCounters);
    
    // Build counts dictionary
    const counts: Record<string, number> = {
      yes: 0,
      no: 0,
      undecided: 0,
    };

    rows.forEach(row => {
      if (counts[row.choice] !== undefined) {
        counts[row.choice] = row.count;
      }
    });

    const total = counts.yes + counts.no + counts.undecided;
    const percentages = {
      yes: total > 0 ? Math.round((counts.yes / total) * 100) : 0,
      no: total > 0 ? Math.round((counts.no / total) * 100) : 0,
      undecided: total > 0 ? Math.round((counts.undecided / total) * 100) : 0,
    };

    // Calculate milestones (e.g., next targets)
    const milestoneTarget = total < 10000 ? 10000 : 
                            total < 50000 ? 50000 : 
                            total < 100000 ? 100000 : 
                            total < 500000 ? 500000 : 1000000;

    const data = {
      counts,
      total,
      percentages,
      milestone: {
        target: milestoneTarget,
        progress: Math.min(Math.round((total / milestoneTarget) * 100), 100),
      },
      lastUpdated: new Date().toISOString()
    };

    // Update Cache
    cachedResults = data;
    lastCacheTime = now;

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, max-age=5, stale-while-revalidate=15',
      },
    });

  } catch (error) {
    console.error('Error fetching live results:', error);
    return NextResponse.json({ error: 'Database read failed' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
