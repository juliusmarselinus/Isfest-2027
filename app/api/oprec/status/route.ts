import { NextResponse } from 'next/server';
import { getOprecStatus } from '@/lib/site-settings';

export async function GET() {
  const status = await getOprecStatus();
  return NextResponse.json(status, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
