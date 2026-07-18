import { NextRequest } from 'next/server';
import { adminAuth } from './firebase-admin';
import { getOrCreateUser } from './db-users';

export async function verifyAuthToken(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    if (!decodedToken.uid || !decodedToken.email) {
      return null;
    }
    
    // Synchronize user to database
    const dbUser = await getOrCreateUser(decodedToken.uid, decodedToken.email);
    return dbUser;
  } catch (error) {
    console.error('Error verifying Firebase ID token in API:', error);
    return null;
  }
}
