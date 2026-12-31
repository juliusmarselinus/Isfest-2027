import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getOprecStatus } from '@/lib/site-settings';

export async function GET() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const status = await getOprecStatus();
  return NextResponse.json(status, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'bph') {
    return NextResponse.json(
      { error: 'Hanya BPH yang dapat mengubah status Open Recruitment Panitia.' },
      { status: 403 }
    );
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  let body: { enabled?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Format request tidak valid' }, { status: 400 });
  }

  if (typeof body.enabled !== 'boolean') {
    return NextResponse.json({ error: 'Field enabled (boolean) wajib diisi' }, { status: 400 });
  }

  const { error } = await admin
    .from('site_settings')
    .upsert(
      {
        key: 'oprec_open',
        value: { enabled: body.enabled },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );

  if (error) {
    const isMissingTable =
      error.message.includes('site_settings') || error.code === '42P01' || error.code === 'PGRST205';
    return NextResponse.json(
      {
        error: isMissingTable
          ? 'Tabel site_settings belum dibuat di Supabase. Jalankan file supabase/migrations/002_site_settings.sql di SQL Editor Supabase terlebih dahulu.'
          : error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ enabled: body.enabled });
}
