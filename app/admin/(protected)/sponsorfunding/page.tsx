import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import FundingKoorClient from '@/app/admin/(protected)/sponsorfunding/components/FundingKoorClient';
import FundingAnggotaClient from '@/app/admin/(protected)/sponsorfunding/components/FundingAnggotaClient';

export const metadata: Metadata = {
  title: 'Sponsor & Funding',
};

export default async function AdminSponsorFundingPage() {
  const session = await getSession();
  if (!session || !['sponsorfunding', 'bph', 'funding_anggota'].includes(session.role)) {
    redirect('/admin');
  }

  const isAnggota = session.role === 'funding_anggota';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]" style={{ fontFamily: 'Cinzel, serif' }}>
          SPONSOR &amp; FUNDING · <span className="text-[#fde047]">{isAnggota ? 'ANGGOTA PJ' : 'FUNDRAISERS'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#eef7ef] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          {isAnggota
            ? 'Input & Kelola Denda Divisi Tanggung Jawabmu'
            : 'Kelola Denda Divisi, Akun Anggota & Plotting PJ'}
        </p>
      </div>

      {isAnggota ? <FundingAnggotaClient username={session.username} /> : <FundingKoorClient />}
    </div>
  );
}
