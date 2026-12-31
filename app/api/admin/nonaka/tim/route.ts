import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['bph', 'lo', 'nonakademik'];

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [teamsRes, membersRes] = await Promise.all([
    admin.from('teams_nonakademik').select('*').order('created_at', { ascending: false }),
    admin.from('team_members_nonakademik').select('*').order('is_captain', { ascending: false }),
  ]);

  if (teamsRes.error || membersRes.error) {
    return Response.json(
      { error: teamsRes.error?.message || membersRes.error?.message },
      { status: 500 }
    );
  }

  return Response.json({
    teams: teamsRes.data || [],
    members: membersRes.data || [],
  });
}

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
  const payment_status = String(body.payment_status || '').trim();

  if (!id || !['pending', 'verified', 'rejected'].includes(payment_status)) {
    return Response.json({ error: 'ID dan status pembayaran tidak valid' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('teams_nonakademik')
    .update({ payment_status })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ team: data });
}
