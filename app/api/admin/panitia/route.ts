import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const VIEW_ROLES = ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding'];
const EDIT_ROLES = ['bph', 'lo'];

export async function GET() {
  const session = await getSession();
  if (!session || !VIEW_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [divRes, panitiaRes] = await Promise.all([
    admin.from('divisions').select('name, fungsi').order('name'),
    admin.from('panitia').select('*').order('divisi').order('nama'),
  ]);

  if (divRes.error || panitiaRes.error) {
    return Response.json({ error: divRes.error?.message || panitiaRes.error?.message }, { status: 500 });
  }

  return Response.json({
    divisions: divRes.data || [],
    panitia: panitiaRes.data || [],
    canEdit: EDIT_ROLES.includes(session.role),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !EDIT_ROLES.includes(session.role)) {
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

  if (!/^\d{11}$/.test(nim)) {
    return Response.json({ error: 'NIM harus 11 digit angka' }, { status: 400 });
  }
  if (!nama || !divisi) {
    return Response.json({ error: 'Nama dan divisi wajib diisi' }, { status: 400 });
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

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !EDIT_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return Response.json({ error: 'ID panitia wajib diisi' }, { status: 400 });
  }

  const { error } = await admin.from('panitia').delete().eq('id', id);
  if (error) return Response.json({ error: error.message }, { status: 400 });

  return Response.json({ success: true });
}
