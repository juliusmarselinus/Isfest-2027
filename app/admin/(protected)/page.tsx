import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import FundingAnggotaClient from '@/app/admin/(protected)/sponsorfunding/components/FundingAnggotaClient';
import BphDashboardClient from '@/app/admin/(protected)/bph/components/BphDashboardClient';

export const metadata: Metadata = {
  title: 'Portal Admin',
};

const ROLE_INFO: Record<string, { label: string; divisi: string; emoji: string }> = {
  bph: { label: 'BPH', divisi: 'Guiders', emoji: '🧭' },
  lo: { label: 'LO & Regis', divisi: 'Companion', emoji: '🤝' },
  akademik: { label: 'Akademik', divisi: 'Wayfinders', emoji: '🏆' },
  nonakademik: { label: 'Non-Akademik', divisi: 'Campfire', emoji: '🎮' },
  sponsorfunding: { label: 'Sponsor & Funding', divisi: 'Fundraisers', emoji: '💰' },
  funding_anggota: { label: 'Anggota Funding', divisi: 'Fundraisers (PJ)', emoji: '💸' },
};

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (session!.role === 'oprec') {
    redirect('/admin/bph/oprecpanitia');
  }

  if (session!.role === 'sponsorfunding' || session!.role === 'funding_anggota') {
    redirect('/admin/sponsorfunding');
  }

  if (session!.role === 'lo') {
    redirect('/admin/loxregis/regis');
  }

  if (session!.role === 'lo_anggota') {
    redirect('/admin/loxregis/lo/anggota');
  }

  if (session!.role === 'bph') {
    return <BphDashboardClient />;
  }

  const info = ROLE_INFO[session!.role] ?? { label: session!.role, divisi: '-', emoji: '👤' };
  const isAnggotaFunding = session!.role === 'funding_anggota';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Welcome card */}
      <div className="rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 backdrop-blur-md p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-13 h-13 rounded-2xl bg-[#164e2d]/65 border border-[#fde047]/40 flex items-center justify-center text-2xl shrink-0">
            {info.emoji}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#fff8ea] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]" style={{ fontFamily: 'Cinzel, serif' }}>
              Selamat datang, <span className="text-[#fde047]">{isAnggotaFunding ? session!.username : info.label}</span>
            </h1>
            <p className="text-[#e6f2e8]/85 text-xs sm:text-sm">
              Divisi <span className="text-[#fde047] font-semibold">{info.divisi}</span> · ISFEST 2027
            </p>
          </div>
        </div>
      </div>

      {isAnggotaFunding ? (
        <FundingAnggotaClient username={session!.username} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(session!.role === 'lo' || session!.role === 'akademik') && (
            <MenuCard emoji="🎓" title="Tim Akademik" desc="Kelola pendaftaran tim UI/UX & Datcom" href="/admin/aka" />
          )}
          {(session!.role === 'lo' || session!.role === 'nonakademik') && (
            <MenuCard emoji="🎮" title="Tim Non-Akademik" desc="Kelola pendaftaran tim ML & Valorant" href="/admin/nonaka" />
          )}
          {session!.role === 'lo' && (
            <MenuCard emoji="🤝" title="LO x Regis" desc="Ringkasan tim peserta & pendaftar oprec" href="/admin/loxregis" />
          )}
          {session!.role === 'lo' && (
            <MenuCard emoji="📋" title="Data Oprec Panitia" desc="Lihat & terima pendaftar open recruitment" href="/admin/bph/oprecpanitia" />
          )}
          {session!.role === 'sponsorfunding' && (
            <MenuCard
              emoji="🔐"
              title="Sponsor & Funding"
              desc="Kelola denda per divisi, akun anggota & plotting PJ"
              href="/admin/sponsorfunding"
            />
          )}
          <MenuCard emoji="🗂️" title="Divisi & Panitia" desc="Lihat struktur divisi & panitia aktif" href="/admin/bph/panitia" />
        </div>
      )}
    </div>
  );
}

function MenuCard({ emoji, title, desc, href }: { emoji: string; title: string; desc: string; href: string }) {
  return (
    <Link
      href={href}
      className="group rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 hover:bg-[#05140c]/55 backdrop-blur-md hover:border-[#fde047]/60 p-6 transition-all duration-200 cursor-pointer block shadow-xl"
    >
      <div className="text-3xl mb-3">{emoji}</div>
      <h3 className="font-bold text-[#fff8ea] group-hover:text-[#fde047] transition-colors mb-1" style={{ fontFamily: 'Cinzel, serif' }}>
        {title}
      </h3>
      <p className="text-[#e6f2e8]/80 text-xs sm:text-sm">{desc}</p>
    </Link>
  );
}
