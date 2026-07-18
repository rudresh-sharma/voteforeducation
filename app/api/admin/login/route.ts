import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    const securePassword = process.env.ADMIN_PASSWORD || 'civic-admin-2026';

    if (password === securePassword) {
      return NextResponse.json({ success: true, token: securePassword });
    }

    return NextResponse.json({ error: 'unauthorized', message: 'Incorrect administration password.' }, { status: 401 });
  } catch (error) {
    console.error("Error in admin login API:", error);
    return NextResponse.json({ error: 'server_error', message: 'Failed to process login.' }, { status: 500 });
  }
}
