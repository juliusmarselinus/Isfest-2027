import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminOprecClient from '@/app/admin/(protected)/bph/oprecpanitia/components/AdminOprecClient';

export const metadata: Metadata = {
  title: 'Data Oprec',
};

export default async function BphOprecPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo', 'oprec'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]" style={{ fontFamily: 'Cinzel, serif' }}>
          DATA OPREC <span className="text-[#fde047]">PANITIA</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          Lihat &amp; kelola data pendaftar open recruitment panitia
        </p>
      </div>

      <AdminOprecClient />
    </div>
  );
}
