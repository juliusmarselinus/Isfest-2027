import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const KOOR_ROLES = ['sponsorfunding', 'bph'];
const ALLOWED_ROLES = ['sponsorfunding', 'bph', 'funding_anggota'];

export const DEFAULT_JENIS_DENDA = [
  'Terlambat Rapat',
  'Tidak Hadir Rapat',
  'Telat Deadline',
  'Atribut / Dresscode',
  'Lainnya',
];

export function normalizeJenisDenda(raw: unknown): string[] {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
  const arr = Array.isArray(obj?.items) ? obj.items : null;
  if (!arr) return DEFAULT_JENIS_DENDA;
  const cleaned = Array.from(
    new Set(
      arr
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter((v) => v.length > 0)
    )
  );
  return cleaned;
}

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const { data } = await admin
    .from('site_settings')
    .select('value')
    .eq('key', 'funding_jenis_denda')
    .maybeSingle();

  return Response.json({ items: normalizeJenisDenda(data?.value) });
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !KOOR_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : [];
  const items = Array.from(
    new Set(
      rawItems
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter((v) => v.length > 0)
    )
  );

  const { error } = await admin
    .from('site_settings')
    .upsert(
      {
        key: 'funding_jenis_denda',
        value: { items },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ items });
}
