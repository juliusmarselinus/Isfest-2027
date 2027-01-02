import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const VIEW_ROLES = ['bph', 'lo', 'lo_anggota'];
const ADMIN_ROLES = ['bph', 'lo'];

export async function GET() {
  const session = await getSession();
  if (!session || !VIEW_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [akTeamsRes, nonAkTeamsRes, akMembersRes, nonAkMembersRes, panitiaRes] = await Promise.all([
    admin.from('teams_akademik').select('*').order('created_at', { ascending: false }),
    admin.from('teams_nonakademik').select('*').order('created_at', { ascending: false }),
    admin.from('team_members_akademik').select('*').order('is_captain', { ascending: false }),
    admin.from('team_members_nonakademik').select('*').order('is_captain', { ascending: false }),
    admin
      .from('panitia')
      .select('id, nim, nama, divisi, jabatan, no_whatsapp')
      .ilike('divisi', '%companion%')
      .order('nama', { ascending: true }),
  ]);

  const firstErr =
    akTeamsRes.error ||
    nonAkTeamsRes.error ||
    akMembersRes.error ||
    nonAkMembersRes.error ||
    panitiaRes.error;

  if (firstErr) {
    return Response.json({ error: firstErr.message }, { status: 500 });
  }

  const canSeePassword = ADMIN_ROLES.includes(session.role);
  const sanitizeTeam = <T extends Record<string, unknown>>(t: T, cat: 'akademik' | 'nonakademik') => {
    if (canSeePassword) return { ...t, category: cat };
    const { team_password_plain: _omit, ...rest } = t;
    return { ...rest, category: cat };
  };

  const teams = [
    ...(akTeamsRes.data || []).map((t) => sanitizeTeam(t, 'akademik')),
    ...(nonAkTeamsRes.data || []).map((t) => sanitizeTeam(t, 'nonakademik')),
  ].sort((a, b) => new Date(String(b.created_at)).getTime() - new Date(String(a.created_at)).getTime());

  const members = [
    ...(akMembersRes.data || []).map((m) => ({ ...m, category: 'akademik' as const })),
    ...(nonAkMembersRes.data || []).map((m) => ({ ...m, category: 'nonakademik' as const })),
  ];

  return Response.json({
    teams,
    members,
    loMembers: panitiaRes.data || [],
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !VIEW_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const action = String(body.action || '').trim();
  const id = String(body.id || '').trim();
  const category = body.category === 'nonakademik' ? 'nonakademik' : 'akademik';
  const table = category === 'akademik' ? 'teams_akademik' : 'teams_nonakademik';

  if (!id) {
    return Response.json({ error: 'ID tim wajib diisi' }, { status: 400 });
  }

  if (action === 'toggle_check') {
    const is_data_correct = Boolean(body.is_data_correct);
    const { data, error } = await admin
      .from(table)
      .update({ is_data_correct })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ team: { ...data, category } });
  }

  if (!ADMIN_ROLES.includes(session.role)) {
    return Response.json({ error: 'Hanya Koor LO x Regis / BPH yang dapat melakukan aksi ini' }, { status: 403 });
  }

  if (action === 'payment') {
    const payment_status = String(body.payment_status || '').trim();
    if (!['pending', 'verified', 'rejected'].includes(payment_status)) {
      return Response.json({ error: 'Status pembayaran tidak valid' }, { status: 400 });
    }

    const { data, error } = await admin
      .from(table)
      .update({ payment_status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ team: { ...data, category } });
  }

  if (action === 'plot_lo') {
    const loPanitiaId = body.lo_panitia_id ? String(body.lo_panitia_id).trim() : null;

    if (loPanitiaId) {
      const { data: panitiaRow, error: panErr } = await admin
        .from('panitia')
        .select('id, nama, divisi, no_whatsapp')
        .eq('id', loPanitiaId)
        .maybeSingle();

      if (panErr || !panitiaRow) {
        return Response.json({ error: 'Data anggota LO tidak ditemukan' }, { status: 404 });
      }

      const wa = String(panitiaRow.no_whatsapp || '').trim();
      if (!wa) {
        return Response.json(
          {
            error: `No. WhatsApp ${panitiaRow.nama} belum tercantum. Lengkapi No. WA di tab Anggota LO sebelum melakukan plotting.`,
          },
          { status: 400 }
        );
      }
    }

    const { data, error } = await admin
      .from(table)
      .update({ lo_panitia_id: loPanitiaId })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ team: { ...data, category } });
  }

  if (action === 'reset_password') {
    const newPassword = String(body.new_password || '').trim();
    if (newPassword.length < 6) {
      return Response.json({ error: 'Password minimal 6 karakter' }, { status: 400 });
    }

    const { data: teamRow, error: teamErr } = await admin
      .from(table)
      .select('id, team_name, account_id')
      .eq('id', id)
      .maybeSingle();

    if (teamErr || !teamRow) {
      return Response.json({ error: 'Tim tidak ditemukan' }, { status: 404 });
    }

    let username = teamRow.team_name.toLowerCase();
    if (teamRow.account_id) {
      const { data: acc } = await admin
        .from('accounts')
        .select('username')
        .eq('id', teamRow.account_id)
        .maybeSingle();
      if (acc?.username) username = acc.username;
    }

    const { error: rpcErr } = await admin.rpc('set_account_password', {
      p_username: username,
      p_password: newPassword,
    });
    if (rpcErr) {
      return Response.json({ error: rpcErr.message }, { status: 400 });
    }

    const { data: updated, error: updErr } = await admin
      .from(table)
      .update({ team_password_plain: newPassword })
      .eq('id', id)
      .select()
      .single();

    if (updErr) {
      return Response.json({ error: updErr.message }, { status: 400 });
    }
    return Response.json({ team: { ...updated, category } });
  }

  return Response.json({ error: 'Aksi tidak dikenali' }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !ADMIN_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const id = String(req.nextUrl.searchParams.get('id') || '').trim();
  const category = req.nextUrl.searchParams.get('category') === 'nonakademik' ? 'nonakademik' : 'akademik';
  const table = category === 'akademik' ? 'teams_akademik' : 'teams_nonakademik';
  const membersTable = category === 'akademik' ? 'team_members_akademik' : 'team_members_nonakademik';

  if (!id) {
    return Response.json({ error: 'ID tim wajib diisi' }, { status: 400 });
  }

  const { data: teamRow, error: fetchErr } = await admin
    .from(table)
    .select('id, account_id')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !teamRow) {
    return Response.json({ error: 'Tim tidak ditemukan' }, { status: 404 });
  }

  await admin.from(membersTable).delete().eq('team_id', id);
  const { error: delTeamErr } = await admin.from(table).delete().eq('id', id);
  if (delTeamErr) {
    return Response.json({ error: delTeamErr.message }, { status: 400 });
  }

  if (teamRow.account_id) {
    await admin.from('accounts').delete().eq('id', teamRow.account_id);
  }

  return Response.json({ deleted: true, id });
}
