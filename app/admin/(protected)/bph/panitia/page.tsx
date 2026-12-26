import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminPanitiaClient from '@/components/admin/AdminPanitiaClient';

export const metadata: Metadata = {
  title: 'Divisi & Panitia',
};

export default async function BphPanitiaPage() {
  const session = await getSession();
  if (!session || session.role === 'funding_anggota') {
    redirect('/admin');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          DIVISI &amp; PANITIA
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          Struktur divisi &amp; daftar panitia aktif ISFEST 2027
        </p>
      </div>

      <AdminPanitiaClient />
    </div>
  );
}
