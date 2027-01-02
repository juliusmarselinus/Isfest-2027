import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { normalizeJenisDenda } from '../jenis-denda/route';

const KOOR_ROLES = ['sponsorfunding', 'bph'];
const ALLOWED_ROLES = ['sponsorfunding', 'bph', 'funding_anggota'];

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  // Jika anggota funding: hanya kembalikan divisi, panitia, dan denda yang di-plot ke akunnya
  if (session.role === 'funding_anggota') {
    const { data: myAssigns, error: assignErr } = await admin
      .from('funding_assignments')
      .select('divisi')
      .eq('account_id', session.id);

    if (assignErr) {
      return Response.json({ error: assignErr.message }, { status: 500 });
    }

    const assignedNames = (myAssigns || []).map((a) => a.divisi);
    if (assignedNames.length === 0) {
      return Response.json({
        isPlotted: false,
        divisions: [],
        panitia: [],
        denda: [],
      });
    }

    const [divRes, panitiaRes, jenisRes] = await Promise.all([
      admin.from('divisions').select('name, fungsi').in('name', assignedNames).order('name'),
      admin.from('panitia').select('id, nim, nama, divisi, jabatan').in('divisi', assignedNames).order('nama'),
      admin.from('site_settings').select('value').eq('key', 'funding_jenis_denda').maybeSingle(),
    ]);

    if (divRes.error || panitiaRes.error) {
      return Response.json(
        { error: divRes.error?.message || panitiaRes.error?.message },
        { status: 500 }
      );
    }

    const panitiaList = panitiaRes.data || [];
    const nims = panitiaList.map((p) => p.nim);
    let dendaList: unknown[] = [];

    if (nims.length > 0) {
      const { data: dendaData, error: dendaErr } = await admin
        .from('denda')
        .select('*')
        .in('nim', nims)
        .order('created_at', { ascending: false });

      if (dendaErr) {
        return Response.json({ error: dendaErr.message }, { status: 500 });
      }
      dendaList = dendaData || [];
    }

    const sortedDivs = [...(divRes.data || [])].sort((a, b) => {
      if (a.name === 'Guiders') return -1;
      if (b.name === 'Guiders') return 1;
      return a.name.localeCompare(b.name);
    });

    return Response.json({
      isPlotted: true,
      divisions: sortedDivs,
      panitia: panitiaList,
      denda: dendaList,
      jenisDenda: normalizeJenisDenda(jenisRes.data?.value),
    });
  }

  // Koor (sponsorfunding / bph): akses semua divisi, anggota, dan plotting
  const [divRes, panitiaRes, dendaRes, membersRes, assignRes, jenisRes] = await Promise.all([
    admin.from('divisions').select('name, fungsi').order('name'),
    admin.from('panitia').select('id, nim, nama, divisi, jabatan').order('nama'),
    admin.from('denda').select('*').order('created_at', { ascending: false }),
    admin.from('accounts').select('id, username, role, created_at').eq('role', 'funding_anggota').order('username'),
    admin.from('funding_assignments').select('id, account_id, divisi'),
    admin.from('site_settings').select('value').eq('key', 'funding_jenis_denda').maybeSingle(),
  ]);

  if (divRes.error || panitiaRes.error || dendaRes.error) {
    return Response.json(
      { error: divRes.error?.message || panitiaRes.error?.message || dendaRes.error?.message },
      { status: 500 }
    );
  }

  const migrationMissing = Boolean(assignRes.error && assignRes.error.message.includes('funding_assignments'));

  const sortedDivs = [...(divRes.data || [])].sort((a, b) => {
    if (a.name === 'Guiders') return -1;
    if (b.name === 'Guiders') return 1;
    return a.name.localeCompare(b.name);
  });

  return Response.json({
    divisions: sortedDivs,
    panitia: panitiaRes.data || [],
    denda: dendaRes.data || [],
    members: KOOR_ROLES.includes(session.role) ? (membersRes.data || []) : [],
    assignments: migrationMissing ? [] : (assignRes.data || []),
    migrationMissing,
    jenisDenda: normalizeJenisDenda(jenisRes.data?.value),
  });
}
