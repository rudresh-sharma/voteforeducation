import { pgTable, serial, text, timestamp, boolean, integer, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users Table (Firebase Auth users)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  role: text('role').default('user').notNull(), // 'user' or 'admin'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Votes Table (Tracks individual cast votes for analytics and uniqueness verification)
export const votes = pgTable('votes', {
  id: serial('id').primaryKey(),
  choice: text('choice').notNull(), // 'yes', 'no', 'undecided'
  deviceFingerprint: text('device_fingerprint').notNull(),
  ipHash: text('ip_hash').notNull(),
  userId: text('user_id'), // Optional Firebase UID if signed in
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Atomic Vote Counters (To prevent table-scans for result aggregation)
export const voteCounters = pgTable('vote_counters', {
  choice: text('choice').primaryKey(), // 'yes', 'no', 'undecided'
  count: integer('count').default(0).notNull(),
  lastUpdated: timestamp('last_updated').defaultNow().notNull(),
});

// Share Your Story Testimonials
export const stories = pgTable('stories', {
  id: serial('id').primaryKey(),
  name: text('name'), // optional
  story: text('story').notNull(),
  isAnonymous: boolean('is_anonymous').default(true).notNull(),
  status: text('status').default('pending').notNull(), // 'pending', 'approved', 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Timeline of Paper Leak Incidents
export const timelineEvents = pgTable('timeline_events', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  date: text('date').notNull(), // e.g. "2026-05-14" or "May 2026"
  description: text('description').notNull(),
  sourceLink: text('source_link'),
  tags: text('tags'), // comma-separated values
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define relations for drizzle (if any)
export const usersRelations = relations(users, ({ many }) => ({
  votes: many(votes),
}));
