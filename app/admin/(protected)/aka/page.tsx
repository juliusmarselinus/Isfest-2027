import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminTeamsClient from '@/components/admin/AdminTeamsClient';

export const metadata: Metadata = {
  title: 'Tim Akademik',
};

export default async function AdminAkaPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo', 'akademik'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          TIM AKADEMIK · WAYFINDERS
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          Kelola pendaftaran &amp; verifikasi tim UI/UX Competition &amp; Data Competition
        </p>
      </div>

      <AdminTeamsClient category="akademik" />
    </div>
  );
}
