import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

const ALLOWED_ROLES = ['bph', 'lo'];

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [akRes, nonAkRes, oprecRes, panitiaRes] = await Promise.all([
    admin.from('teams_akademik').select('id', { count: 'exact', head: true }),
    admin.from('teams_nonakademik').select('id', { count: 'exact', head: true }),
    admin.from('oprec_panitia').select('id', { count: 'exact', head: true }),
    admin.from('panitia').select('id', { count: 'exact', head: true }),
  ]);

  return Response.json({
    akademikTeams: akRes.count ?? 0,
    nonAkademikTeams: nonAkRes.count ?? 0,
    oprecApplicants: oprecRes.count ?? 0,
    activePanitia: panitiaRes.count ?? 0,
  });
}
