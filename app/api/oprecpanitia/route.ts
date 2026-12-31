import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getOprecStatus } from '@/lib/site-settings';

export async function GET() {
  const [status, admin] = [await getOprecStatus(), getSupabaseAdmin()];

  if (!admin) {
    return NextResponse.json(
      { open: status.enabled, divisions: [], error: 'Database belum terkonfigurasi' },
      { status: 500 }
    );
  }

  const { data: divisions, error } = await admin
    .from('divisions')
    .select('name, fungsi')
    .neq('name', 'Guiders')
    .order('name');

  if (error) {
    return NextResponse.json(
      { open: status.enabled, divisions: [], error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { open: status.enabled, divisions: divisions || [] },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

export async function POST(req: NextRequest) {
  const status = await getOprecStatus();
  if (!status.enabled) {
    return NextResponse.json(
      { error: 'Pendaftaran Open Recruitment Panitia ISFEST 2027 sedang ditutup.' },
      { status: 403 }
    );
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Format request tidak valid' }, { status: 400 });
  }

  const str = (key: string) => String(body[key] ?? '').trim();

  const email_student = str('email_student');
  const nama_lengkap = str('nama_lengkap');
  const nim = str('nim');
  const program_studi = str('program_studi');
  const angkatanNum = Number(body.angkatan);
  const line_id = str('line_id');
  const username_instagram = str('username_instagram').replace(/^@/, '');

  const divisi_1 = str('divisi_1');
  const alasan_divisi_1 = str('alasan_divisi_1');
  const pengetahuan_divisi_1 = str('pengetahuan_divisi_1');
  const needPorto1 = ['Trailprints', 'Telescopers'].includes(divisi_1);
  const portofolio_1 = needPorto1 ? str('portofolio_1') || null : null;

  const divisi_2 = str('divisi_2');
  const alasan_divisi_2 = str('alasan_divisi_2');
  const pengetahuan_divisi_2 = str('pengetahuan_divisi_2');
  const needPorto2 = ['Trailprints', 'Telescopers'].includes(divisi_2);
  const portofolio_2 = needPorto2 ? str('portofolio_2') || null : null;

  const kelebihan = str('kelebihan');
  const kekurangan = str('kekurangan');
  const pengalaman_organisasi = str('pengalaman_organisasi');
  const tahu_isfest = str('tahu_isfest');
  const alasan_masuk_isfest = str('alasan_masuk_isfest');

  const requiredFields: Array<[string, string]> = [
    ['Email Student', email_student],
    ['Nama Lengkap', nama_lengkap],
    ['NIM', nim],
    ['Program Studi', program_studi],
    ['LINE ID', line_id],
    ['Username Instagram', username_instagram],
    ['Pilihan Divisi 1', divisi_1],
    ['Alasan Memilih Divisi 1', alasan_divisi_1],
    ['Pengetahuan tentang Divisi 1', pengetahuan_divisi_1],
    ['Pilihan Divisi 2', divisi_2],
    ['Alasan Memilih Divisi 2', alasan_divisi_2],
    ['Pengetahuan tentang Divisi 2', pengetahuan_divisi_2],
    ['Kelebihan', kelebihan],
    ['Kekurangan', kekurangan],
    ['Pengalaman Organisasi', pengalaman_organisasi],
    ['Sumber Info ISFEST', tahu_isfest],
    ['Alasan Masuk ISFEST', alasan_masuk_isfest],
  ];

  const missing = requiredFields.find(([, val]) => !val);
  if (missing) {
    return NextResponse.json({ error: `${missing[0]} wajib diisi.` }, { status: 400 });
  }

  if (!/^\d+$/.test(nim)) {
    return NextResponse.json(
      { error: 'NIM harus berupa angka saja (tidak boleh mengandung huruf atau spasi).' },
      { status: 400 }
    );
  }

  if (!email_student.toLowerCase().endsWith('@student.umn.ac.id')) {
    return NextResponse.json(
      { error: 'Email wajib menggunakan Email Student UMN (@student.umn.ac.id).' },
      { status: 400 }
    );
  }

  if (needPorto1 && !portofolio_1) {
    return NextResponse.json(
      { error: `Link Portofolio Divisi 1 wajib diisi untuk divisi ${divisi_1}.` },
      { status: 400 }
    );
  }

  if (needPorto2 && !portofolio_2) {
    return NextResponse.json(
      { error: `Link Portofolio Divisi 2 wajib diisi untuk divisi ${divisi_2}.` },
      { status: 400 }
    );
  }

  if (!Number.isInteger(angkatanNum) || angkatanNum < 2018 || angkatanNum > 2027) {
    return NextResponse.json({ error: 'Angkatan tidak valid.' }, { status: 400 });
  }

  if (divisi_1 === divisi_2) {
    return NextResponse.json(
      { error: 'Pilihan Divisi 1 dan Divisi 2 harus berbeda.' },
      { status: 400 }
    );
  }

  // Cek apakah NIM sudah pernah mendaftar oprec
  const { data: existing } = await admin
    .from('oprec_panitia')
    .select('id')
    .eq('nim', nim)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: `NIM ${nim} sudah terdaftar dalam Open Recruitment Panitia ISFEST 2027.` },
      { status: 409 }
    );
  }

  const { data, error } = await admin
    .from('oprec_panitia')
    .insert({
      email_student,
      nama_lengkap,
      nim,
      program_studi,
      angkatan: angkatanNum,
      line_id,
      username_instagram,
      divisi_1,
      alasan_divisi_1,
      pengetahuan_divisi_1,
      portofolio_1,
      divisi_2,
      alasan_divisi_2,
      pengetahuan_divisi_2,
      portofolio_2,
      kelebihan,
      kekurangan,
      pengalaman_organisasi,
      tahu_isfest,
      alasan_masuk_isfest,
    })
    .select('id, nama_lengkap, nim, divisi_1, divisi_2, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ registration: data }, { status: 201 });
}
