'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import ExportSection from '@/app/admin/(protected)/loxregis/regis/peserta/components/ExportSection';
import TeamTable from '@/app/admin/(protected)/loxregis/regis/peserta/components/TeamTable';
import type { LoTeam, LoTeamMember } from '@/lib/loxregis-types';
import { broadcastRealtimeUpdate, useRealtimeSync } from '@/lib/useRealtimeSync';

export default function RegisPesertaClient() {
  const [teams, setTeams] = useState<LoTeam[]>([]);
  const [members, setMembers] = useState<LoTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterLomba, setFilterLomba] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/loxregis/teams', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat data pendaftar');
        return;
      }
      setTeams(data.teams || []);
      setMembers(data.members || []);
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

  const membersByTeam = useMemo(() => {
    const map = new Map<string, LoTeamMember[]>();
    members.forEach((m) => {
      const key = `${m.category}-${m.team_id}`;
      const list = map.get(key) || [];
      list.push(m);
      map.set(key, list);
    });
    return map;
  }, [members]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return teams.filter((t) => {
      if (filterLomba !== 'Semua' && t.jenis_lomba !== filterLomba) return false;
      if (filterStatus !== 'Semua' && t.payment_status !== filterStatus.toLowerCase()) return false;
      if (q) {
        const teamMems = membersByTeam.get(`${t.category}-${t.id}`) || [];
        const hit =
          t.team_name.toLowerCase().includes(q) ||
          t.jenis_lomba.toLowerCase().includes(q) ||
          (t.domisili_tim || '').toLowerCase().includes(q) ||
          teamMems.some(
            (m) =>
              m.nama_lengkap.toLowerCase().includes(q) ||
              (m.asal_instansi || '').toLowerCase().includes(q) ||
              (m.no_whatsapp || '').toLowerCase().includes(q)
          );
        if (!hit) return false;
      }
      return true;
    });
  }, [teams, membersByTeam, search, filterLomba, filterStatus]);

  async function handleVerify(team: LoTeam) {
    setSavingId(team.id);
    try {
      const res = await fetch('/api/admin/loxregis/teams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'payment',
          id: team.id,
          category: team.category,
          payment_status: 'verified',
        }),
      });
      if (res.ok) {
        setTeams((prev) =>
          prev.map((t) =>
            t.id === team.id && t.category === team.category ? { ...t, payment_status: 'verified' } : t
          )
        );
      }
    } finally {
      setSavingId(null);
    }
  }

  function exportCsv(lombaFilter: string | null) {
    const rows = teams.filter((t) => !lombaFilter || t.jenis_lomba === lombaFilter);
    const headers = [
      'Nama Tim',
      'Kategori',
      'Lomba',
      'Jenjang',
      'Domisili',
      'Status Bayar',
      'Ketua',
      'No WA Ketua',
      'Instansi',
    ];
    const lines = [headers.join(',')];
    rows.forEach((t) => {
      const mems = membersByTeam.get(`${t.category}-${t.id}`) || [];
      const cap = mems.find((m) => m.is_captain) || mems[0];
      const vals = [
        t.team_name,
        t.category,
        t.jenis_lomba,
        t.jenjang || '',
        t.domisili_tim || '',
        t.payment_status,
        cap?.nama_lengkap || '',
        cap?.no_whatsapp || '',
        cap?.asal_instansi || '',
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      lines.push(vals.join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pendaftar-${(lombaFilter || 'semua').toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <ExpeditionLoader />;
  if (error) return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6ee7b7] font-bold">Admin Panel · Registrasi</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            SEMUA PENDAFTAR
          </h1>
          <p className="text-xs text-[#c2dec7]">Total {teams.length} tim terdaftar</p>
        </div>
        <button
          type="button"
          onClick={() => load(false)}
          className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 hover:border-[#fde047]/60 text-xs font-bold text-[#fde047] cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama tim / instansi / no WA / nama anggota..."
          className="md:col-span-2 bg-[#05140c]/60 border border-white/20 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#f4ede0] placeholder-[#c2dec7]/50 focus:outline-none focus:border-[#fde047]"
        />
        <select
          value={filterLomba}
          onChange={(e) => setFilterLomba(e.target.value)}
          className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-[#f4ede0]"
        >
          <option value="Semua">Semua Lomba</option>
          <option value="UI/UX">UI/UX</option>
          <option value="Datcom">Datcom</option>
          <option value="Mobile Legends">Mobile Legends</option>
          <option value="Valorant">Valorant</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-[#f4ede0]"
        >
          <option value="Semua">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <TeamTable teams={filtered} membersByTeam={membersByTeam} savingId={savingId} onVerify={handleVerify} />

      <ExportSection onExport={exportCsv} />
    </div>
  );
}
