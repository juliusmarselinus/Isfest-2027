import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['bph', 'lo'];
const PHONE_REGEX = /^[0-9+\-\s()]{8,25}$/;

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
  const nama = String(body.nama || '').trim();
  const nim = String(body.nim || '').trim();
  const jabatan = String(body.jabatan || 'Anggota').trim();
  const no_whatsapp = String(body.no_whatsapp || '').trim();

  if (!nama) {
    return Response.json({ error: 'Nama lengkap wajib diisi' }, { status: 400 });
  }
  if (!/^\d{11}$/.test(nim)) {
    return Response.json({ error: 'NIM harus 11 digit angka' }, { status: 400 });
  }
  if (no_whatsapp && !PHONE_REGEX.test(no_whatsapp)) {
    return Response.json({ error: 'Format No. WhatsApp tidak valid' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('panitia')
    .insert({
      nim,
      nama,
      divisi: 'Companion',
      jabatan: jabatan || 'Anggota',
      no_whatsapp: no_whatsapp || null,
    })
    .select('id, nim, nama, divisi, jabatan, no_whatsapp')
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ member: data }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const id = String(body.id || '').trim();
  const no_whatsapp = String(body.no_whatsapp || '').trim();

  if (!id) {
    return Response.json({ error: 'ID panitia wajib diisi' }, { status: 400 });
  }
  if (no_whatsapp && !PHONE_REGEX.test(no_whatsapp)) {
    return Response.json({ error: 'Format No. WhatsApp tidak valid (8–25 karakter angka/simbol)' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('panitia')
    .update({ no_whatsapp: no_whatsapp || null })
    .eq('id', id)
    .select('id, nim, nama, divisi, jabatan, no_whatsapp')
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ member: data });
}
