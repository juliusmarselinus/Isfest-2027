import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminKasClient from '@/components/admin/AdminKasClient';

export const metadata: Metadata = {
  title: 'Kas Panitia',
};

export default async function BphKasPage() {
  const session = await getSession();
  if (!session || session.role !== 'bph') {
    redirect('/admin');
  }

  return (
    <div className="relative">
      {/* Bright Daytime Jungle Background for Kas BPH */}
      <div aria-hidden="true" className="fixed inset-0 md:left-[220px] z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/assets/adventure/kas-bg.webp)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.42) 0%, rgba(4,12,8,0.28) 50%, rgba(4,12,8,0.55) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 space-y-6">
        <div className="space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            DASHBOARD KAS <span className="text-[#fde047]">PANITIA · BPH</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
            Pantau target pemasukan kas, verifikasi bukti transfer &amp; atur nominal denda aktual.
          </p>
        </div>

        <AdminKasClient />
      </div>
    </div>
  );
}
