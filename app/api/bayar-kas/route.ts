import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { getSupabaseAdmin } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';
import {
  calculateKasDendaForMonth,
  getKasScheduleMonths,
  KAS_KODE_UNIK,
  KAS_NOMINAL_PER_BULAN,
} from '@/lib/kas-config';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);

export async function GET(req: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Server belum terkonfigurasi' }, { status: 500 });
  }

  const rawQuery = String(req.nextUrl.searchParams.get('q') || req.nextUrl.searchParams.get('nim') || '').trim();
  if (!rawQuery || !/^\d+$/.test(rawQuery)) {
    return Response.json({ error: 'Masukkan NIM kamu (hanya angka).' }, { status: 400 });
  }

  if (rawQuery.length < 4 || rawQuery.length > 11) {
    return Response.json({ error: 'NIM harus terdiri dari 4 sampai 11 digit angka.' }, { status: 400 });
  }

  const paddedNim = rawQuery.padStart(11, '0');
  const { data: panitiaData, error: panErr } = await admin
    .from('panitia')
    .select('nim, nama, divisi, jabatan')
    .eq('nim', paddedNim)
    .maybeSingle();

  if (panErr) {
    return Response.json({ error: panErr.message }, { status: 500 });
  }

  if (!panitiaData) {
    return Response.json(
      { error: 'NIM tidak ditemukan di daftar panitia aktif ISFEST 2027' },
      { status: 404 }
    );
  }

  const { data: paymentsData, error: payErr } = await admin
    .from('kas_payments')
    .select('id, bulan, status, created_at, verified_at')
    .eq('nim', panitiaData.nim)
    .order('created_at', { ascending: false });

  if (payErr) {
    return Response.json({ error: payErr.message }, { status: 500 });
  }

  const now = new Date();
  const scheduleMonths = getKasScheduleMonths(panitiaData.jabatan).map((m) => {
    const { daysLate, denda } = calculateKasDendaForMonth(m.bulan, now);
    return {
      ...m,
      daysLate,
      denda,
    };
  });

  return Response.json({
    panitia: panitiaData,
    months: scheduleMonths,
    payments: paymentsData || [],
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const rawNim = String(formData.get('nim') || '').trim();
    const nim = /^\d+$/.test(rawNim) && rawNim.length <= 11 ? rawNim.padStart(11, '0') : rawNim;
    const fromBulan = String(formData.get('fromBulan') || '').trim();
    const toBulan = String(formData.get('toBulan') || fromBulan).trim();
    const file = formData.get('file') as File | null;

    if (!/^\d{11}$/.test(nim)) {
      return Response.json({ error: 'NIM tidak valid' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-01$/.test(fromBulan) || !/^\d{4}-\d{2}-01$/.test(toBulan)) {
      return Response.json({ error: 'Rentang bulan kas tidak valid' }, { status: 400 });
    }
    if (toBulan < fromBulan) {
      return Response.json({ error: 'Bulan akhir tidak boleh lebih awal dari bulan awal' }, { status: 400 });
    }
    if (!file || file.size === 0) {
      return Response.json({ error: 'Bukti foto transfer wajib diunggah' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return Response.json({ error: 'Ukuran gambar maksimal 5 MB' }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return Response.json({ error: 'Format file hanya boleh gambar JPG, JPEG, atau PNG' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return Response.json({ error: 'Server belum terkonfigurasi' }, { status: 500 });
    }

    const [panitiaRes, verifiedRes] = await Promise.all([
      admin.from('panitia').select('nim, nama, divisi, jabatan').eq('nim', nim).maybeSingle(),
      admin
        .from('kas_payments')
        .select('bulan')
        .eq('nim', nim)
        .eq('status', 'verified'),
    ]);

    if (!panitiaRes.data) {
      return Response.json({ error: 'NIM tidak terdaftar sebagai panitia aktif' }, { status: 404 });
    }

    const scheduleMonths = getKasScheduleMonths(panitiaRes.data.jabatan);
    const verifiedMonths = new Set((verifiedRes.data || []).map((p) => p.bulan));
    const targetMonths = scheduleMonths
      .map((m) => m.bulan)
      .filter((b) => b >= fromBulan && b <= toBulan && !verifiedMonths.has(b));

    if (targetMonths.length === 0) {
      return Response.json(
        { error: 'Semua bulan pada rentang tersebut sudah terverifikasi lunas oleh BPH' },
        { status: 409 }
      );
    }

    const now = new Date();
    const kasTotal = targetMonths.length * KAS_NOMINAL_PER_BULAN;
    const dendaTotal = targetMonths.reduce(
      (sum, b) => sum + calculateKasDendaForMonth(b, now).denda,
      0
    );
    const kodeUnik = KAS_KODE_UNIK;
    const grandTotal = kasTotal + dendaTotal + kodeUnik;

    await admin
      .from('kas_months')
      .upsert(
        targetMonths.map((bulan) => ({ bulan, nominal: KAS_NOMINAL_PER_BULAN })),
        { onConflict: 'bulan' }
      );

    // Kompres gambar ke WebP ukuran kecil dengan kualitas tetap tajam & jelas terbaca
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const compressedBuffer = await sharp(rawBuffer)
      .rotate()
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 65, effort: 6 })
      .toBuffer();

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const upload = await uploadToBackblaze({
      buffer: compressedBuffer,
      fileName: `${nim}-${fromBulan}-sd-${toBulan}-${baseName}.webp`,
      contentType: 'image/webp',
      folder: 'bukti-kas',
    });

    if (!upload.success) {
      return Response.json({ error: upload.error || 'Gagal mengunggah file ke Backblaze' }, { status: 500 });
    }

    const rowsWithNominal = targetMonths.map((bulan, idx) => ({
      nim,
      bulan,
      bukti_transfer_url: upload.fileUrl,
      status: 'pending',
      nominal_kas: idx === 0 ? KAS_NOMINAL_PER_BULAN + kodeUnik : KAS_NOMINAL_PER_BULAN,
      nominal_denda: calculateKasDendaForMonth(bulan, now).denda,
    }));

    let { data: inserted, error: insErr } = await admin
      .from('kas_payments')
      .insert(rowsWithNominal)
      .select();

    if (
      insErr &&
      (insErr.message.includes('nominal_kas') || insErr.message.includes('nominal_denda'))
    ) {
      const fallbackRows = targetMonths.map((bulan) => ({
        nim,
        bulan,
        bukti_transfer_url: upload.fileUrl,
        status: 'pending',
      }));
      const fallbackRes = await admin.from('kas_payments').insert(fallbackRows).select();
      inserted = fallbackRes.data;
      insErr = fallbackRes.error;
    }

    if (insErr) {
      return Response.json({ error: insErr.message }, { status: 400 });
    }

    return Response.json(
      {
        payments: inserted,
        count: targetMonths.length,
        kasTotal,
        dendaTotal,
        kodeUnik,
        grandTotal,
        compressedBytes: compressedBuffer.byteLength,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Kas Submit] Error:', err);
    return Response.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
