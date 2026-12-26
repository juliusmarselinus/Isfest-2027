import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { user: null },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  return NextResponse.json(
    {
      user: {
        id: session.id,
        username: session.username,
        role: session.role,
      },
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}
