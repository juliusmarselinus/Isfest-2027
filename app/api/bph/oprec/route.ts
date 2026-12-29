import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['bph', 'lo', 'oprec'];

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [oprecRes, divRes, panitiaRes] = await Promise.all([
    admin.from('oprec_panitia').select('*').order('created_at', { ascending: false }),
    admin.from('divisions').select('name, fungsi').order('name'),
    admin.from('panitia').select('nim, divisi, jabatan'),
  ]);

  if (oprecRes.error || divRes.error || panitiaRes.error) {
    return Response.json(
      { error: oprecRes.error?.message || divRes.error?.message || panitiaRes.error?.message },
      { status: 500 }
    );
  }

  return Response.json({
    applicants: oprecRes.data || [],
    divisions: divRes.data || [],
    existingPanitia: panitiaRes.data || [],
  });
}

// Terima pendaftar oprec menjadi panitia aktif
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const nim = String(body.nim || '').trim();
  const nama = String(body.nama || '').trim();
  const divisi = String(body.divisi || '').trim();
  const jabatan = String(body.jabatan || 'Anggota').trim();

  if (!nim || !nama || !divisi) {
    return Response.json({ error: 'NIM, nama, dan divisi wajib diisi' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('panitia')
    .insert({ nim, nama, divisi, jabatan })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ panitia: data }, { status: 201 });
}

// Hapus data pendaftar oprec (khusus BPH / LO)
export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return Response.json({ error: 'ID pendaftar wajib diisi' }, { status: 400 });
  }

  const { error } = await admin.from('oprec_panitia').delete().eq('id', id);
  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ success: true });
}
