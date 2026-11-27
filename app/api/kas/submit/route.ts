import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';
import { getKasTargetByJabatan } from '@/lib/kas-config';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

export async function GET(req: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Server belum terkonfigurasi' }, { status: 500 });
  }

  const nim = String(req.nextUrl.searchParams.get('nim') || '').trim();
  if (!/^\d{11}$/.test(nim)) {
    return Response.json({ error: 'NIM harus terdiri dari 11 digit angka' }, { status: 400 });
  }

  const [panitiaRes, monthsRes, paymentsRes] = await Promise.all([
    admin.from('panitia').select('nim, nama, divisi, jabatan').eq('nim', nim).maybeSingle(),
    admin.from('kas_months').select('bulan, nominal').order('bulan', { ascending: true }),
    admin
      .from('kas_payments')
      .select('id, bulan, status, created_at, verified_at')
      .eq('nim', nim)
      .order('created_at', { ascending: false }),
  ]);

  if (panitiaRes.error || monthsRes.error || paymentsRes.error) {
    return Response.json(
      { error: panitiaRes.error?.message || monthsRes.error?.message || paymentsRes.error?.message },
      { status: 500 }
    );
  }

  if (!panitiaRes.data) {
    return Response.json(
      { error: 'NIM tidak ditemukan di daftar panitia aktif ISFEST 2027' },
      { status: 404 }
    );
  }

  return Response.json({
    panitia: panitiaRes.data,
    target: getKasTargetByJabatan(panitiaRes.data.jabatan),
    months: monthsRes.data || [],
    payments: paymentsRes.data || [],
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const nim = String(formData.get('nim') || '').trim();
    const fromBulan = String(formData.get('fromBulan') || '').trim();
    const toBulan = String(formData.get('toBulan') || fromBulan).trim();
    const file = formData.get('file') as File | null;

    if (!/^\d{11}$/.test(nim)) {
      return Response.json({ error: 'NIM harus 11 digit angka' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-01$/.test(fromBulan) || !/^\d{4}-\d{2}-01$/.test(toBulan)) {
      return Response.json({ error: 'Rentang bulan kas tidak valid' }, { status: 400 });
    }
    if (toBulan < fromBulan) {
      return Response.json({ error: 'Bulan akhir tidak boleh lebih awal dari bulan awal' }, { status: 400 });
    }
    if (!file || file.size === 0) {
      return Response.json({ error: 'Bukti transfer wajib diunggah' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return Response.json({ error: 'Ukuran file maksimal 5 MB' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return Response.json({ error: 'Format file harus JPG, PNG, WEBP, atau PDF' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return Response.json({ error: 'Server belum terkonfigurasi' }, { status: 500 });
    }

    const [panitiaRes, monthsRes, existingRes] = await Promise.all([
      admin.from('panitia').select('nim, nama').eq('nim', nim).maybeSingle(),
      admin
        .from('kas_months')
        .select('bulan')
        .gte('bulan', fromBulan)
        .lte('bulan', toBulan)
        .order('bulan', { ascending: true }),
      admin
        .from('kas_payments')
        .select('bulan, status')
        .eq('nim', nim)
        .in('status', ['pending', 'verified']),
    ]);

    if (!panitiaRes.data) {
      return Response.json({ error: 'NIM tidak terdaftar sebagai panitia aktif' }, { status: 404 });
    }

    const lockedMonths = new Set((existingRes.data || []).map((p) => p.bulan));
    const targetMonths = (monthsRes.data || [])
      .map((m) => m.bulan)
      .filter((b) => !lockedMonths.has(b));

    if (targetMonths.length === 0) {
      return Response.json(
        { error: 'Semua bulan pada rentang tersebut sudah dibayar atau sedang menunggu verifikasi' },
        { status: 409 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const upload = await uploadToBackblaze({
      buffer,
      fileName: `${nim}-${fromBulan}-sd-${toBulan}-${file.name}`,
      contentType: file.type,
      folder: 'bukti-kas',
    });

    if (!upload.success) {
      return Response.json({ error: upload.error || 'Gagal mengunggah file ke Backblaze' }, { status: 500 });
    }

    const rows = targetMonths.map((bulan) => ({
      nim,
      bulan,
      bukti_transfer_url: upload.fileUrl,
      status: 'pending',
    }));

    const { data: inserted, error: insErr } = await admin
      .from('kas_payments')
      .insert(rows)
      .select();

    if (insErr) {
      return Response.json({ error: insErr.message }, { status: 400 });
    }

    return Response.json({ payments: inserted, count: targetMonths.length }, { status: 201 });
  } catch (err) {
    console.error('[Kas Submit] Error:', err);
    return Response.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
