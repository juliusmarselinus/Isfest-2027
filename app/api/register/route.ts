import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, RegistrationRecord, TeamMemberRecord } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const competitionId = formData.get('competitionId') as string;
    const competitionTitle = formData.get('competitionTitle') as string;
    const categoryType = (formData.get('categoryType') as 'academic' | 'esport') || 'academic';
    const teamName = formData.get('teamName') as string;
    const institution = formData.get('institution') as string;

    const leaderName = formData.get('leaderName') as string;
    const leaderEmail = formData.get('leaderEmail') as string;
    const leaderWhatsapp = formData.get('leaderWhatsapp') as string;
    const leaderIdNumber = (formData.get('leaderIdNumber') as string) || '';
    const leaderGameId = (formData.get('leaderGameId') as string) || '';
    const totalAmount = (formData.get('totalAmount') as string) || 'Rp 0';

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
    const registrationCode = `EXPEDITION-${prefix}-${randomDigits}`;

    // Handle File Upload to Backblaze B2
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

    // Insert to Supabase Database
    const supabase = getSupabaseAdmin();
    let dbSuccess = false;
    let dbErrorMsg = '';

    if (supabase) {
      const regData: RegistrationRecord = {
        registration_code: registrationCode,
        competition_id: competitionId,
        competition_title: competitionTitle,
        category_type: categoryType,
        team_name: teamName,
        institution,
        leader_name: leaderName,
        leader_email: leaderEmail,
        leader_whatsapp: leaderWhatsapp,
        leader_id_number: leaderIdNumber,
        leader_game_id: leaderGameId,
        payment_proof_url: paymentProofUrl,
        payment_status: 'pending',
        total_amount: totalAmount,
      };

      const { data: insertedReg, error: regError } = await supabase
        .from('registrations')
        .insert([regData])
        .select()
        .single();

      if (regError) {
        console.error('[Supabase Insert Registration Error]', regError);
        dbErrorMsg = regError.message;
      } else if (insertedReg && members.length > 0) {
        const teamMemberRows: TeamMemberRecord[] = members
          .filter((m) => m.name && m.name.trim() !== '')
          .map((m) => ({
            registration_id: insertedReg.id,
            name: m.name,
            email: m.email,
            phone: m.phone,
            id_number: m.idNum,
            game_id: m.gameId,
            role: 'member',
          }));

        if (teamMemberRows.length > 0) {
          const { error: membersError } = await supabase
            .from('team_members')
            .insert(teamMemberRows);

          if (membersError) {
            console.error('[Supabase Insert Members Error]', membersError);
          }
        }
        dbSuccess = true;
      } else {
        dbSuccess = true;
      }
    } else {
      console.warn('[Supabase] Client not configured. Running in local simulation mode.');
    }

    return NextResponse.json({
      success: true,
      registrationCode,
      paymentProofUrl,
      dbSaved: dbSuccess,
      dbNotice: !supabase
        ? 'Supabase belum dikonfigurasi di .env.local, data disimulasikan.'
        : dbErrorMsg
        ? `Tercatat dengan catatan: ${dbErrorMsg}`
        : 'Data berhasil tersimpan di database Supabase.',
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
