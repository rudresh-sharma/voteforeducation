import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthToken } from '../../../../lib/auth-verify';

export async function GET(req: NextRequest) {
  try {
    const dbUser = await verifyAuthToken(req);
    if (!dbUser) {
      return NextResponse.json({ isAdmin: false }, { status: 401 });
    }

    return NextResponse.json({ isAdmin: dbUser.role === 'admin' });
  } catch (error: any) {
    console.error("Error in admin check route:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
