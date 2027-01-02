'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import type { LoMember, LoTeam, LoTeamMember } from '@/lib/loxregis-types';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

export default function LoAnggotaClient() {
  const [teams, setTeams] = useState<LoTeam[]>([]);
  const [members, setMembers] = useState<LoTeamMember[]>([]);
  const [loMembers, setLoMembers] = useState<LoMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [filterLo, setFilterLo] = useState('all');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  // Edit Request Modal
  const [editingTeam, setEditingTeam] = useState<LoTeam | null>(null);
  const [editTeamName, setEditTeamName] = useState('');
  const [editMembers, setEditMembers] = useState<LoTeamMember[]>([]);
  const [submittingEdit, setSubmittingEdit] = useState(false);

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
        if (!silent) setError(data.error || 'Gagal memuat data tim');
        return;
      }
      setTeams(((data.teams || []) as LoTeam[]).filter((t) => t.payment_status === 'verified'));
      setMembers(data.members || []);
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
      if (filterLo !== 'all' && t.lo_panitia_id !== filterLo) return false;
      if (q) {
        const mems = membersByTeam.get(`${t.category}-${t.id}`) || [];
        const hit =
          t.team_name.toLowerCase().includes(q) ||
          t.jenis_lomba.toLowerCase().includes(q) ||
          mems.some((m) => m.nama_lengkap.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [teams, membersByTeam, filterLo, search]);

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
        showToast('success', nextVal ? `Tim ${team.team_name} ditandai sudah dicek` : 'Tanda cek dihapus');
      }
    } finally {
      setSavingId(null);
    }
  }

  function openEditModal(team: LoTeam) {
    const mems = membersByTeam.get(`${team.category}-${team.id}`) || [];
    setEditingTeam(team);
    setEditTeamName(team.team_name);
    setEditMembers(mems.map((m) => ({ ...m })));
  }

  async function handleSubmitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTeam) return;
    setSubmittingEdit(true);
    try {
      const res = await fetch('/api/admin/loxregis/edit-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team_id: editingTeam.id,
          category: editingTeam.category,
          team_name: editingTeam.team_name,
          jenis_lomba: editingTeam.jenis_lomba,
          payload: {
            new_team_name: editTeamName,
            members: editMembers.map((m) => ({
              id: m.id,
              nama_lengkap: m.nama_lengkap,
              no_whatsapp: m.no_whatsapp || '',
              asal_instansi: m.asal_instansi || '',
              nickname: m.nickname || '',
              id_game: m.id_game || '',
            })),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal mengajukan edit');
        return;
      }
      setEditingTeam(null);
      showToast('success', 'Permintaan edit dikirim ke Koor LO untuk di-approve!');
    } finally {
      setSubmittingEdit(false);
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
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6ee7b7] font-bold">LO Monitor · Anggota</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            LIHAT ANGGOTA TIM
          </h1>
          <p className="text-xs text-[#c2dec7]">
            Periksa kelengkapan data peserta dan ajukan perubahan jika ada kesalahan data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load(false)}
          className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 text-xs font-bold text-[#fde047] cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama tim, lomba, atau nama anggota..."
          className="bg-[#05140c]/60 border border-white/20 rounded-xl px-4 py-2.5 text-xs text-[#f4ede0]"
        />
        <select
          value={filterLo}
          onChange={(e) => setFilterLo(e.target.value)}
          className="bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs text-[#f4ede0]"
        >
          <option value="all">Semua PIC / LO</option>
          {loMembers.map((lo) => (
            <option key={lo.id} value={lo.id}>
              {lo.nama}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filtered.map((team) => {
          const mems = membersByTeam.get(`${team.category}-${team.id}`) || [];
          const lo = team.lo_panitia_id ? loMap.get(team.lo_panitia_id) : null;
          return (
            <div
              key={`${team.category}-${team.id}`}
              className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 space-y-4 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#fde047]">{team.team_name}</h3>
                  <p className="text-xs text-[#c2dec7]">
                    {team.jenis_lomba} · PIC: <strong>{lo?.nama || 'Belum di-plot'}</strong> · Status Bayar:{' '}
                    <span className="uppercase font-bold">{team.payment_status}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={savingId === team.id}
                    onClick={() => toggleCheck(team)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      team.is_data_correct
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#05140c]/80 border border-white/20 text-[#c2dec7]'
                    }`}
                  >
                    {team.is_data_correct ? '✓ Sudah Dicek' : 'Tandai Sudah Dicek'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(team)}
                    className="px-3 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] text-[#fde047] text-xs font-bold cursor-pointer"
                  >
                    ✎ Ajukan Edit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {mems.map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#05140c]/70 border border-white/10 p-3 space-y-0.5">
                    <p className="font-bold text-[#fff8ea]">
                      {m.nama_lengkap} {m.is_captain && <span className="text-[#fde047]">(Ketua)</span>}
                    </p>
                    <p className="text-[#c2dec7]">{m.asal_instansi || '-'}</p>
                    <p className="text-[#c2dec7]">WA: {m.no_whatsapp || '-'}</p>
                    {(m.nickname || m.id_game) && (
                      <p className="text-[#fde047] font-mono">
                        {m.nickname || '-'} ({m.id_game || '-'})
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Ajukan Edit */}
      {editingTeam && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitEdit}
            className="bg-[#071a10]/95 border border-[#fde047]/60 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h3 className="text-lg font-black text-[#fde047]">Ajukan Edit Data · {editingTeam.team_name}</h3>
              <button type="button" onClick={() => setEditingTeam(null)} className="text-[#c2dec7] cursor-pointer">
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#d49b28] uppercase">Nama Tim</label>
              <input
                type="text"
                value={editTeamName}
                onChange={(e) => setEditTeamName(e.target.value)}
                className="w-full bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-[#f4ede0]"
              />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold text-[#d49b28] uppercase">Anggota Tim</p>
              {editMembers.map((m, idx) => (
                <div key={m.id} className="rounded-xl bg-[#05140c]/70 border border-white/15 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={m.nama_lengkap}
                    onChange={(e) =>
                      setEditMembers((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, nama_lengkap: e.target.value } : row))
                      )
                    }
                    placeholder="Nama Lengkap"
                    className="bg-[#081c12] border border-white/20 rounded-lg px-3 py-1.5 text-[#f4ede0]"
                  />
                  <input
                    type="text"
                    value={m.no_whatsapp || ''}
                    onChange={(e) =>
                      setEditMembers((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, no_whatsapp: e.target.value } : row))
                      )
                    }
                    placeholder="No. WhatsApp"
                    className="bg-[#081c12] border border-white/20 rounded-lg px-3 py-1.5 text-[#f4ede0]"
                  />
                  <input
                    type="text"
                    value={m.asal_instansi || ''}
                    onChange={(e) =>
                      setEditMembers((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, asal_instansi: e.target.value } : row))
                      )
                    }
                    placeholder="Asal Instansi"
                    className="bg-[#081c12] border border-white/20 rounded-lg px-3 py-1.5 text-[#f4ede0]"
                  />
                  {editingTeam.category === 'nonakademik' && (
                    <input
                      type="text"
                      value={m.nickname || ''}
                      onChange={(e) =>
                        setEditMembers((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, nickname: e.target.value } : row))
                        )
                      }
                      placeholder="Nickname Game"
                      className="bg-[#081c12] border border-white/20 rounded-lg px-3 py-1.5 text-[#f4ede0]"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/15">
              <button
                type="button"
                onClick={() => setEditingTeam(null)}
                className="px-4 py-2 rounded-xl border border-white/20 text-xs text-[#c2dec7] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submittingEdit}
                className="px-4 py-2 rounded-xl bg-[#fde047] text-[#081c12] text-xs font-black uppercase cursor-pointer"
              >
                {submittingEdit ? 'Mengirim...' : 'Kirim Permintaan Edit'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
