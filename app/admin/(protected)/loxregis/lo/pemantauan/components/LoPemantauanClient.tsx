'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import type { LoMember, LoTeam } from '@/lib/loxregis-types';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

export default function LoPemantauanClient() {
  const [teams, setTeams] = useState<LoTeam[]>([]);
  const [loMembers, setLoMembers] = useState<LoMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterLo, setFilterLo] = useState('all');
  const [filterCheck, setFilterCheck] = useState<'all' | 'checked' | 'unchecked'>('all');
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/loxregis/teams', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat pemantauan LO');
        return;
      }
      setTeams(((data.teams || []) as LoTeam[]).filter((t) => t.payment_status === 'verified'));
      setLoMembers(data.loMembers || []);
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

  const loMap = useMemo(() => {
    const m = new Map<string, LoMember>();
    loMembers.forEach((lo) => m.set(lo.id, lo));
    return m;
  }, [loMembers]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return teams.filter((t) => {
      if (filterLo === 'unassigned' && t.lo_panitia_id) return false;
      if (filterLo !== 'all' && filterLo !== 'unassigned' && t.lo_panitia_id !== filterLo) return false;
      if (filterCheck === 'checked' && !t.is_data_correct) return false;
      if (filterCheck === 'unchecked' && t.is_data_correct) return false;
      if (q && !t.team_name.toLowerCase().includes(q) && !t.jenis_lomba.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [teams, search, filterLo, filterCheck]);

  async function toggleCheck(team: LoTeam) {
    setSavingId(team.id);
    try {
      const nextVal = !team.is_data_correct;
      const res = await fetch('/api/admin/loxregis/teams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_check',
          id: team.id,
          category: team.category,
          is_data_correct: nextVal,
        }),
      });
      if (res.ok) {
        setTeams((prev) =>
          prev.map((t) => (t.id === team.id && t.category === team.category ? { ...t, is_data_correct: nextVal } : t))
        );
      }
    } finally {
      setSavingId(null);
    }
  }

  if (loading) return <ExpeditionLoader />;
  if (error) return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;

  const checkedCount = teams.filter((t) => t.is_data_correct).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#38bdf8] font-bold">LO Monitor</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            PEMANTAUAN LO
          </h1>
          <p className="text-xs text-[#c2dec7]">
            {checkedCount}/{teams.length} tim sudah dicek kelengkapan datanya
          </p>
        </div>
        <button
          type="button"
          onClick={() => load(false)}
          className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 hover:border-[#fde047]/60 text-xs font-bold text-[#fde047] cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama tim atau lomba..."
          className="bg-[#05140c]/60 border border-white/20 rounded-xl px-4 py-2.5 text-xs text-[#f4ede0]"
        />
        <select
          value={filterLo}
          onChange={(e) => setFilterLo(e.target.value)}
          className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-[#f4ede0]"
        >
          <option value="all">Semua LO</option>
          <option value="unassigned">Belum Ada LO</option>
          {loMembers.map((lo) => (
            <option key={lo.id} value={lo.id}>
              {lo.nama}
            </option>
          ))}
        </select>
        <select
          value={filterCheck}
          onChange={(e) => setFilterCheck(e.target.value as 'all' | 'checked' | 'unchecked')}
          className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-[#f4ede0]"
        >
          <option value="all">Semua Status Cek</option>
          <option value="checked">Sudah Dicek</option>
          <option value="unchecked">Belum Dicek</option>
        </select>
      </div>

      <div className="bg-[#04120a]/40 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#05140c]/70 text-xs uppercase text-[#d49b28]">
              <tr>
                <th className="px-5 py-3">Nama Tim</th>
                <th className="px-5 py-3">Lomba</th>
                <th className="px-5 py-3">LO Pendamping</th>
                <th className="px-5 py-3">Status Bayar</th>
                <th className="px-5 py-3 text-right">Cek Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((t) => {
                const lo = t.lo_panitia_id ? loMap.get(t.lo_panitia_id) : null;
                return (
                  <tr key={`${t.category}-${t.id}`} className="hover:bg-[#164e2d]/20">
                    <td className="px-5 py-3.5 font-semibold text-[#fff8ea]">{t.team_name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#fde047] font-bold">{t.jenis_lomba}</td>
                    <td className="px-5 py-3.5 text-xs text-[#c2dec7]">
                      {lo ? (
                        <span>
                          <strong className="text-[#f4ede0]">{lo.nama}</strong> · {lo.no_whatsapp || 'WA kosong'}
                        </span>
                      ) : (
                        <span className="text-amber-300 italic">Belum di-plot</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs uppercase font-bold text-[#c2dec7]">{t.payment_status}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={savingId === t.id}
                        onClick={() => toggleCheck(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                          t.is_data_correct
                            ? 'bg-emerald-700/80 text-white border border-emerald-400/40'
                            : 'bg-[#05140c]/80 text-[#c2dec7] border border-white/20 hover:border-[#fde047]'
                        }`}
                      >
                        {t.is_data_correct ? '✓ Sudah Dicek' : 'Tandai Dicek'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
