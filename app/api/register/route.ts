import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';
import { checkRateLimit } from '@/lib/rate-limit';
import { fetchRegistrationSettings, type LombaKey } from '@/lib/registration-settings';

const MAX_PAYMENT_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_PAYMENT_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'pdf']);
const ALLOWED_PAYMENT_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,25}$/;

/**
 * Verify file magic bytes so renamed text/HTML files cannot spoof image/PDF MIME types.
 */
function hasValidPaymentMagicBytes(buf: Buffer): boolean {
  if (buf.length < 4) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // PDF: %PDF
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return true;
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, 'register', { limit: 10, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Terlalu banyak percobaan pendaftaran. Silakan coba lagi nanti.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const formData = await req.formData();

    const competitionId = String(formData.get('competitionId') || '').trim();
    const categoryType = (String(formData.get('categoryType') || 'academic') as 'academic' | 'esport');
    const teamName = String(formData.get('teamName') || '').trim();
    const teamPassword = String(formData.get('teamPassword') || '');
    const institution = String(formData.get('institution') || '').trim();
    const domisiliTim = String(formData.get('domisiliTim') || '').trim();
    const jenjang = String(formData.get('jenjang') || '').trim();

    const leaderName = String(formData.get('leaderName') || '').trim();
    const leaderEmail = String(formData.get('leaderEmail') || '').trim();
    const leaderPhone = String(formData.get('leaderPhone') || formData.get('leaderWhatsapp') || '').trim();
    const leaderGameId = String(formData.get('leaderGameId') || '').trim();

    if (!teamName || teamName.length < 5 || teamName.length > 15) {
      return NextResponse.json(
        { success: false, error: 'Nama tim wajib diisi (5–15 karakter).' },
        { status: 400 }
      );
    }
    if (!teamPassword || teamPassword.length < 6 || teamPassword.length > 100) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi tim harus 6–100 karakter.' },
        { status: 400 }
      );
    }
    if (
      !institution || institution.length > 100 ||
      !domisiliTim || domisiliTim.length > 80 ||
      !jenjang || jenjang.length > 30
    ) {
      return NextResponse.json(
        { success: false, error: 'Asal sekolah/universitas, domisili tim, dan jenjang wajib diisi dengan benar.' },
        { status: 400 }
      );
    }
    if (
      !leaderName || leaderName.length > 100 ||
      !leaderEmail || leaderEmail.length > 120 || !EMAIL_REGEX.test(leaderEmail) ||
      !leaderPhone || !PHONE_REGEX.test(leaderPhone)
    ) {
      return NextResponse.json(
        { success: false, error: 'Data ketua tim (nama, email valid, dan nomor WhatsApp valid) wajib diisi.' },
        { status: 400 }
      );
    }
    if (leaderGameId.length > 60) {
      return NextResponse.json(
        { success: false, error: 'Game ID ketua tim terlalu panjang.' },
        { status: 400 }
      );
    }
    if (competitionId && !['uiux', 'data', 'mlbb', 'valo'].includes(competitionId)) {
      return NextResponse.json(
        { success: false, error: 'Kategori lomba tidak valid.' },
        { status: 400 }
      );
    }

    // Parse & validate team members
    const membersRaw = formData.get('members') as string;
    let members: Array<{ name: string; email: string; phone: string; idNum: string; gameId: string }> = [];
    if (membersRaw) {
      try {
        const parsed = JSON.parse(membersRaw);
        if (Array.isArray(parsed)) {
          members = parsed.slice(0, 10);
        }
      } catch (e) {
        console.error('Failed to parse members JSON', e);
      }
    }

    // Validate payment proof file before creating database records
    const paymentFile = formData.get('paymentProof') as File | null;
    let paymentBuffer: Buffer | null = null;
    if (paymentFile && paymentFile.size > 0) {
      if (paymentFile.size > MAX_PAYMENT_FILE_SIZE) {
        return NextResponse.json(
          { success: false, error: 'Ukuran bukti pembayaran maksimal 5 MB.' },
          { status: 400 }
        );
      }
      const ext = paymentFile.name.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_PAYMENT_EXTS.has(ext) || (paymentFile.type && !ALLOWED_PAYMENT_MIMES.has(paymentFile.type))) {
        return NextResponse.json(
          { success: false, error: 'Bukti pembayaran harus berupa file gambar (JPG, PNG, WEBP) atau PDF.' },
          { status: 400 }
        );
      }
      paymentBuffer = Buffer.from(await paymentFile.arrayBuffer());
      if (!hasValidPaymentMagicBytes(paymentBuffer)) {
        return NextResponse.json(
          { success: false, error: 'Isi file bukti pembayaran tidak valid atau rusak.' },
          { status: 400 }
        );
      }
    }

    // Generate unique Expedition Registration Code
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const prefix = competitionId ? competitionId.toUpperCase().replace(/[^A-Z0-9]/g, '') : 'EXPEDITION';
    const registrationCode = `ISFEST27-${prefix}-${randomDigits}`;

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: 'Database Supabase belum terkonfigurasi.' },
        { status: 500 }
      );
    }

    // Cek apakah pendaftaran lomba yang dipilih sedang dibuka
    if (competitionId && ['uiux', 'data', 'mlbb', 'valo'].includes(competitionId)) {
      const regSettings = await fetchRegistrationSettings(supabase);
      if (!regSettings.lombaOpen[competitionId as LombaKey]) {
        return NextResponse.json(
          { success: false, error: 'Pendaftaran untuk cabang lomba ini sedang ditutup.' },
          { status: 403 }
        );
      }
    }

    // 1. Buat akun login tim di tabel accounts (username = nama tim lowercase)
    const accountUsername = teamName.toLowerCase();
    const { data: accountRow, error: accErr } = await supabase
      .from('accounts')
      .insert({
        username: accountUsername,
        password_hash: 'pending',
        role: 'peserta',
      })
      .select('id, username')
      .single();

    if (accErr) {
      const isDup = accErr.message.includes('duplicate') || accErr.message.includes('unique');
      return NextResponse.json(
        {
          success: false,
          error: isDup
            ? `Nama tim "${teamName}" sudah terdaftar. Silakan gunakan nama tim lain.`
            : accErr.message,
        },
        { status: isDup ? 409 : 400 }
      );
    }

    const { error: pwErr } = await supabase.rpc('set_account_password', {
      p_username: accountUsername,
      p_password: teamPassword,
    });

    if (pwErr) {
      await supabase.from('accounts').delete().eq('id', accountRow.id);
      return NextResponse.json(
        { success: false, error: `Gagal menyimpan kata sandi tim: ${pwErr.message}` },
        { status: 500 }
      );
    }

    // 2. Upload bukti pembayaran & bukti follow ke Backblaze B2 jika ada
    let paymentProofUrl = '';
    if (paymentFile && paymentBuffer) {
      const uploadResult = await uploadToBackblaze({
        buffer: paymentBuffer,
        fileName: `${registrationCode}-${paymentFile.name}`,
        contentType: paymentFile.type || 'image/jpeg',
        folder: 'bukti-pembayaran',
      });

      if (uploadResult.success) {
        paymentProofUrl = uploadResult.fileUrl;
      }
    }

    let followProofUrl = '';
    const followFile = formData.get('followProof') as File | null;
    if (followFile && followFile.size > 0 && followFile.size <= MAX_PAYMENT_FILE_SIZE) {
      const followExt = followFile.name.split('.').pop()?.toLowerCase() || '';
      if (ALLOWED_PAYMENT_EXTS.has(followExt) && ALLOWED_PAYMENT_MIMES.has(followFile.type)) {
        const followBuffer = Buffer.from(await followFile.arrayBuffer());
        if (hasValidPaymentMagicBytes(followBuffer)) {
          const uploadFollow = await uploadToBackblaze({
            buffer: followBuffer,
            fileName: `${registrationCode}-follow-${followFile.name}`,
            contentType: followFile.type || 'image/jpeg',
            folder: 'bukti-follow',
          });
          if (uploadFollow.success) {
            followProofUrl = uploadFollow.fileUrl;
          }
        }
      }
    }

    // 3. Simpan tim ke teams_akademik atau teams_nonakademik
    const isEsport = categoryType === 'esport';
    const teamTable = isEsport ? 'teams_nonakademik' : 'teams_akademik';
    const membersTable = isEsport ? 'team_members_nonakademik' : 'team_members_akademik';

    const JENIS_LOMBA_MAP: Record<string, string> = {
      uiux: 'UI/UX',
      data: 'Datcom',
      mlbb: 'Mobile Legends',
      valo: 'Valorant',
    };
    const jenisLomba = JENIS_LOMBA_MAP[competitionId] || competitionId;

    const { data: insertedTeam, error: teamErr } = await supabase
      .from(teamTable)
      .insert({
        team_name: teamName,
        jenis_lomba: jenisLomba,
        jenjang,
        domisili_tim: domisiliTim,
        bukti_transfer_url: paymentProofUrl || null,
        bukti_follow_url: followProofUrl || null,
        team_password_plain: teamPassword,
        payment_status: 'pending',
        status: 'active',
        account_id: accountRow.id,
      })
      .select('id')
      .single();

    if (teamErr) {
      await supabase.from('accounts').delete().eq('id', accountRow.id);
      return NextResponse.json(
        { success: false, error: `Gagal menyimpan data tim: ${teamErr.message}` },
        { status: 400 }
      );
    }

    // 4. Upload KTM (khusus Akademik) lalu simpan ketua & anggota tim
    const uploadOptionalKtm = async (fieldName: string, label: string): Promise<string | null> => {
      if (isEsport) return null;
      const ktmFile = formData.get(fieldName) as File | null;
      if (!ktmFile || ktmFile.size === 0 || ktmFile.size > MAX_PAYMENT_FILE_SIZE) return null;
      const ext = ktmFile.name.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_PAYMENT_EXTS.has(ext) || !ALLOWED_PAYMENT_MIMES.has(ktmFile.type)) return null;
      const buf = Buffer.from(await ktmFile.arrayBuffer());
      if (!hasValidPaymentMagicBytes(buf)) return null;
      const res = await uploadToBackblaze({
        buffer: buf,
        fileName: `${registrationCode}-${label}-${ktmFile.name}`,
        contentType: ktmFile.type || 'image/jpeg',
        folder: 'ktm-akademik',
      });
      return res.success ? res.fileUrl : null;
    };

    const validMembers = members.filter((m) => m.name && m.name.trim() !== '');
    const leaderKtmUrl = await uploadOptionalKtm('leaderKtm', 'ketua-ktm');
    const memberKtmUrls = await Promise.all(
      validMembers.map((_, idx) => uploadOptionalKtm(`memberKtm_${idx}`, `anggota-${idx + 1}-ktm`))
    );

    const memberRows = [
      {
        team_id: insertedTeam.id,
        nama_lengkap: leaderName,
        no_whatsapp: leaderPhone,
        email: leaderEmail,
        asal_instansi: institution,
        is_captain: true,
        ...(!isEsport ? { ktm_url: leaderKtmUrl } : {}),
        ...(isEsport
          ? { nickname: leaderGameId || '-', id_game: leaderGameId || '-', is_substitute: false }
          : {}),
      },
      ...validMembers.map((m, idx) => ({
        team_id: insertedTeam.id,
        nama_lengkap: m.name.trim(),
        no_whatsapp: m.phone?.trim() || null,
        email: m.email?.trim() || null,
        asal_instansi: institution,
        is_captain: false,
        ...(!isEsport ? { ktm_url: memberKtmUrls[idx] ?? null } : {}),
        ...(isEsport
          ? { nickname: m.gameId?.trim() || '-', id_game: m.gameId?.trim() || '-', is_substitute: false }
          : {}),
      })),
    ];

    const { error: membersErr } = await supabase.from(membersTable).insert(memberRows);
    if (membersErr) {
      console.error('[Supabase Insert Team Members Error]', membersErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        registrationCode,
        username: accountUsername,
        teamId: insertedTeam.id,
      },
      registrationCode,
      paymentProofUrl,
      dbSaved: true,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Registration API Error:', message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
