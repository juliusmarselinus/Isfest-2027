'use client';

import { useCallback, useEffect, useState } from 'react';
import ExpeditionLoader from '@/components/layout/ExpeditionLoader';

interface Team {
  id: string;
  team_name: string;
  jenis_lomba: string;
  jenjang: string | null;
  domisili_tim: string | null;
  bukti_transfer_url: string | null;
  payment_status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

interface TeamMember {
  id: string;
  team_id: string;
  nama_lengkap: string;
  no_whatsapp: string | null;
  email: string | null;
  asal_instansi: string | null;
  is_captain: boolean;
  nickname?: string | null;
  id_game?: string | null;
}

export default function AdminTeamsClient({
  category,
}: {
  category: 'akademik' | 'nonakademik';
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Team | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const endpoint = category === 'akademik' ? '/api/aka/tim' : '/api/nonaka/tim';
      const res = await fetch(endpoint);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data tim');
        return;
      }
      setTeams(data.teams || []);
      setMembers(data.members || []);
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleUpdateStatus(id: string, payment_status: 'verified' | 'rejected' | 'pending') {
    const endpoint = category === 'akademik' ? '/api/aka/tim' : '/api/nonaka/tim';
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, payment_status }),
    });
    if (res.ok) {
      await loadData();
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, payment_status } : null));
      }
    }
  }

  const filtered = teams.filter((t) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      t.team_name.toLowerCase().includes(q) ||
      t.jenis_lomba.toLowerCase().includes(q) ||
      (t.domisili_tim || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-5">
          <p className="text-xs text-[#c2dec7] uppercase">Total Tim</p>
          <p className="text-2xl font-black text-[#f5b324] mt-1">{teams.length}</p>
        </div>
        <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-5">
          <p className="text-xs text-[#c2dec7] uppercase">Terverifikasi</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">
            {teams.filter((t) => t.payment_status === 'verified').length}
          </p>
        </div>
        <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-5">
          <p className="text-xs text-[#c2dec7] uppercase">Menunggu Verifikasi</p>
          <p className="text-2xl font-black text-amber-300 mt-1">
            {teams.filter((t) => t.payment_status === 'pending').length}
          </p>
        </div>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cari nama tim, lomba, atau domisili..."
        className="w-full max-w-md bg-[#05140c]/55 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] placeholder-[#c2dec7]/50 focus:outline-none focus:border-[#d49b28]"
      />

      <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#c2dec7]/65">Belum ada tim terdaftar.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#05140c]/55 text-xs uppercase text-[#d49b28]">
                <tr>
                  <th className="px-6 py-3">Nama Tim</th>
                  <th className="px-6 py-3">Cabang Lomba</th>
                  <th className="px-6 py-3">Jenjang &amp; Domisili</th>
                  <th className="px-6 py-3">Status Bayar</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((team) => (
                  <tr key={team.id} className="hover:bg-[#164e2d]/20">
                    <td className="px-6 py-3.5 font-semibold text-[#f4ede0]">{team.team_name}</td>
                    <td className="px-6 py-3.5 text-xs font-bold text-[#f5b324]">{team.jenis_lomba}</td>
                    <td className="px-6 py-3.5 text-xs text-[#c2dec7]">
                      {team.jenjang || '-'} · {team.domisili_tim || '-'}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          team.payment_status === 'verified'
                            ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40'
                            : team.payment_status === 'rejected'
                              ? 'bg-red-900/50 text-red-300 border border-red-500/40'
                              : 'bg-amber-900/50 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {team.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelected(team)}
                        className="px-3 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] text-[#fde047] text-xs font-bold cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#071a10]/95 backdrop-blur-md border border-[#fde047]/60 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/15 pb-4">
              <div>
                <h3 className="text-xl font-black text-[#f5b324]">{selected.team_name}</h3>
                <p className="text-xs text-[#c2dec7]">
                  {selected.jenis_lomba} · {selected.jenjang || '-'} · {selected.domisili_tim || '-'}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="text-[#c2dec7] hover:text-white cursor-pointer">
                ✕
              </button>
            </div>

            {selected.bukti_transfer_url && (
              <div className="text-xs">
                <a
                  href={`/api/bph/file?url=${encodeURIComponent(selected.bukti_transfer_url)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#f5b324] underline font-semibold"
                >
                  Lihat Bukti Pembayaran ↗
                </a>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-[#d49b28]">Anggota Tim</h4>
              <div className="space-y-2">
                {members
                  .filter((m) => m.team_id === selected.id)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl bg-[#05140c]/55 border border-white/15 text-xs flex flex-wrap justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-[#f4ede0]">
                          {m.nama_lengkap}{' '}
                          {m.is_captain && (
                            <span className="ml-1 px-2 py-0.5 rounded bg-[#f5b324]/20 text-[#f5b324] text-[10px]">
                              Ketua
                            </span>
                          )}
                        </p>
                        <p className="text-[#c2dec7]">{m.asal_instansi || '-'}</p>
                      </div>
                      <div className="text-right text-[#c2dec7]">
                        <p>{m.email || '-'}</p>
                        <p>{m.no_whatsapp || '-'}</p>
                        {(m.nickname || m.id_game) && (
                          <p className="text-[#fde047] font-mono">{m.nickname || m.id_game}</p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
              <button
                type="button"
                onClick={() => handleUpdateStatus(selected.id, 'verified')}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
              >
                ✓ Verifikasi Pembayaran
              </button>
              <button
                type="button"
                onClick={() => handleUpdateStatus(selected.id, 'rejected')}
                className="px-4 py-2 rounded-xl border border-red-500/50 text-red-300 hover:bg-red-950/50 text-xs font-bold cursor-pointer"
              >
                ✕ Tolak Pembayaran
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
