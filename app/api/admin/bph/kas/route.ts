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

  const [monthsRes, paymentsRes, panitiaRes, divRes] = await Promise.all([
    admin.from('kas_months').select('*').order('bulan', { ascending: false }),
    admin.from('kas_payments').select('*').order('created_at', { ascending: false }),
    admin.from('panitia').select('id, nim, nama, divisi, jabatan').order('nama'),
    admin.from('divisions').select('name, fungsi').order('name'),
  ]);

  if (monthsRes.error || paymentsRes.error || panitiaRes.error || divRes.error) {
    return Response.json(
      {
        error:
          monthsRes.error?.message ||
          paymentsRes.error?.message ||
          panitiaRes.error?.message ||
          divRes.error?.message,
      },
      { status: 500 }
    );
  }

  return Response.json({
    months: monthsRes.data || [],
    payments: paymentsRes.data || [],
    panitia: panitiaRes.data || [],
    divisions: divRes.data || [],
  });
}

// Verifikasi / tolak pembayaran kas + input nominal kas & denda aktual oleh BPH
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
  const status = body.status;
  if (!['pending', 'verified', 'rejected'].includes(status)) {
    return Response.json({ error: 'Status valid wajib diisi' }, { status: 400 });
  }

  const verifiedAt = status === 'verified' ? new Date().toISOString() : null;

  // Batch update untuk 1 transaksi yang mencakup beberapa bulan sekaligus
  if (Array.isArray(body.items) && body.items.length > 0) {
    const results = [];
    let migrationNeeded = false;
    for (const item of body.items) {
      const itemId = String(item?.id || '').trim();
      if (!itemId) continue;
      const nKas = Math.max(0, Math.round(Number(item?.nominal_kas ?? 25000)));
      const nDenda = status === 'rejected' ? 0 : Math.max(0, Math.round(Number(item?.nominal_denda ?? 0)));

      const { data, error } = await admin
        .from('kas_payments')
        .update({
          status,
          verified_at: verifiedAt,
          nominal_kas: Number.isNaN(nKas) ? 25000 : nKas,
          nominal_denda: Number.isNaN(nDenda) ? 0 : nDenda,
        })
        .eq('id', itemId)
        .select()
        .single();

      if (error) {
        const isMissingColumn =
          error.message.includes('nominal_kas') || error.message.includes('nominal_denda');
        if (isMissingColumn) {
          migrationNeeded = true;
          const { data: fbData, error: fbErr } = await admin
            .from('kas_payments')
            .update({ status, verified_at: verifiedAt })
            .eq('id', itemId)
            .select()
            .single();
          if (fbErr) return Response.json({ error: fbErr.message }, { status: 400 });
          results.push(fbData);
        } else {
          return Response.json({ error: error.message }, { status: 400 });
        }
      } else {
        results.push(data);
      }
    }
    return Response.json({ payments: results, migrationNeeded });
  }

  const id = String(body.id || '').trim();
  const nominalKas =
    body.nominal_kas !== undefined && body.nominal_kas !== null
      ? Math.max(0, Math.round(Number(body.nominal_kas)))
      : undefined;
  const nominalDenda =
    body.nominal_denda !== undefined && body.nominal_denda !== null
      ? Math.max(0, Math.round(Number(body.nominal_denda)))
      : undefined;

  if (!id) {
    return Response.json({ error: 'ID dan status valid wajib diisi' }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    status,
    verified_at: verifiedAt,
  };
  if (nominalKas !== undefined && !Number.isNaN(nominalKas)) {
    payload.nominal_kas = nominalKas;
  }
  if (nominalDenda !== undefined && !Number.isNaN(nominalDenda)) {
    payload.nominal_denda = nominalDenda;
  }

  const { data, error } = await admin
    .from('kas_payments')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    const isMissingColumn =
      error.message.includes('nominal_kas') || error.message.includes('nominal_denda');
    if (isMissingColumn) {
      // Fallback update status tanpa kolom nominal jika migrasi 003 belum dijalankan
      const { data: fallbackData, error: fbErr } = await admin
        .from('kas_payments')
        .update({
          status,
          verified_at: status === 'verified' ? new Date().toISOString() : null,
        })
        .eq('id', id)
        .select()
        .single();
      if (fbErr) {
        return Response.json({ error: fbErr.message }, { status: 400 });
      }
      return Response.json({ payment: fallbackData, migrationNeeded: true });
    }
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

  const idsParam = req.nextUrl.searchParams.get('ids');
  const id = req.nextUrl.searchParams.get('id');
  const targetIds = idsParam
    ? idsParam.split(',').map((s) => s.trim()).filter(Boolean)
    : id
      ? [id.trim()]
      : [];

  if (targetIds.length === 0) {
    return Response.json({ error: 'ID pembayaran wajib diisi' }, { status: 400 });
  }

  const { error } = await admin.from('kas_payments').delete().in('id', targetIds);
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ success: true });
}
