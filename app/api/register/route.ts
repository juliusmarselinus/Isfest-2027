import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';

export async function POST(req: NextRequest) {
  try {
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

    if (!teamName || teamName.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Nama tim wajib diisi (minimal 3 karakter).' },
        { status: 400 }
      );
    }
    if (!teamPassword || teamPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Kata sandi tim minimal 6 karakter.' },
        { status: 400 }
      );
    }
    if (!institution || !domisiliTim || !jenjang) {
      return NextResponse.json(
        { success: false, error: 'Asal sekolah/universitas, domisili tim, dan jenjang wajib diisi.' },
        { status: 400 }
      );
    }
    if (!leaderName || !leaderEmail || !leaderPhone) {
      return NextResponse.json(
        { success: false, error: 'Data ketua tim (nama, email, WhatsApp) wajib diisi.' },
        { status: 400 }
      );
    }

    // Parse team members
    const membersRaw = formData.get('members') as string;
    let members: Array<{ name: string; email: string; phone: string; idNum: string; gameId: string }> = [];
    if (membersRaw) {
      try {
        members = JSON.parse(membersRaw);
      } catch (e) {
        console.error('Failed to parse members JSON', e);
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

    // 2. Upload bukti pembayaran ke Backblaze B2 jika ada
    const paymentFile = formData.get('paymentProof') as File | null;
    let paymentProofUrl = '';

    if (paymentFile && paymentFile.size > 0) {
      const arrayBuffer = await paymentFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResult = await uploadToBackblaze({
        buffer,
        fileName: `${registrationCode}-${paymentFile.name}`,
        contentType: paymentFile.type || 'image/jpeg',
        folder: 'bukti-pembayaran',
      });

      if (uploadResult.success) {
        paymentProofUrl = uploadResult.fileUrl;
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

    // 4. Simpan ketua & anggota tim ke team_members_akademik / team_members_nonakademik
    const validMembers = members.filter((m) => m.name && m.name.trim() !== '');
    const memberRows = [
      {
        team_id: insertedTeam.id,
        nama_lengkap: leaderName,
        no_whatsapp: leaderPhone,
        email: leaderEmail,
        asal_instansi: institution,
        is_captain: true,
        ...(isEsport
          ? { nickname: leaderGameId || '-', id_game: leaderGameId || '-', is_substitute: false }
          : {}),
      },
      ...validMembers.map((m) => ({
        team_id: insertedTeam.id,
        nama_lengkap: m.name.trim(),
        no_whatsapp: m.phone?.trim() || null,
        email: m.email?.trim() || null,
        asal_instansi: institution,
        is_captain: false,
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
