import { getSession } from '@/lib/session';
import AdminLogoutButton from '@/components/AdminLogoutButton';
import FundingAnggotaClient from '@/components/FundingAnggotaClient';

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
  const info = ROLE_INFO[session!.role] ?? { label: session!.role, divisi: '-', emoji: '👤' };
  const isAnggotaFunding = session!.role === 'funding_anggota';

  return (
    <div className="min-h-screen bg-[#081c12] text-[#f4ede0] font-sans">
      {/* Top bar */}
      <header className="border-b border-[#2a6e3f]/50 bg-[#0a2317]/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{info.emoji}</span>
            <div>
              <span
                className="text-lg font-black tracking-widest text-[#f5b324]"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                ISFEST 2027
              </span>
              <span className="text-[#a0b8a0] text-xs block">Dashboard Panitia</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-[#f4ede0]">{session!.username}</p>
              <p className="text-xs text-[#d49b28]">{info.label} — {info.divisi}</p>
            </div>
            <AdminLogoutButton />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Welcome card */}
        <div className="bg-gradient-to-br from-[#0e3320] to-[#0a2317] border border-[#d49b28]/40 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#d49b28] to-[#f5b324] flex items-center justify-center text-2xl shadow-lg">
              {info.emoji}
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
                Selamat datang, {isAnggotaFunding ? session!.username : info.label}!
              </h1>
              <p className="text-[#a0b8a0] text-sm">
                Divisi <span className="text-[#d49b28] font-semibold">{info.divisi}</span> · ISFEST 2027 The Great Digital Expedition
              </p>
            </div>
          </div>
          <p className="text-[#a0b8a0] text-sm leading-relaxed">
            Ini adalah basecamp digital panitia ISFEST 2027. Gunakan menu di bawah untuk mengakses fitur sesuai divisimu.
          </p>
        </div>

        {/* Menu cards / Anggota PJ Division Cards */}
        {isAnggotaFunding ? (
          <FundingAnggotaClient username={session!.username} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(session!.role === 'bph' || session!.role === 'lo' || session!.role === 'akademik') && (
              <MenuCard emoji="🏆" title="Tim Akademik" desc="Kelola pendaftaran tim UI/UX & Datcom" href="/admin/tim/akademik" />
            )}
            {(session!.role === 'bph' || session!.role === 'lo' || session!.role === 'nonakademik') && (
              <MenuCard emoji="🎮" title="Tim Non-Akademik" desc="Kelola pendaftaran tim ML & Valorant" href="/admin/tim/nonakademik" />
            )}
            {(session!.role === 'bph' || session!.role === 'lo') && (
              <MenuCard emoji="📋" title="Data Oprec Panitia" desc="Lihat pendaftar open recruitment" href="/admin/oprec" />
            )}
            {(session!.role === 'bph') && (
              <MenuCard emoji="💰" title="Kas Panitia" desc="Monitor pembayaran kas & denda" href="/admin/kas" />
            )}
            {(session!.role === 'sponsorfunding' || session!.role === 'bph') && (
              <MenuCard
                emoji="💸"
                title="Denda & PJ Funding"
                desc="Kelola denda per divisi, buat akun anggota & plotting PJ"
                href="/admin/funding"
              />
            )}
            <MenuCard emoji="🗂️" title="Divisi & Panitia" desc="Lihat struktur divisi ISFEST 2027" href="/admin/panitia" />
          </div>
        )}
      </main>
    </div>
  );
}

function MenuCard({ emoji, title, desc, href }: { emoji: string; title: string; desc: string; href: string }) {
  return (
    <a
      href={href}
      className="group bg-[#0a2317]/60 hover:bg-[#0e3320] border border-[#2a6e3f] hover:border-[#d49b28]/60 rounded-2xl p-6 transition-all duration-300 cursor-pointer block"
    >
      <div className="text-3xl mb-3">{emoji}</div>
      <h3 className="font-bold text-[#f4ede0] group-hover:text-[#f5b324] transition-colors mb-1">{title}</h3>
      <p className="text-[#4a7a5a] text-sm">{desc}</p>
    </a>
  );
}
