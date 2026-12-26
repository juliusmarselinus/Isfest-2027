'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface DashboardStats {
  total: number;
  pending: number;
  verified: number;
}

const PANELS = [
  {
    id: 'akademik',
    num: '01',
    icon: '🎓',
    title: 'Akademik',
    sub: 'UI/UX · Data Competition',
    desc: 'Kelola pendaftaran tim akademik & verifikasi peserta.',
    href: '/admin/aka',
    color: '#a78bfa',
    rgb: '167,139,250',
  },
  {
    id: 'nonaka',
    num: '02',
    icon: '🎮',
    title: 'Non-Akademik',
    sub: 'Mobile Legends · Valorant',
    desc: 'Kelola pendaftaran tim e-sports & verifikasi peserta.',
    href: '/admin/nonaka',
    color: '#f472b6',
    rgb: '244,114,182',
  },
  {
    id: 'loxregis',
    num: '03',
    icon: '🤝',
    title: 'LO x Regis',
    sub: 'Companion · Ringkasan Peserta & Oprec',
    desc: 'Pantau seluruh tim terdaftar, peserta & pendaftar oprec dalam satu tempat.',
    href: '/admin/loxregis',
    color: '#34d399',
    rgb: '52,211,153',
  },
  {
    id: 'oprec',
    num: '04',
    icon: '📋',
    title: 'Data Oprec Panitia',
    sub: 'Pendaftar · Export CSV · Terima Panitia',
    desc: 'Review seluruh berkas pendaftar open recruitment & terima ke panitia aktif.',
    href: '/admin/bph/oprec',
    color: '#f5d78e',
    rgb: '245,215,142',
  },
  {
    id: 'kas',
    num: '05',
    icon: '💰',
    title: 'Uang Kas Panitia',
    sub: 'Bulan Kas · Daftar Panitia & Verifikasi',
    desc: 'Monitor pembayaran kas seluruh panitia aktif & verifikasi bukti transfer.',
    href: '/admin/bph/kas',
    color: '#fde047',
    rgb: '253,224,71',
  },
  {
    id: 'sponsorfunding',
    num: '06',
    icon: '🔐',
    title: 'Sponsor & Funding',
    sub: 'Denda Divisi · Akun Anggota & PJ',
    desc: 'Catat dan pantau denda panitia per divisi, buat akun anggota & plotting PJ.',
    href: '/admin/sponsorfunding',
    color: '#38bdf8',
    rgb: '56,189,248',
  },
  {
    id: 'panitia',
    num: '07',
    icon: '🗂️',
    title: 'Divisi & Panitia',
    sub: 'Struktur · Daftar Panitia Aktif',
    desc: 'Lihat dan kelola seluruh anggota panitia aktif di 11 divisi ISFEST 2027.',
    href: '/admin/bph/panitia',
    color: '#fbbf24',
    rgb: '251,191,36',
  },
];

