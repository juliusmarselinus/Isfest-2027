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
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]" style={{ fontFamily: 'Cinzel, serif' }}>
          LO x REGIS · <span className="text-[#fde047]">COMPANION</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          Pantau seluruh pendaftaran lomba &amp; open recruitment panitia
        </p>
      </div>

      <AdminLoRegisClient />
    </div>
  );
}
