import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminTeamsClient from '@/components/admin/AdminTeamsClient';

export const metadata: Metadata = {
  title: 'Tim Non-Akademik',
};

export default async function AdminNonAkaPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo', 'nonakademik'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          TIM NON-AKADEMIK · CAMPFIRE
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          Kelola pendaftaran &amp; verifikasi tim Mobile Legends &amp; Valorant
        </p>
      </div>

      <AdminTeamsClient category="nonakademik" />
    </div>
  );
}
