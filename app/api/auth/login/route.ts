import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseAdmin } from '@/lib/supabase';
import { createSessionToken, makeSessionCookie } from '@/lib/session';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rate = checkRateLimit(req, 'login', { limit: 10, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return Response.json(
        { error: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const username: string = (body.username || '').toLowerCase().trim();
    const password: string = body.password || '';

    if (!username || !password) {
      return Response.json({ error: 'Username dan password wajib diisi' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return Response.json({ error: 'Server tidak terkonfigurasi' }, { status: 500 });
    }

    const { data, error } = await admin.rpc('verify_login', {
      p_username: username,
      p_password: password,
    });

    if (error) {
      console.error('[Login] RPC error:', error.message);
      return Response.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return Response.json({ error: 'Username atau password salah' }, { status: 401 });
    }

    const user = data[0] as { id: string; username: string; role: string };
    const effectiveRole = user.username === 'oprec' ? 'oprec' : user.role;
    const token = createSessionToken({ id: user.id, username: user.username, role: effectiveRole });

    const cookieStore = await cookies();
    cookieStore.set(makeSessionCookie(token));

    return Response.json({ success: true, role: effectiveRole, username: user.username });
  } catch (err) {
    console.error('[Login] Unexpected error:', err);
    return Response.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
