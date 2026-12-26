import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminOprecClient from '@/components/admin/AdminOprecClient';
import BphOprecToggle from '@/components/admin/BphOprecToggle';

export const metadata: Metadata = {
  title: 'Data Oprec',
};

export default async function BphOprecPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          DATA OPREC PANITIA
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          Review pendaftar open recruitment &amp; terima ke panitia aktif
        </p>
      </div>

      {session.role === 'bph' && <BphOprecToggle />}
      <AdminOprecClient />
    </div>
  );
}
