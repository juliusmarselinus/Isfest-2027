'use client';

import React, { useEffect, useState } from 'react';

export default function BphOprecToggle() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/admin/bph/settings/oprecpanitia', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (res.ok) {
          setEnabled(Boolean(data.enabled));
          setTableMissing(Boolean(data.tableMissing));
        }
      } catch {
        // ignore initial error
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleToggle() {
    const next = !enabled;
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/bph/settings/oprecpanitia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengubah status oprec');
        return;
      }
      setEnabled(Boolean(data.enabled));
      setTableMissing(false);
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 backdrop-blur-md p-5 mb-6 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fde047]/20 pb-3">
        <div>
          <h2 className="text-sm font-black tracking-wide text-[#fde047] uppercase">
            Kontrol Pendaftaran &amp; Navbar Publik (Khusus BPH)
          </h2>
          <p className="text-xs text-[#e6f2e8]/85">
            Atur menu pendaftaran mana yang tampil di Navbar dan menerima pendaftar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* 1. Oprec Panitia (Active) */}
        <div className="rounded-2xl border border-white/20 bg-[#05140c]/45 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#f4ede0]">Oprec Panitia (/oprecpanitia)</span>
              {!loading && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    enabled
                      ? 'bg-emerald-900/50 text-emerald-300 border-emerald-500/40'
                      : 'bg-red-900/40 text-red-300 border-red-500/40'
                  }`}
                >
                  {enabled ? 'ON · Dibuka' : 'OFF · Ditutup'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#a0b8a0]">
              {enabled
                ? 'Menu OPREC tampil di Navbar dan form menerima pendaftar.'
                : 'Menu OPREC disembunyikan & form otomatis terkunci.'}
            </p>
          </div>

          <button
            type="button"
            disabled={loading || saving}
            onClick={handleToggle}
            className={`w-full inline-flex items-center justify-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 ${
              enabled
                ? 'bg-emerald-700/30 hover:bg-red-900/40 border-emerald-500/50 hover:border-red-400/60 text-emerald-200 hover:text-red-200'
                : 'bg-[#164e2d] hover:bg-emerald-700/40 border-[#d49b28]/60 text-[#fde047]'
            }`}
          >
            <span
              className={`w-8 h-4.5 rounded-full relative transition-colors ${
                enabled ? 'bg-emerald-500' : 'bg-[#253b2e]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                  enabled ? 'left-4' : 'left-0.5'
                }`}
              />
            </span>
            <span>{saving ? 'Menyimpan...' : enabled ? 'Matikan Oprec' : 'Aktifkan Oprec'}</span>
          </button>
        </div>

        {/* 2. Pendaftaran Seminar (Segera Hadir) */}
        <div className="rounded-2xl border border-white/15 bg-[#05140c]/35 p-4 flex flex-col justify-between gap-3 opacity-80">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#fff8ea]">Pendaftaran Seminar</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#164e2d]/65 text-[#fde047] border border-[#fde047]/35">
                Segera Hadir
              </span>
            </div>
            <p className="text-[11px] text-[#e6f2e8]/75">
              Kontrol ON/OFF pendaftaran peserta seminar ISFEST 2027 akan tersedia di sini.
            </p>
          </div>
          <div className="px-3 py-2 rounded-xl border border-white/15 bg-[#05140c]/45 text-center text-[11px] font-semibold text-[#c2dec7]/80">
            Belum Diaktifkan
          </div>
        </div>

        {/* 3. Oprec Volunteer (Segera Hadir) */}
        <div className="rounded-2xl border border-white/15 bg-[#05140c]/35 p-4 flex flex-col justify-between gap-3 opacity-80">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#fff8ea]">Oprec Volunteer</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#164e2d]/65 text-[#fde047] border border-[#fde047]/35">
                Segera Hadir
              </span>
            </div>
            <p className="text-[11px] text-[#e6f2e8]/75">
              Kontrol ON/OFF open recruitment volunteer ISFEST 2027 akan tersedia di sini.
            </p>
          </div>
          <div className="px-3 py-2 rounded-xl border border-white/15 bg-[#05140c]/45 text-center text-[11px] font-semibold text-[#c2dec7]/80">
            Belum Diaktifkan
          </div>
        </div>
      </div>

      {tableMissing && (
        <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-200 text-xs">
          ⚠️ Tabel <code>site_settings</code> belum ada di Supabase. Jalankan SQL dari{' '}
          <code>supabase/migrations/002_site_settings.sql</code> di Supabase SQL Editor agar status ON/OFF tersimpan.
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
