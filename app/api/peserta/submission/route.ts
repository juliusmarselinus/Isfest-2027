import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';

function normalizeOptionalUrl(raw: unknown): { valid: boolean; value: string | null } {
  const val = String(raw || '').trim();
  if (!val) return { valid: true, value: null };
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, value: null };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: null };
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'peserta') {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const { data: team, error: teamErr } = await admin
    .from('teams_akademik')
    .select('id, jenis_lomba')
    .eq('account_id', session.id)
    .maybeSingle();

  if (teamErr) {
    return Response.json({ error: teamErr.message }, { status: 500 });
  }
  if (!team) {
    return Response.json(
      { error: 'Pengumpulan karya hanya tersedia untuk peserta lomba Akademik.' },
      { status: 404 }
    );
  }

  const body = await req.json();
  const driveCheck = normalizeOptionalUrl(body.link_drive);
  if (!driveCheck.valid) {
    return Response.json(
      { error: 'Format Link Google Drive tidak valid. Awali dengan https://' },
      { status: 400 }
    );
  }

  const isUiux = team.jenis_lomba.toLowerCase().includes('ui');
  const updates: { link_drive: string | null; link_figma?: string | null } = {
    link_drive: driveCheck.value,
  };

  if (isUiux) {
    const figmaCheck = normalizeOptionalUrl(body.link_figma);
    if (!figmaCheck.valid) {
      return Response.json(
        { error: 'Format Link Figma tidak valid. Awali dengan https://' },
        { status: 400 }
      );
    }
    updates.link_figma = figmaCheck.value;
  }

  const { data: updated, error: updErr } = await admin
    .from('teams_akademik')
    .update(updates)
    .eq('id', team.id)
    .select('id, link_drive, link_figma')
    .single();

  if (updErr) {
    return Response.json({ error: updErr.message }, { status: 400 });
  }

  return Response.json({ team: updated });
}
