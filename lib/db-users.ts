import { db } from '../src/db/index';
import { users } from '../src/db/schema';
import { eq } from 'drizzle-orm';

// The current user email will be automatically assigned the admin role on login
const SUPER_ADMIN_EMAIL = 'rudreshsharma533@gmail.com';

export async function getOrCreateUser(uid: string, email: string) {
  try {
    // Determine role based on email address
    const role = email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user';

    const result = await db.insert(users)
      .values({
        uid,
        email,
        role,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          role, // ensure role is updated if superadmin changes
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Error in getOrCreateUser:", error);
    // Fallback: search and return existing user or raise error
    try {
      const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      if (existing.length > 0) return existing[0];
    } catch (innerError) {
      console.error("Fallback query in getOrCreateUser failed:", innerError);
    }
    throw new Error("Failed to synchronize user profile", { cause: error });
  }
}

export async function isUserAdmin(uid: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      return existing[0].role === 'admin';
    }
    return false;
  } catch (error) {
    console.error("Error in isUserAdmin check:", error);
    return false;
  }
}
