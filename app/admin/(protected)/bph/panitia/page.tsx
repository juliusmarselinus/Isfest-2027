import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminPanitiaClient from '@/app/admin/(protected)/bph/panitia/components/AdminPanitiaClient';

export const metadata: Metadata = {
  title: 'Divisi & Panitia',
};

export default async function BphPanitiaPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding'].includes(session.role)) {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]" style={{ fontFamily: 'Cinzel, serif' }}>
          DIVISI &amp; <span className="text-[#fde047]">PANITIA</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          Struktur divisi &amp; daftar panitia aktif ISFEST 2027
        </p>
      </div>

      <AdminPanitiaClient />
    </div>
  );
}
