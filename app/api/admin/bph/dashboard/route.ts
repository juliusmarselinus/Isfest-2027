import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== 'bph') {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const [akRes, nonAkRes] = await Promise.all([
    admin.from('teams_akademik').select('id, payment_status'),
    admin.from('teams_nonakademik').select('id, payment_status'),
  ]);

  if (akRes.error || nonAkRes.error) {
    return Response.json(
      { error: akRes.error?.message || nonAkRes.error?.message },
      { status: 500 }
    );
  }

  const allTeams = [...(akRes.data || []), ...(nonAkRes.data || [])];
  const pending = allTeams.filter((t) => t.payment_status === 'pending').length;
  const verified = allTeams.filter((t) => t.payment_status === 'verified').length;

  return Response.json({
    total: allTeams.length,
    pending,
    verified,
  });
}
