import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['bph'];

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [monthsRes, paymentsRes, panitiaRes] = await Promise.all([
    admin.from('kas_months').select('*').order('bulan', { ascending: false }),
    admin.from('kas_payments').select('*').order('created_at', { ascending: false }),
    admin.from('panitia').select('id, nim, nama, divisi, jabatan').order('nama'),
  ]);

  if (monthsRes.error || paymentsRes.error || panitiaRes.error) {
    return Response.json(
      { error: monthsRes.error?.message || paymentsRes.error?.message || panitiaRes.error?.message },
      { status: 500 }
    );
  }

  return Response.json({
    months: monthsRes.data || [],
    payments: paymentsRes.data || [],
    panitia: panitiaRes.data || [],
  });
}

// Tambah bulan kas baru ATAU catat pembayaran kas baru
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

  if (body.action === 'create_month') {
    const rawMonth = String(body.bulan || '').trim(); // YYYY-MM or YYYY-MM-01
    const bulan = rawMonth.length === 7 ? `${rawMonth}-01` : rawMonth;
    const nominal = body.nominal ? Number(body.nominal) : null;

    if (!/^\d{4}-\d{2}-01$/.test(bulan)) {
      return Response.json({ error: 'Format bulan harus YYYY-MM' }, { status: 400 });
    }
    if (nominal !== null && (Number.isNaN(nominal) || nominal <= 0)) {
      return Response.json({ error: 'Nominal harus lebih dari 0' }, { status: 400 });
    }

    const { data, error } = await admin
      .from('kas_months')
      .insert({ bulan, nominal })
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ month: data }, { status: 201 });
  }

  // Catat pembayaran kas manual
  const nim = String(body.nim || '').trim();
  const rawBulan = String(body.bulan || '').trim();
  const bulan = rawBulan.length === 7 ? `${rawBulan}-01` : rawBulan;
  const bukti_transfer_url = String(body.bukti_transfer_url || 'manual-input-bph').trim();
  const status = ['pending', 'verified', 'rejected'].includes(body.status) ? body.status : 'verified';

  if (!nim || !bulan) {
    return Response.json({ error: 'NIM dan bulan kas wajib diisi' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('kas_payments')
    .insert({
      nim,
      bulan,
      bukti_transfer_url,
      status,
      verified_at: status === 'verified' ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ payment: data }, { status: 201 });
}

// Verifikasi / tolak pembayaran kas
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
  const status = body.status;

  if (!id || !['pending', 'verified', 'rejected'].includes(status)) {
    return Response.json({ error: 'ID dan status valid wajib diisi' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('kas_payments')
    .update({
      status,
      verified_at: status === 'verified' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ payment: data });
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
  const month = req.nextUrl.searchParams.get('month');

  if (month) {
    const { error } = await admin.from('kas_months').delete().eq('bulan', month);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ success: true });
  }

  if (!id) {
    return Response.json({ error: 'ID pembayaran wajib diisi' }, { status: 400 });
  }

  const { error } = await admin.from('kas_payments').delete().eq('id', id);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ success: true });
}
