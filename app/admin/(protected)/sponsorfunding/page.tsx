import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import FundingKoorClient from '@/components/admin/FundingKoorClient';
import FundingAnggotaClient from '@/components/admin/FundingAnggotaClient';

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
      <div>
        <h1 className="text-xl sm:text-2xl font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
          {isAnggota ? 'SPONSOR & FUNDING · ANGGOTA PJ' : 'SPONSOR & FUNDING · FUNDRAISERS'}
        </h1>
        <p className="text-xs sm:text-sm text-[#c8decb]">
          {isAnggota
            ? 'Input & Kelola Denda Divisi Tanggung Jawabmu'
            : 'Kelola Denda Divisi, Akun Anggota & Plotting PJ'}
        </p>
      </div>

      {isAnggota ? <FundingAnggotaClient username={session.username} /> : <FundingKoorClient />}
    </div>
  );
}
