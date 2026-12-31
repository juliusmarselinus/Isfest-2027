import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import {
  DEFAULT_REGISTRATION_SETTINGS,
  fetchRegistrationSettings,
  normalizeRegistrationSettings,
} from '@/lib/registration-settings';

const ALLOWED_ROLES = ['bph', 'lo'];

export async function GET() {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ settings: DEFAULT_REGISTRATION_SETTINGS });
  }

  const settings = await fetchRegistrationSettings(admin);
  return Response.json({ settings });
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
  const settings = normalizeRegistrationSettings(body.settings ?? body);

  const { error } = await admin.from('site_settings').upsert(
    {
      key: 'lomba_registration_settings',
      value: settings,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ settings });
}
