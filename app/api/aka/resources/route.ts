import { NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { uploadToBackblaze } from '@/lib/backblaze';
import { fetchAkaResources, normalizeResourceConfig, type AkaCompKey } from '@/lib/aka-resources';

const ALLOWED_ROLES = ['bph', 'lo', 'akademik'];
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export async function GET() {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return Response.json({ error: 'Database belum terkonfigurasi' }, { status: 500 });
  }

  const resources = await fetchAkaResources(admin);
  return Response.json({ resources });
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
  const comp: AkaCompKey = body.comp === 'datcom' ? 'datcom' : 'uiux';
  const key = comp === 'datcom' ? 'aka_resources_datcom' : 'aka_resources_uiux';
  const config = normalizeResourceConfig(body.config);

  if (config.unlock_at && Number.isNaN(Date.parse(config.unlock_at))) {
    return Response.json({ error: 'Format tanggal rilis tidak valid' }, { status: 400 });
  }

  const { error } = await admin.from('site_settings').upsert(
    {
      key,
      value: config,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ comp, config });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return Response.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const comp: AkaCompKey = formData.get('comp') === 'datcom' ? 'datcom' : 'uiux';
  const field = String(formData.get('field') || 'file').replace(/[^a-z_]/g, '');

  if (!file || file.size === 0) {
    return Response.json({ error: 'File wajib dipilih' }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json({ error: 'Ukuran file maksimal 25 MB' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploadResult = await uploadToBackblaze({
    buffer,
    fileName: `${comp}-${field}-${file.name}`,
    contentType: file.type || 'application/pdf',
    folder: 'aka-resources',
  });

  if (!uploadResult.success) {
    return Response.json({ error: uploadResult.error || 'Gagal mengunggah file' }, { status: 500 });
  }

  return Response.json({ url: uploadResult.fileUrl }, { status: 201 });
}