export default function BphDashboardClient() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [oprecOpen, setOprecOpen] = useState(false);
  const [oprecLoading, setOprecLoading] = useState(true);
  const [oprecSaving, setOprecSaving] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/bph/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.total === 'number') setStats(d);
      })
      .catch(() => {});

    fetch('/api/bph/settings/oprec', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.enabled === 'boolean') setOprecOpen(d.enabled);
      })
      .catch(() => {})
      .finally(() => setOprecLoading(false));
  }, []);

  async function toggleOprec() {
    if (oprecLoading || oprecSaving) return;
    setOprecSaving(true);
    const next = !oprecOpen;
    try {
      const res = await fetch('/api/bph/settings/oprec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal mengubah status oprec');
        return;
      }
      setOprecOpen(Boolean(data.enabled));
    } catch {
      alert('Gagal menghubungi server');
    } finally {
      setOprecSaving(false);
    }
  }

  return (
    <div className="max-w-[780px] mx-auto pb-16">
      {/* TOPBAR */}
      <div className="flex items-center justify-between gap-3 mb-12 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span className="w-[7px] h-[7px] rounded-full bg-[#6ee7b7] shadow-[0_0_0_2px_rgba(110,231,183,0.25)] animate-pulse shrink-0" />
          <span
            className="text-xs font-bold tracking-[4px] uppercase text-[#6ee7b7]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            ISFEST 2027
          </span>
        </div>
        <span className="text-[10px] tracking-[2px] uppercase text-[#6ee7b7]/60 border border-[#6ee7b7]/20 rounded-full px-3 py-1 font-medium bg-black/50">
          Superadmin
        </span>
      </div>

      {/* HERO */}
      <div className="mb-10">
        <p className="text-[10px] tracking-[4px] uppercase text-[#6ee7b7]/45 font-semibold mb-3">
          Panel Kendali BPH
        </p>
        <h1
          className="text-2xl sm:text-4xl font-bold text-white leading-tight mb-3 tracking-wide"
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          Selamat datang,
          <br />
          <span className="text-[#6ee7b7]">BPH Dashboard</span>
        </h1>
        <p className="text-[13px] text-white/50 leading-relaxed max-w-[440px]">
          Akses dan kelola semua panel ISFEST 2027 dari satu tempat.
        </p>
      </div>

      {/* 3-COLUMN STATS BAR */}
      {stats && (
        <div className="grid grid-cols-3 rounded-[14px] overflow-hidden border border-white/10 bg-[#0d1a12] mb-5">
          <div className="p-4 sm:p-5 border-r border-white/8">
            <p className="text-[9px] tracking-[2.5px] uppercase text-white/35 font-semibold mb-2 truncate">
              Total Tim
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-white leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.total}
            </p>
          </div>
          <div className="p-4 sm:p-5 border-r border-white/8">
            <p className="text-[9px] tracking-[2.5px] uppercase text-white/35 font-semibold mb-2 truncate">
              Menunggu Verif
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#fbbf24] leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.pending}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[9px] tracking-[2.5px] uppercase text-white/35 font-semibold mb-2 truncate">
              Terverifikasi
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#6ee7b7] leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.verified}
            </p>
          </div>
        </div>
      )}

      {/* TOGGLE ROWS (Oprec Panitia active + Seminar & Volunteer placeholders) */}
      <div className="space-y-2.5 mb-12">
        {/* Oprec Panitia Toggle */}
        <div className="flex items-center justify-between gap-3 bg-[#0d1a12] border border-[#6ee7b7]/18 hover:border-[#6ee7b7]/35 rounded-[14px] px-5 py-4 transition-colors">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-[10px] bg-[#6ee7b7]/10 border border-[#6ee7b7]/20 flex items-center justify-center text-base shrink-0">
              📋
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#d1fae5] truncate">
                Open Recruitment Panitia
              </p>
              <p className="text-[11px] text-[#6ee7b7]/45 truncate">
                {oprecLoading
                  ? 'Memeriksa status...'
                  : oprecOpen
                    ? 'Menu OPREC tampil di Navbar & form /oprec dibuka'
                    : 'Menu OPREC disembunyikan & pendaftaran ditutup'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleOprec}
            disabled={oprecLoading || oprecSaving}
            aria-label="Toggle Oprec Panitia"
            className="w-[46px] h-[26px] rounded-full relative transition-colors cursor-pointer disabled:opacity-40 shrink-0"
            style={{
              background: oprecOpen ? 'rgba(110,231,183,0.32)' : 'rgba(255,255,255,0.1)',
            }}
          >
            <span
              className="absolute top-[4px] w-[18px] h-[18px] rounded-full transition-all"
              style={{
                left: oprecOpen ? '24px' : '4px',
                background: oprecOpen ? '#6ee7b7' : 'rgba(255,255,255,0.35)',
              }}
            />
          </button>
        </div>

        {/* Seminar & Volunteer Placeholders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { icon: '🎤', title: 'Pendaftaran Seminar' },
            { icon: '🙋', title: 'Oprec Volunteer' },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-3 bg-[#0d1a12]/70 border border-white/8 rounded-[14px] px-4 py-3 opacity-65"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-sm shrink-0">
                  {item.icon}
                </span>
                <span className="text-xs font-semibold text-white/75 truncate">{item.title}</span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 text-white/40 shrink-0">
                Segera Hadir
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION DIVIDER */}
      <div className="flex items-center gap-3.5 mb-3">
        <span className="text-[9px] tracking-[3px] uppercase text-white/25 font-bold whitespace-nowrap">
          Panel Divisi
        </span>
        <span className="flex-1 h-px bg-white/8" />
      </div>

      {/* PANEL ROWS */}
      <div className="space-y-2.5">
        {PANELS.map((p) => {
          const isHover = hovered === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => router.push(p.href)}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                borderColor: isHover ? `rgba(${p.rgb}, 0.35)` : 'rgba(255,255,255,0.08)',
              }}
              className="w-full text-left flex items-center gap-4 sm:gap-5 bg-[#0d1a12] hover:bg-[#111f16] border rounded-[14px] p-4 sm:p-5 transition-all duration-150 hover:translate-x-1 relative overflow-hidden cursor-pointer group"
            >
              {/* Left accent bar */}
              <span
                className="absolute left-0 top-0 bottom-0 w-[3px] transition-opacity"
                style={{
                  backgroundColor: p.color,
                  opacity: isHover ? 1 : 0,
                }}
              />

              <span
                className="hidden sm:block text-[11px] font-bold tracking-wider w-6 shrink-0 transition-colors"
                style={{
                  fontFamily: 'Cinzel, serif',
                  color: isHover ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.16)',
                }}
              >
                {p.num}
              </span>

              <span
                className="w-10 h-10 rounded-[10px] flex items-center justify-center text-xl shrink-0"
                style={{ backgroundColor: `rgba(${p.rgb}, 0.12)` }}
              >
                {p.icon}
              </span>

              <div className="flex-1 min-w-0">
                <h3
                  className="text-sm sm:text-[15px] font-bold tracking-wide transition-colors truncate"
                  style={{
                    fontFamily: 'Cinzel, serif',
                    color: isHover ? p.color : '#ffffff',
                  }}
                >
                  {p.title}
                </h3>
                <p className="text-[11px] text-white/40 truncate mb-0.5">{p.sub}</p>
                <p className="hidden sm:block text-[11px] text-white/25 truncate">{p.desc}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className="hidden sm:inline-block text-[9px] font-bold tracking-[2px] uppercase px-2.5 py-1 rounded-md"
                  style={{
                    color: p.color,
                    backgroundColor: `rgba(${p.rgb}, 0.12)`,
                  }}
                >
                  Buka
                </span>
                <span
                  className="text-base transition-all"
                  style={{
                    color: p.color,
                    opacity: isHover ? 1 : 0,
                    transform: isHover ? 'translateX(0)' : 'translateX(-4px)',
                  }}
                >
                  →
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
