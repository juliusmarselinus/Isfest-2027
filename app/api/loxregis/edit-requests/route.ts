import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const VIEW_ROLES = ['bph', 'lo', 'lo_anggota'];
const APPROVE_ROLES = ['bph', 'lo'];

export async function GET() {
  const session = await getSession();
  if (!session || !VIEW_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const { data, error } = await admin
    .from('lo_edit_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ requests: data || [] });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !VIEW_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const team_id = String(body.team_id || '').trim();
  const category = body.category === 'nonakademik' ? 'nonakademik' : 'akademik';
  const team_name = String(body.team_name || '').trim();
  const jenis_lomba = String(body.jenis_lomba || '').trim();
  const payload = body.payload || {};

  if (!team_id || !team_name) {
    return Response.json({ error: 'Data tim tidak lengkap' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('lo_edit_requests')
    .insert({
      team_id,
      category,
      team_name,
      jenis_lomba,
      requested_by: session.username,
      status: 'pending',
      payload,
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ request: data }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !APPROVE_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const body = await req.json();
  const id = String(body.id || '').trim();
  const decision = body.decision === 'approved' ? 'approved' : body.decision === 'rejected' ? 'rejected' : '';

  if (!id || !decision) {
    return Response.json({ error: 'ID dan keputusan tidak valid' }, { status: 400 });
  }

  const { data: reqRow, error: fetchErr } = await admin
    .from('lo_edit_requests')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !reqRow) {
    return Response.json({ error: 'Permintaan edit tidak ditemukan' }, { status: 404 });
  }

  if (decision === 'approved') {
    const teamTable = reqRow.category === 'nonakademik' ? 'teams_nonakademik' : 'teams_akademik';
    const memberTable =
      reqRow.category === 'nonakademik' ? 'team_members_nonakademik' : 'team_members_akademik';
    const payload = (reqRow.payload || {}) as {
      new_team_name?: string;
      members?: Array<{
        id?: string;
        nama_lengkap?: string;
        no_whatsapp?: string;
        asal_instansi?: string;
        nickname?: string;
        id_game?: string;
      }>;
    };

    if (payload.new_team_name && payload.new_team_name.trim()) {
      await admin
        .from(teamTable)
        .update({ team_name: payload.new_team_name.trim() })
        .eq('id', reqRow.team_id);
    }

    if (Array.isArray(payload.members)) {
      for (const m of payload.members) {
        if (!m.id) continue;
        const updates: Record<string, string | null> = {};
        if (m.nama_lengkap !== undefined) updates.nama_lengkap = m.nama_lengkap.trim();
        if (m.no_whatsapp !== undefined) updates.no_whatsapp = m.no_whatsapp.trim() || null;
        if (m.asal_instansi !== undefined) updates.asal_instansi = m.asal_instansi.trim() || null;
        if (reqRow.category === 'nonakademik') {
          if (m.nickname !== undefined) updates.nickname = m.nickname.trim() || null;
          if (m.id_game !== undefined) updates.id_game = m.id_game.trim() || null;
        }
        await admin.from(memberTable).update(updates).eq('id', m.id);
      }
    }
  }

  const { data: updated, error: updErr } = await admin
    .from('lo_edit_requests')
    .update({
      status: decision,
      reviewed_by: session.username,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (updErr) {
    return Response.json({ error: updErr.message }, { status: 400 });
  }

  return Response.json({ request: updated });
}
