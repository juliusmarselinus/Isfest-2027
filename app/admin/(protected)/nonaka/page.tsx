import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminTeamsClient from '@/app/admin/(protected)/aka/components/AdminTeamsClient';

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
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]" style={{ fontFamily: 'Cinzel, serif' }}>
          TIM NON-AKADEMIK · <span className="text-[#fde047]">CAMPFIRE</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          Kelola pendaftaran &amp; verifikasi tim Mobile Legends &amp; Valorant
        </p>
      </div>

      <AdminTeamsClient category="nonakademik" />
    </div>
  );
}
