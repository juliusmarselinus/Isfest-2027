import { NextRequest } from 'next/server';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getBackblazeClient } from '@/lib/backblaze';
import { fetchAkaResources, isResourceUnlocked, type AkaCompKey } from '@/lib/aka-resources';

const bucketName = process.env.BACKBLAZE_BUCKET_NAME || 'isfest2027-storage';
const ALLOWED_FIELDS = new Set(['guidebook_url', 'rubrik_pdf_url', 'soal_pdf_url', 'dataset_url']);

function extractBackblazeKey(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname.endsWith('.backblazeb2.com')) return null;
    const parts = parsed.pathname.replace(/^\/+/, '').split('/');
    const key =
      parts[0] === bucketName && parts.length > 1
        ? decodeURIComponent(parts.slice(1).join('/'))
        : decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
    if (!key || key.includes('..')) return null;
    return key;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return new Response('Unauthorized', { status: 403 });
  }

  const comp: AkaCompKey = req.nextUrl.searchParams.get('comp') === 'datcom' ? 'datcom' : 'uiux';
  const field = req.nextUrl.searchParams.get('field') || '';
  if (!ALLOWED_FIELDS.has(field)) {
    return new Response('Invalid resource field', { status: 400 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return new Response('Database not configured', { status: 500 });
  }

  const isAdmin = ['bph', 'lo', 'akademik'].includes(session.role);
  if (!isAdmin) {
    const { data: team } = await admin
      .from('teams_akademik')
      .select('jenis_lomba')
      .eq('account_id', session.id)
      .maybeSingle();

    if (!team) {
      return new Response('Forbidden', { status: 403 });
    }
    const teamIsUiux = team.jenis_lomba.toLowerCase().includes('ui');
    if ((comp === 'uiux' && !teamIsUiux) || (comp === 'datcom' && teamIsUiux)) {
      return new Response('Forbidden', { status: 403 });
    }
  }

  const bundle = await fetchAkaResources(admin);
  const config = comp === 'datcom' ? bundle.datcom : bundle.uiux;

  // Guidebook can be opened anytime if set; Soal, Dataset, & Rubrik require unlock_at <= now for peserta
  if (!isAdmin && field !== 'guidebook_url' && !isResourceUnlocked(config.unlock_at)) {
    return new Response('Berkas belum dibuka sesuai jadwal rilis.', { status: 403 });
  }

  const targetUrl = config[field as keyof typeof config];
  if (!targetUrl) {
    return new Response('Berkas belum tersedia', { status: 404 });
  }

  const b2Key = extractBackblazeKey(targetUrl);
  if (!b2Key) {
    return Response.redirect(targetUrl, 302);
  }

  const client = getBackblazeClient();
  if (!client) {
    return new Response('Backblaze not configured', { status: 500 });
  }

  const obj = await client.send(
    new GetObjectCommand({
      Bucket: bucketName,
      Key: b2Key,
    })
  );
  const bytes = await obj.Body?.transformToByteArray();
  if (!bytes) {
    return new Response('File empty', { status: 404 });
  }

  const rawType = (obj.ContentType || 'application/pdf').split(';')[0].trim().toLowerCase();
  const isPdf = rawType === 'application/pdf';

  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: {
      'Content-Type': rawType,
      'Content-Disposition': isPdf ? 'inline' : 'attachment',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, max-age=300',
    },
  });
}
