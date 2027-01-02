'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import type { CpItem, LombaKey, RegistrationSettings } from '@/lib/registration-settings';
import { DEFAULT_REGISTRATION_SETTINGS } from '@/lib/registration-settings';
import type { LoMember, LoTeam, LoTeamMember } from '@/lib/loxregis-types';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

const LOMBA_TOGGLES: Array<{ key: LombaKey; label: string }> = [
  { key: 'uiux', label: 'UI/UX' },
  { key: 'data', label: 'Data Competition' },
  { key: 'mlbb', label: 'Mobile Legends' },
  { key: 'valo', label: 'Valorant' },
];

export default function RegisDashboardClient() {
  const [teams, setTeams] = useState<LoTeam[]>([]);
  const [members, setMembers] = useState<LoTeamMember[]>([]);
  const [loMembers, setLoMembers] = useState<LoMember[]>([]);
  const [regSettings, setRegSettings] = useState<RegistrationSettings>(DEFAULT_REGISTRATION_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // CP edit mode
  const [editingCp, setEditingCp] = useState(false);
  const [cpDraft, setCpDraft] = useState<[CpItem, CpItem, CpItem]>(DEFAULT_REGISTRATION_SETTINGS.contacts);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [teamsRes, settingsRes] = await Promise.all([
        fetch('/api/admin/loxregis/teams', { cache: 'no-store' }),
        fetch('/api/register/status', { cache: 'no-store' }),
      ]);
      const data = await teamsRes.json();
      if (!teamsRes.ok) {
        if (!silent) setError(data.error || 'Gagal memuat dashboard registrasi');
        return;
      }
      setTeams(data.teams || []);
      setMembers(data.members || []);
      setLoMembers(data.loMembers || []);

      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        if (sData.settings) {
          setRegSettings(sData.settings);
          if (!silent) setCpDraft(sData.settings.contacts);
        }
      }
    } catch {
      if (!silent) setError('Gagal menghubungi server');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeSync(() => load(true), {
    topic: 'teams',
    intervalMs: 5000,
  });

  async function saveSettings(nextSettings: RegistrationSettings) {
    setSavingSettings(true);
    try {
      const res = await fetch('/api/register/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: nextSettings }),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setRegSettings(data.settings);
        setCpDraft(data.settings.contacts);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  function handleToggleLomba(key: LombaKey) {
    const nextSettings: RegistrationSettings = {
      ...regSettings,
      lombaOpen: {
        ...regSettings.lombaOpen,
        [key]: !regSettings.lombaOpen[key],
      },
    };
    setRegSettings(nextSettings);
    saveSettings(nextSettings);
  }

  async function handleSaveContacts(e: React.FormEvent) {
    e.preventDefault();
    const nextSettings: RegistrationSettings = {
      ...regSettings,
      contacts: cpDraft,
    };
    await saveSettings(nextSettings);
    setEditingCp(false);
  }

  if (loading) return <ExpeditionLoader />;
  if (error) return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;

  const pendingCount = teams.filter((t) => t.payment_status === 'pending').length;
  const verifiedCount = teams.filter((t) => t.payment_status === 'verified').length;
  const uiuxCount = teams.filter((t) => t.jenis_lomba.toLowerCase().includes('ui')).length;
  const datcomCount = teams.filter((t) => t.jenis_lomba.toLowerCase().includes('dat')).length;
  const mlCount = teams.filter((t) => t.jenis_lomba.toLowerCase().includes('mobile')).length;
  const valoCount = teams.filter((t) => t.jenis_lomba.toLowerCase().includes('valo')).length;
  const unplottedCount = teams.filter((t) => !t.lo_panitia_id).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6ee7b7] font-bold">Admin Panel · Registrasi</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            DASHBOARD
          </h1>
        </div>
        <button
          type="button"
          onClick={() => load(false)}
          className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 hover:border-[#fde047]/60 text-xs font-bold text-[#fde047] cursor-pointer transition"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Pending Verification Alert */}
      {pendingCount > 0 && (
        <div className="rounded-2xl border border-[#34d399]/40 bg-[#04120a]/60 backdrop-blur-md px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <p className="text-xs sm:text-sm text-[#e6f2e8]">
            ⚡ <strong className="text-[#fde047]">{pendingCount} tim</strong> menunggu verifikasi pembayaran
          </p>
          <Link
            href="/admin/loxregis/regis/peserta?status=pending"
            className="px-3.5 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] border border-[#34d399]/40 text-xs font-bold text-[#fde047] transition"
          >
            Lihat →
          </Link>
        </div>
      )}

      {/* Row 1: Main Stats (Pending & Verified cards only appear when there are unverified teams) */}
      <div className={`grid grid-cols-2 ${pendingCount > 0 ? 'lg:grid-cols-4' : ''} gap-4`}>
        <StatCard label="Total Tim" value={teams.length} color="text-[#6ee7b7]" />
        <StatCard label="Total Peserta" value={members.length} color="text-sky-300" />
        {pendingCount > 0 && (
          <>
            <StatCard label="Pending" value={pendingCount} color="text-[#fde047]" />
            <StatCard label="Verified" value={verifiedCount} color="text-emerald-300" />
          </>
        )}
      </div>

      {/* Row 2: Per Competition Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="UI/UX" value={uiuxCount} color="text-purple-300" />
        <StatCard label="Data Competition" value={datcomCount} color="text-sky-300" />
        <StatCard label="Mobile Legends" value={mlCount} color="text-emerald-300" />
        <StatCard label="Valorant" value={valoCount} color="text-rose-300" />
      </div>

      {/* Status Pendaftaran (4 Toggles) */}
      <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-xl">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#fde047]" style={{ fontFamily: 'Cinzel, serif' }}>
            STATUS PENDAFTARAN
          </h2>
          <p className="text-xs text-[#c2dec7] mt-0.5">
            Buka atau tutup pendaftaran per lomba. Jika ditutup, peserta tidak bisa mendaftar di halaman Daftar.
          </p>
        </div>

        <div className="space-y-2.5">
          {LOMBA_TOGGLES.map((item) => {
            const isOpen = regSettings.lombaOpen[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-xl border border-white/15 bg-[#05140c]/60 px-4 py-3"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isOpen ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-rose-400'
                    }`}
                  />
                  <span className="text-sm font-semibold text-[#f4ede0]">{item.label}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isOpen ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {isOpen ? 'BUKA' : 'TUTUP'}
                  </span>
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={() => handleToggleLomba(item.key)}
                    aria-label={`Toggle ${item.label}`}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      isOpen ? 'bg-emerald-500' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        isOpen ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Person (3 Orang) */}
      <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#fde047]" style={{ fontFamily: 'Cinzel, serif' }}>
              CONTACT PERSON
            </h2>
            <p className="text-xs text-[#c2dec7] mt-0.5">Ditampilkan saat pendaftaran lomba ditutup (3 Contact Person)</p>
          </div>
          {!editingCp && (
            <button
              type="button"
              onClick={() => {
                setCpDraft(regSettings.contacts);
                setEditingCp(true);
              }}
              className="px-4 py-1.5 rounded-lg bg-[#05140c]/80 border border-white/20 hover:border-[#fde047] text-xs font-bold text-[#f4ede0] cursor-pointer"
            >
              Edit
            </button>
          )}
        </div>

        {editingCp ? (
          <form onSubmit={handleSaveContacts} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="rounded-xl border border-white/15 bg-[#05140c]/70 p-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#fde047]">CP {idx + 1}</p>
                  <input
                    type="text"
                    value={cpDraft[idx].name}
                    onChange={(e) => {
                      const next = [...cpDraft] as [CpItem, CpItem, CpItem];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setCpDraft(next);
                    }}
                    placeholder="Nama CP"
                    className="w-full rounded-lg bg-[#081c12] border border-white/20 px-3 py-2 text-xs text-[#f4ede0]"
                  />
                  <input
                    type="text"
                    value={cpDraft[idx].no_wa}
                    onChange={(e) => {
                      const next = [...cpDraft] as [CpItem, CpItem, CpItem];
                      next[idx] = { ...next[idx], no_wa: e.target.value };
                      setCpDraft(next);
                    }}
                    placeholder="No. WhatsApp (08...)"
                    className="w-full rounded-lg bg-[#081c12] border border-white/20 px-3 py-2 text-xs text-[#f4ede0]"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCp(false)}
                className="px-4 py-2 rounded-xl border border-white/20 text-xs text-[#c2dec7] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingSettings}
                className="px-4 py-2 rounded-xl bg-[#fde047] text-[#081c12] text-xs font-black uppercase cursor-pointer"
              >
                {savingSettings ? 'Menyimpan...' : 'Simpan CP'}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {regSettings.contacts.map((cp, idx) => (
              <div key={idx} className="rounded-xl border border-white/15 bg-[#05140c]/60 p-4 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#c2dec7]/75">CP {idx + 1}</p>
                <p className="text-sm font-black text-[#fff8ea] uppercase">{cp.name || 'Belum diisi'}</p>
                <p className="text-xs font-mono text-[#c2dec7]">{cp.no_wa || '-'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-white/20 ring-1 ring-inset ring-white/10 bg-[#04120a]/40 backdrop-blur-md p-5 shadow-xl">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#c2dec7]">{label}</p>
      <p className={`text-3xl font-black mt-1.5 ${color}`}>{value}</p>
    </div>
  );
}
