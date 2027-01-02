import { NextRequest } from 'next/server';
import { getSession, SessionData } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

const ALLOWED_ROLES = ['sponsorfunding', 'bph', 'funding_anggota'];

async function canAccessNim(admin: SupabaseClient, session: SessionData, nim: string): Promise<boolean> {
  if (session.role !== 'funding_anggota') return true;
  const [{ data: panitiaRow }, { data: assigns }] = await Promise.all([
    admin.from('panitia').select('divisi').eq('nim', nim).maybeSingle(),
    admin.from('funding_assignments').select('divisi').eq('account_id', session.id),
  ]);
  if (!panitiaRow || !assigns) return false;
  return assigns.some((a) => a.divisi === panitiaRow.divisi);
}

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
  const jenis_denda = String(body.jenis_denda || '').trim();
  const alasan_denda = String(body.alasan_denda || '').trim();
  const jumlah_denda = Number(body.jumlah_denda);
  const tanggal_denda = body.tanggal_denda || new Date().toISOString().slice(0, 10);
  const status_pembayaran = body.status_pembayaran === 'Lunas' ? 'Lunas' : 'Belum Lunas';

  if (!nim || !jenis_denda || !alasan_denda || Number.isNaN(jumlah_denda) || jumlah_denda < 0) {
    return Response.json({ error: 'Data denda tidak lengkap atau tidak valid' }, { status: 400 });
  }

  if (!(await canAccessNim(admin, session, nim))) {
    return Response.json({ error: 'Kamu tidak memiliki akses PJ untuk divisi panitia ini' }, { status: 403 });
  }

  const { data, error } = await admin
    .from('denda')
    .insert({
      nim,
      jenis_denda,
      alasan_denda,
      jumlah_denda,
      tanggal_denda,
      status_pembayaran,
      tanggal_pembayaran: status_pembayaran === 'Lunas' ? new Date().toISOString().slice(0, 10) : null,
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ denda: data }, { status: 201 });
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
  const id = Number(body.id);
  if (!id) {
    return Response.json({ error: 'ID denda wajib diisi' }, { status: 400 });
  }

  const { data: existing, error: fetchErr } = await admin
    .from('denda')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !existing) {
    return Response.json({ error: 'Catatan denda tidak ditemukan' }, { status: 404 });
  }

  const targetNim = body.nim !== undefined ? String(body.nim).trim() : existing.nim;
  if (session.role === 'funding_anggota') {
    const canOld = await canAccessNim(admin, session, existing.nim);
    const canNew = targetNim === existing.nim ? canOld : await canAccessNim(admin, session, targetNim);
    if (!canOld || !canNew) {
      return Response.json({ error: 'Kamu tidak memiliki akses PJ untuk denda ini' }, { status: 403 });
    }
  }

  const nextStatus =
    body.status_pembayaran !== undefined
      ? body.status_pembayaran === 'Lunas'
        ? 'Lunas'
        : 'Belum Lunas'
      : existing.status_pembayaran;

  const updates: Record<string, unknown> = {
    status_pembayaran: nextStatus,
    tanggal_pembayaran:
      nextStatus === 'Lunas'
        ? body.tanggal_pembayaran || existing.tanggal_pembayaran || new Date().toISOString().slice(0, 10)
        : null,
  };

  if (body.nim !== undefined) {
    if (!targetNim) return Response.json({ error: 'NIM wajib diisi' }, { status: 400 });
    updates.nim = targetNim;
  }
  if (body.jenis_denda !== undefined) {
    const jenis = String(body.jenis_denda).trim();
    if (!jenis) return Response.json({ error: 'Jenis denda wajib diisi' }, { status: 400 });
    updates.jenis_denda = jenis;
  }
  if (body.alasan_denda !== undefined) {
    const alasan = String(body.alasan_denda).trim();
    if (!alasan) return Response.json({ error: 'Alasan denda wajib diisi' }, { status: 400 });
    updates.alasan_denda = alasan;
  }
  if (body.jumlah_denda !== undefined) {
    const jumlah = Number(body.jumlah_denda);
    if (Number.isNaN(jumlah) || jumlah < 0) {
      return Response.json({ error: 'Nominal denda tidak valid' }, { status: 400 });
    }
    updates.jumlah_denda = jumlah;
  }
  if (body.tanggal_denda !== undefined) {
    if (!body.tanggal_denda) return Response.json({ error: 'Tanggal denda wajib diisi' }, { status: 400 });
    updates.tanggal_denda = body.tanggal_denda;
  }

  const { data, error } = await admin
    .from('denda')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ denda: data });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !['sponsorfunding', 'bph'].includes(session.role)) {
    return Response.json({ error: 'Hanya Koordinator yang dapat menghapus catatan denda' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const id = Number(req.nextUrl.searchParams.get('id'));
  if (!id) {
    return Response.json({ error: 'ID denda wajib diisi' }, { status: 400 });
  }

  const { error } = await admin.from('denda').delete().eq('id', id);
  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ success: true });
}
