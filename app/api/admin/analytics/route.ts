import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../src/db/index';
import { votes, stories, voteCounters } from '../../../../src/db/schema';
import { verifyAdminRequest } from '../../../../lib/admin-verify';
import { count, eq, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    // Verify admin authority
    const isAdmin = await verifyAdminRequest(req);
    if (!isAdmin) {
      return NextResponse.json({ error: 'unauthorized', message: 'Admin access denied.' }, { status: 403 });
    }

    // 1. Get Live Counters (Yes, No, Undecided)
    const countersList = await db.select().from(voteCounters);
    const votesByChoice: Record<string, number> = { yes: 0, no: 0, undecided: 0 };
    let totalVotes = 0;
    countersList.forEach(row => {
      if (votesByChoice[row.choice] !== undefined) {
        votesByChoice[row.choice] = row.count;
        totalVotes += row.count;
      }
    });

    // 2. Voting Trends (grouped by day, last 14 days)
    // Format timestamp as Date String for grouping
    const trendsResult = await db.select({
      day: sql<string>`TO_CHAR(${votes.createdAt}, 'YYYY-MM-DD')`,
      count: sql<number>`CAST(count(${votes.id}) AS integer)`
    })
    .from(votes)
    .groupBy(sql`TO_CHAR(${votes.createdAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`TO_CHAR(${votes.createdAt}, 'YYYY-MM-DD') ASC`)
    .limit(14);

    // 3. Duplicate Fingerprint Anomalies (Detect potential ballot stuffing)
    const duplicateFingerprints = await db.select({
      deviceFingerprint: votes.deviceFingerprint,
      voteCount: sql<number>`CAST(count(${votes.id}) AS integer)`
    })
    .from(votes)
    .groupBy(votes.deviceFingerprint)
    .having(sql`count(${votes.id}) > 1`)
    .orderBy(sql`count(${votes.id}) DESC`)
    .limit(20);

    // 4. Duplicate IP Hash Anomalies
    const duplicateIps = await db.select({
      ipHash: votes.ipHash,
      voteCount: sql<number>`CAST(count(${votes.id}) AS integer)`
    })
    .from(votes)
    .groupBy(votes.ipHash)
    .having(sql`count(${votes.id}) > 1`)
    .orderBy(sql`count(${votes.id}) DESC`)
    .limit(20);

    // 5. Stories Counts
    const storyStats = await db.select({
      status: stories.status,
      count: sql<number>`CAST(count(${stories.id}) AS integer)`
    })
    .from(stories)
    .groupBy(stories.status);

    const storyCounts: Record<string, number> = { pending: 0, approved: 0, rejected: 0 };
    storyStats.forEach(row => {
      if (storyCounts[row.status] !== undefined) {
        storyCounts[row.status] = row.count;
      }
    });

    // 6. Suspicious Spike Detection (votes per hour in the last 48 hours)
    const recentHourlySpikes = await db.select({
      hour: sql<string>`TO_CHAR(${votes.createdAt}, 'YYYY-MM-DD HH24:00')`,
      count: sql<number>`CAST(count(${votes.id}) AS integer)`
    })
    .from(votes)
    .groupBy(sql`TO_CHAR(${votes.createdAt}, 'YYYY-MM-DD HH24:00')`)
    .orderBy(sql`count(${votes.id}) DESC`)
    .limit(10);

    // Format analysis metrics
    const totalFingerprintDuplicates = duplicateFingerprints.reduce((acc, curr) => acc + (curr.voteCount - 1), 0);
    const totalIpDuplicates = duplicateIps.reduce((acc, curr) => acc + (curr.voteCount - 1), 0);
    const abuseIndex = totalVotes > 0 
      ? Math.round(((totalFingerprintDuplicates + totalIpDuplicates) / (totalVotes * 2)) * 100) 
      : 0;

    return NextResponse.json({
      summary: {
        totalVotes,
        votesByChoice,
        storyCounts,
        abuseIndex, // percentage indicating potential duplicate activity
        totalFingerprintDuplicates,
        totalIpDuplicates
      },
      trends: trendsResult,
      anomalies: {
        duplicateFingerprints,
        duplicateIps,
        hourlySpikes: recentHourlySpikes
      }
    });

  } catch (error: any) {
    console.error('Error generating admin analytics:', error);
    return NextResponse.json({ error: 'analytics_failed', message: 'Failed to generate admin report.' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
