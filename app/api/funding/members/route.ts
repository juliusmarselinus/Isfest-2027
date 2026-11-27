import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['sponsorfunding', 'bph'];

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
  const username = String(body.username || '').toLowerCase().trim();
  const password = String(body.password || '');

  if (!username || username.length < 3 || !/^[a-z0-9_.-]+$/.test(username)) {
    return Response.json(
      { error: 'Username minimal 3 karakter (hanya huruf kecil, angka, _, ., -)' },
      { status: 400 }
    );
  }
  if (!password || password.length < 6) {
    return Response.json({ error: 'Password minimal 6 karakter' }, { status: 400 });
  }

  // Insert placeholder hash lalu hash via set_account_password RPC
  const { data: inserted, error: insErr } = await admin
    .from('accounts')
    .insert({ username, password_hash: 'pending', role: 'funding_anggota' })
    .select('id, username, role, created_at')
    .single();

  if (insErr) {
    const msg = insErr.message.includes('accounts_role_check')
      ? 'Constraint role belum di-update. Jalankan migrasi 001_funding_anggota.sql di Supabase SQL Editor.'
      : insErr.message.includes('duplicate') || insErr.message.includes('unique')
        ? 'Username sudah dipakai'
        : insErr.message;
    return Response.json({ error: msg }, { status: 400 });
  }

  const { error: rpcErr } = await admin.rpc('set_account_password', {
    p_username: username,
    p_password: password,
  });

  if (rpcErr) {
    await admin.from('accounts').delete().eq('id', inserted.id);
    return Response.json({ error: rpcErr.message }, { status: 500 });
  }

  return Response.json({ member: inserted }, { status: 201 });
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
  const username = String(body.username || '').toLowerCase().trim();
  const password = String(body.password || '');

  if (!username || password.length < 6) {
    return Response.json({ error: 'Username wajib diisi dan password minimal 6 karakter' }, { status: 400 });
  }

  const { error } = await admin.rpc('set_account_password', {
    p_username: username,
    p_password: password,
  });

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ success: true });
}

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
    return Response.json({ error: 'ID akun wajib diisi' }, { status: 400 });
  }

  const { error } = await admin
    .from('accounts')
    .delete()
    .eq('id', id)
    .eq('role', 'funding_anggota');

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ success: true });
}
