import { NextRequest } from 'next/server';
import { verifyAuthToken } from './auth-verify';

const ADMIN_PASSWORD_ENV = process.env.ADMIN_PASSWORD || 'civic-admin-2026';

export async function verifyAdminRequest(req: NextRequest): Promise<boolean> {
  // 1. Check custom admin password header
  const adminPasswordHeader = req.headers.get('x-admin-password');
  if (adminPasswordHeader && adminPasswordHeader === ADMIN_PASSWORD_ENV) {
    return true;
  }

  // 2. Fallback to Firebase authentication check (is the logged-in user marked as admin?)
  try {
    const dbUser = await verifyAuthToken(req);
    if (dbUser && dbUser.role === 'admin') {
      return true;
    }
  } catch (error) {
    console.error("Admin verification failed via Firebase Auth:", error);
  }

  return false;
}
