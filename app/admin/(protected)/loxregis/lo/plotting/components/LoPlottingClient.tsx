'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import type { LoMember, LoTeam } from '@/lib/loxregis-types';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

export default function LoPlottingClient() {
  const [teams, setTeams] = useState<LoTeam[]>([]);
  const [loMembers, setLoMembers] = useState<LoMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [filterLo, setFilterLo] = useState('all');
  const [search, setSearch] = useState('');
  const [savingTeamId, setSavingTeamId] = useState<string | null>(null);
  const [showMembersPanel, setShowMembersPanel] = useState(false);

  // Companion member management
  const [waDrafts, setWaDrafts] = useState<Record<string, string>>({});
  const [savingMemberId, setSavingMemberId] = useState<string | null>(null);
  const [newNama, setNewNama] = useState('');
  const [newNim, setNewNim] = useState('');
  const [newJabatan, setNewJabatan] = useState('Anggota');
  const [newWa, setNewWa] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/loxregis/teams', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat plotting LO');
        return;
      }
      setTeams(((data.teams || []) as LoTeam[]).filter((t) => t.payment_status === 'verified'));
      const list: LoMember[] = data.loMembers || [];
      setLoMembers(list);
      const drafts: Record<string, string> = {};
      list.forEach((m) => {
        drafts[m.id] = m.no_whatsapp || '';
      });
      setWaDrafts(drafts);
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

  const checkedCount = teams.filter((t) => t.is_data_correct).length;
  const unplottedCount = teams.filter((t) => !t.lo_panitia_id).length;
  const missingWaCount = loMembers.filter((m) => !m.no_whatsapp?.trim()).length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return teams.filter((t) => {
      if (filterLo === 'unassigned' && t.lo_panitia_id) return false;
      if (filterLo !== 'all' && filterLo !== 'unassigned' && t.lo_panitia_id !== filterLo) return false;
      if (q && !t.team_name.toLowerCase().includes(q) && !t.jenis_lomba.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [teams, filterLo, search]);

  async function handlePlot(team: LoTeam, loPanitiaId: string) {
    if (loPanitiaId) {
      const chosen = loMembers.find((m) => m.id === loPanitiaId);
      if (!chosen?.no_whatsapp?.trim()) {
        showToast(
          'error',
          `No. WhatsApp ${chosen?.nama || 'panitia'} belum tercantum! Lengkapi di Kelola Anggota Companion.`
        );
        return;
      }
    }

    setSavingTeamId(team.id);
    try {
      const res = await fetch('/api/admin/loxregis/teams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'plot_lo',
          id: team.id,
          category: team.category,
          lo_panitia_id: loPanitiaId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal plotting LO');
        return;
      }
      setTeams((prev) =>
        prev.map((t) =>
          t.id === team.id && t.category === team.category
            ? { ...t, lo_panitia_id: loPanitiaId || null }
            : t
        )
      );
      showToast('success', loPanitiaId ? `LO untuk ${team.team_name} disimpan` : 'Plotting LO dilepas');
    } finally {
      setSavingTeamId(null);
    }
  }

  async function handleSaveWa(memberId: string) {
    setSavingMemberId(memberId);
    try {
      const res = await fetch('/api/admin/loxregis/members', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: memberId, no_whatsapp: waDrafts[memberId] || '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menyimpan No. WA');
        return;
      }
      setLoMembers((prev) => prev.map((m) => (m.id === memberId ? data.member : m)));
      showToast('success', `No. WA ${data.member.nama} tersimpan`);
    } finally {
      setSavingMemberId(null);
    }
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setAddingMember(true);
    try {
      const res = await fetch('/api/admin/loxregis/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: newNama, nim: newNim, jabatan: newJabatan, no_whatsapp: newWa }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menambah anggota Companion');
        return;
      }
      setLoMembers((prev) => [...prev, data.member].sort((a, b) => a.nama.localeCompare(b.nama)));
      setWaDrafts((prev) => ({ ...prev, [data.member.id]: data.member.no_whatsapp || '' }));
      setNewNama('');
      setNewNim('');
      setNewJabatan('Anggota');
      setNewWa('');
      showToast('success', `${data.member.nama} ditambahkan ke Divisi Companion`);
    } finally {
      setAddingMember(false);
    }
  }

  if (loading) return <ExpeditionLoader />;
  if (error) return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-xs font-bold shadow-2xl border backdrop-blur-md ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
              : 'bg-red-950/90 border-red-400/50 text-red-200'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#fde047] font-bold">Koor Panel</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            PLOTTING PIC / ANGGOTA
          </h1>
          <p className="text-xs text-[#c2dec7]">Total {teams.length} tim terdaftar</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowMembersPanel((p) => !p)}
            className="px-4 py-2 rounded-xl bg-[#164e2d] hover:bg-[#1e683d] border border-[#fde047]/40 text-xs font-bold text-[#fde047] cursor-pointer"
          >
            {showMembersPanel ? 'Tutup Kelola Anggota' : `+ Anggota Companion & No. WA (${loMembers.length})`}
          </button>
          <button
            type="button"
            onClick={() => load(false)}
            className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 hover:border-[#fde047]/60 text-xs font-bold text-[#fde047] cursor-pointer"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* Warning if any Companion lacks No. WA */}
      {missingWaCount > 0 && (
        <div className="rounded-2xl border border-amber-400/45 bg-amber-950/35 px-4 py-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            ⚠️ Ada <strong>{missingWaCount}</strong> anggota Companion yang belum memiliki No. WhatsApp sehingga tidak bisa di-plot.
          </span>
          <button
            type="button"
            onClick={() => setShowMembersPanel(true)}
            className="px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 font-bold cursor-pointer"
          >
            Lengkapi No. WA →
          </button>
        </div>
      )}

      {/* Companion Member Management (Collapsible) */}
      {showMembersPanel && (
        <div className="rounded-2xl border border-[#d49b28]/45 bg-[#04120a]/55 p-5 space-y-5">
          <form onSubmit={handleAddMember} className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
              + Tambah Anggota LO (Divisi Companion)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input
                type="text"
                required
                value={newNama}
                onChange={(e) => setNewNama(e.target.value)}
                placeholder="Nama lengkap"
                className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
              />
              <input
                type="text"
                required
                value={newNim}
                onChange={(e) => setNewNim(e.target.value)}
                placeholder="NIM (11 digit)"
                className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
              />
              <input
                type="text"
                value={newJabatan}
                onChange={(e) => setNewJabatan(e.target.value)}
                placeholder="Jabatan"
                className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
              />
              <input
                type="text"
                required
                value={newWa}
                onChange={(e) => setNewWa(e.target.value)}
                placeholder="No. WhatsApp (wajib)"
                className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
              />
              <button
                type="submit"
                disabled={addingMember}
                className="rounded-xl bg-[#fde047] hover:brightness-105 text-[#081c12] font-black text-xs uppercase px-4 py-2 cursor-pointer"
              >
                {addingMember ? 'Menambah...' : 'Tambah'}
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#05140c]/70 uppercase text-[#d49b28]">
                <tr>
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">NIM</th>
                  <th className="px-4 py-2.5">No. WhatsApp (Wajib untuk Plot)</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {loMembers.map((m) => {
                  const ready = Boolean(m.no_whatsapp?.trim());
                  return (
                    <tr key={m.id}>
                      <td className="px-4 py-2.5 font-semibold text-[#f4ede0]">{m.nama}</td>
                      <td className="px-4 py-2.5 font-mono text-[#c2dec7]">{m.nim}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={waDrafts[m.id] ?? ''}
                            onChange={(e) => setWaDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                            placeholder="0812xxxxxxxx"
                            className="bg-[#05140c]/80 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-[#f4ede0] w-36"
                          />
                          <button
                            type="button"
                            disabled={savingMemberId === m.id}
                            onClick={() => handleSaveWa(m.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#164e2d] text-[#fde047] font-bold cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <span className={ready ? 'text-emerald-300 font-bold' : 'text-red-300 font-bold'}>
                          {ready ? 'Siap Plot' : 'WA Kosong'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top 2 Summary Cards (matching 2026 screenshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#c2dec7] font-bold">Total Tim Terdaftar</p>
          <p className="text-3xl font-black text-[#fff8ea] mt-1">{teams.length}</p>
        </div>
        <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 p-5">
          <p className="text-[11px] uppercase tracking-wider text-[#c2dec7] font-bold">Belum Ada PIC</p>
          <p className="text-3xl font-black text-rose-400 mt-1">{unplottedCount}</p>
        </div>
      </div>

      {/* Status Pengecekan Data + Per-LO Cards */}
      <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-[#6ee7b7]">Status Pengecekan Data</span>
          <span className="font-bold text-[#fff8ea]">
            {checkedCount}/{teams.length} <span className="text-[#c2dec7] font-normal">sudah dicek</span>
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-emerald-400 transition-all"
            style={{ width: `${teams.length > 0 ? (checkedCount / teams.length) * 100 : 0}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            type="button"
            onClick={() => setFilterLo('all')}
            className={`rounded-xl border p-3 text-left transition cursor-pointer ${
              filterLo === 'all'
                ? 'border-emerald-400 bg-emerald-950/50'
                : 'border-white/15 bg-[#05140c]/50 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#fff8ea]">
              <span>Semua</span>
              <span className="text-[#fde047]">
                {checkedCount}/{teams.length}
              </span>
            </div>
          </button>

          {loMembers.map((lo) => {
            const assigned = teams.filter((t) => t.lo_panitia_id === lo.id);
            const done = assigned.filter((t) => t.is_data_correct).length;
            const pct = assigned.length > 0 ? (done / assigned.length) * 100 : 0;
            return (
              <button
                key={lo.id}
                type="button"
                onClick={() => setFilterLo(lo.id)}
                className={`rounded-xl border p-3 text-left space-y-1.5 transition cursor-pointer ${
                  filterLo === lo.id
                    ? 'border-emerald-400 bg-emerald-950/50'
                    : 'border-white/15 bg-[#05140c]/50 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-xs">
                  <span className="font-semibold text-[#f4ede0] truncate">{lo.nama}</span>
                  <span className="text-[#6ee7b7] font-bold shrink-0">
                    {done}/{assigned.length}
                  </span>
                </div>
                <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Plotting Table */}
      <div className="space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama tim atau cabang lomba..."
          className="w-full max-w-md bg-[#05140c]/60 border border-white/20 rounded-xl px-4 py-2 text-xs text-[#f4ede0]"
        />

        <div className="bg-[#04120a]/40 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#05140c]/70 text-xs uppercase text-[#d49b28]">
                <tr>
                  <th className="px-5 py-3">Tim</th>
                  <th className="px-5 py-3">Lomba</th>
                  <th className="px-5 py-3">Status Bayar</th>
                  <th className="px-5 py-3">Plotting PIC (Companion)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((team) => (
                  <tr key={`${team.category}-${team.id}`} className="hover:bg-[#164e2d]/20">
                    <td className="px-5 py-3 font-semibold text-[#fff8ea]">{team.team_name}</td>
                    <td className="px-5 py-3 text-xs font-bold text-[#fde047]">{team.jenis_lomba}</td>
                    <td className="px-5 py-3 text-xs uppercase font-bold text-[#c2dec7]">{team.payment_status}</td>
                    <td className="px-5 py-3">
                      <select
                        disabled={savingTeamId === team.id}
                        value={team.lo_panitia_id || ''}
                        onChange={(e) => handlePlot(team, e.target.value)}
                        className="bg-[#05140c]/85 border border-white/20 rounded-lg px-3 py-1.5 text-xs text-[#f4ede0] max-w-[260px]"
                      >
                        <option value="">-- Belum Di-plot --</option>
                        {loMembers.map((lo) => {
                          const hasWa = Boolean(lo.no_whatsapp?.trim());
                          return (
                            <option key={lo.id} value={lo.id} disabled={!hasWa}>
                              {lo.nama} {hasWa ? `(${lo.no_whatsapp})` : '— No. WA belum ada'}
                            </option>
                          );
                        })}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
