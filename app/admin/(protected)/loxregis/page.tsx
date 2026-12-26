import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminLoRegisClient from '@/components/admin/AdminLoRegisClient';

export const metadata: Metadata = {
  title: 'LO x Regis',
};

export default async function AdminLoRegisPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          LO x REGIS · COMPANION
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          Pantau seluruh pendaftaran lomba &amp; open recruitment panitia
        </p>
      </div>

      <AdminLoRegisClient />
    </div>
  );
}
