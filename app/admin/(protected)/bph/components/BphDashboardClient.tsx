'use client';

import { useCallback, useEffect, useState } from 'react';
import { broadcastRealtimeUpdate, useRealtimeSync } from '@/lib/useRealtimeSync';

interface DashboardStats {
  total: number;
  pending: number;
  verified: number;
}

export default function BphDashboardClient() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [oprecOpen, setOprecOpen] = useState(false);
  const [oprecLoading, setOprecLoading] = useState(true);
  const [oprecSaving, setOprecSaving] = useState(false);

  const syncDashboard = useCallback(() => {
    fetch('/api/admin/bph/dashboard', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.total === 'number') setStats(d);
      })
      .catch(() => {});

    fetch('/api/admin/bph/settings/oprecpanitia', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.enabled === 'boolean') setOprecOpen(d.enabled);
      })
      .catch(() => {})
      .finally(() => setOprecLoading(false));
  }, []);

  useEffect(() => {
    syncDashboard();
  }, [syncDashboard]);

  useRealtimeSync(syncDashboard, {
    topic: 'oprec',
    intervalMs: 6000,
  });

  async function toggleOprec() {
    if (oprecLoading || oprecSaving) return;
    setOprecSaving(true);
    const next = !oprecOpen;
    try {
      const res = await fetch('/api/admin/bph/settings/oprecpanitia', {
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
      broadcastRealtimeUpdate('oprec');
    } catch {
      alert('Gagal menghubungi server');
    } finally {
      setOprecSaving(false);
    }
  }

  return (
    <div className="max-w-[780px] mx-auto pb-16">
      {/* TOPBAR */}
      <div className="flex items-center justify-between gap-3 mb-10 flex-wrap">
        <div className="flex items-center gap-2.5">
          <span className="w-[7px] h-[7px] rounded-full bg-[#fde047] shadow-[0_0_0_2px_rgba(253,224,71,0.3)] animate-pulse shrink-0" />
          <span
            className="text-xs font-bold tracking-[4px] uppercase text-[#fde047] drop-shadow"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            ISFEST 2027
          </span>
        </div>
        <span className="text-[10px] tracking-[2px] uppercase text-[#fde047] border border-[#fde047]/40 rounded-full px-3.5 py-1 font-semibold bg-[#05140c]/55 backdrop-blur-sm">
          Superadmin
        </span>
      </div>

      {/* HERO */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[4px] uppercase text-[#fde047] font-bold mb-2 drop-shadow">
          Panel Kendali BPH
        </p>
        <h1
          className="text-2xl sm:text-4xl font-bold text-[#fff8ea] leading-tight mb-3 tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          Selamat datang,
          <br />
          <span className="text-[#fde047]">BPH Dashboard</span>
        </h1>
        <p className="text-[13px] text-[#eef7ef] leading-relaxed max-w-[440px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          Akses dan kelola semua panel ISFEST 2027 dari satu tempat.
        </p>
      </div>

      {/* 3-COLUMN STATS BAR */}
      {stats && (
        <div className="grid grid-cols-3 rounded-3xl overflow-hidden border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 backdrop-blur-md shadow-xl mb-5">
          <div className="p-4 sm:p-5 border-r border-white/15">
            <p className="text-[9px] tracking-[2.5px] uppercase text-[#c2dec7]/80 font-semibold mb-2 truncate">
              Total Tim
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#fff8ea] leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.total}
            </p>
          </div>
          <div className="p-4 sm:p-5 border-r border-white/15">
            <p className="text-[9px] tracking-[2.5px] uppercase text-[#c2dec7]/80 font-semibold mb-2 truncate">
              Menunggu Verif
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#fde047] leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.pending}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[9px] tracking-[2.5px] uppercase text-[#c2dec7]/80 font-semibold mb-2 truncate">
              Terverifikasi
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#6ee7b7] leading-none" style={{ fontFamily: 'Cinzel, serif' }}>
              {stats.verified}
            </p>
          </div>
        </div>
      )}

      {/* TOGGLE ROWS (Oprec Panitia active + Seminar & Volunteer placeholders) */}
      <div className="space-y-2.5 mb-10">
        {/* Oprec Panitia Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 hover:bg-[#05140c]/50 backdrop-blur-md hover:border-[#fde047]/50 px-5 py-4 transition-all shadow-lg">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-[10px] bg-[#164e2d]/65 border border-[#fde047]/35 flex items-center justify-center text-base shrink-0">
              📋
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#fff8ea] truncate">
                Open Recruitment Panitia
              </p>
              <p className="text-[11px] text-[#e6f2e8]/80 truncate">
                {oprecLoading
                  ? 'Memeriksa status...'
                  : oprecOpen
                    ? 'Menu OPREC tampil di Navbar & form /oprecpanitia dibuka'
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
              background: oprecOpen ? 'rgba(253,224,71,0.35)' : 'rgba(255,255,255,0.18)',
            }}
          >
            <span
              className="absolute top-[4px] w-[18px] h-[18px] rounded-full transition-all"
              style={{
                left: oprecOpen ? '24px' : '4px',
                background: oprecOpen ? '#fde047' : 'rgba(255,255,255,0.6)',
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
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#04120a]/30 backdrop-blur-md px-4 py-3 opacity-80"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#164e2d]/50 flex items-center justify-center text-sm shrink-0">
                  {item.icon}
                </span>
                <span className="text-xs font-semibold text-[#fff8ea]/90 truncate">{item.title}</span>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#164e2d]/65 border border-[#fde047]/30 text-[#fde047] shrink-0">
                Segera Hadir
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
