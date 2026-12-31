import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['sponsorfunding', 'bph'];

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const account_id = String(body.account_id || '').trim();
  const divisions: string[] = Array.isArray(body.divisions) ? body.divisions : [];

  if (!account_id) {
    return Response.json({ error: 'account_id wajib diisi' }, { status: 400 });
  }

  // Hapus plotting lama untuk akun ini lalu masukkan yang baru
  const { error: delErr } = await admin
    .from('funding_assignments')
    .delete()
    .eq('account_id', account_id);

  if (delErr) {
    return Response.json({ error: delErr.message }, { status: 400 });
  }

  if (divisions.length > 0) {
    const rows = divisions.map((divisi) => ({ account_id, divisi }));
    const { error: insErr } = await admin.from('funding_assignments').insert(rows);
    if (insErr) {
      return Response.json({ error: insErr.message }, { status: 400 });
    }
  }

  return Response.json({ success: true, divisions });
}
