import { NextRequest } from 'next/server';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSession } from '@/lib/session';
import { getBackblazeClient } from '@/lib/backblaze';

const ALLOWED_ROLES = ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding'];
const bucketName = process.env.BACKBLAZE_BUCKET_NAME || 'isfest2027-storage';

function extractKeyFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    // Format: https://s3.<region>.backblazeb2.com/<bucketName>/<key>
    const parts = parsed.pathname.replace(/^\/+/, '').split('/');
    if (parts[0] === bucketName && parts.length > 1) {
      return decodeURIComponent(parts.slice(1).join('/'));
    }
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  } catch {
    return rawUrl.replace(/^\/+/, '') || null;
  }
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || !ALLOWED_ROLES.includes(session.role)) {
    return new Response('Unauthorized', { status: 403 });
  }

  const rawUrl = req.nextUrl.searchParams.get('url') || '';
  if (!rawUrl) {
    return new Response('Missing url parameter', { status: 400 });
  }

  const key = extractKeyFromUrl(rawUrl);
  if (!key) {
    return new Response('Invalid file key', { status: 400 });
  }

  const client = getBackblazeClient();
  if (!client) {
    return new Response('Backblaze not configured', { status: 500 });
  }

  try {
    const obj = await client.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
      })
    );

    const bytes = await obj.Body?.transformToByteArray();
    if (!bytes) {
      return new Response('File empty', { status: 404 });
    }

    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        'Content-Type': obj.ContentType || 'image/webp',
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (err) {
    console.error('[B2 File Proxy] Error:', err);
    return new Response('Gagal mengambil file dari Backblaze', { status: 404 });
  }
}
