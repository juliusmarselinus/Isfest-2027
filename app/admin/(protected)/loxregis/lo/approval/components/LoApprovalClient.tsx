'use client';

import { useCallback, useEffect, useState } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

interface EditRequestRow {
  id: string;
  team_id: string;
  category: 'akademik' | 'nonakademik';
  team_name: string;
  jenis_lomba: string;
  requested_by: string;
  status: 'pending' | 'approved' | 'rejected';
  payload: {
    new_team_name?: string;
    members?: Array<{
      id?: string;
      nama_lengkap?: string;
      no_whatsapp?: string;
      asal_instansi?: string;
      nickname?: string;
      id_game?: string;
    }>;
  };
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export default function LoApprovalClient() {
  const [requests, setRequests] = useState<EditRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/loxregis/edit-requests', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat permintaan edit');
        return;
      }
      setRequests(data.requests || []);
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

  async function handleDecision(id: string, decision: 'approved' | 'rejected') {
    setSavingId(id);
    try {
      const res = await fetch('/api/admin/loxregis/edit-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, decision }),
      });
      const data = await res.json();
      if (res.ok && data.request) {
        setRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
      }
    } finally {
      setSavingId(null);
    }
  }

  if (loading) return <ExpeditionLoader />;
  if (error) return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;

  const filtered = requests.filter((r) => r.status === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#fb923c] font-bold">LO Monitor</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            APPROVAL EDIT DATA
          </h1>
        </div>
        <button
          type="button"
          onClick={() => load(false)}
          className="px-4 py-2 rounded-xl bg-[#04120a]/60 border border-white/20 text-xs font-bold text-[#fde047] cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      <div className="flex gap-2">
        {(['pending', 'approved', 'rejected'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer ${
              tab === k
                ? 'bg-[#fde047] text-[#081c12]'
                : 'bg-[#04120a]/45 border border-white/20 text-[#c2dec7]'
            }`}
          >
            {k} ({requests.filter((r) => r.status === k).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/15 bg-[#04120a]/40 p-10 text-center text-sm text-[#c2dec7]">
          Tidak ada permintaan edit dengan status {tab}.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-white/20 bg-[#04120a]/50 p-5 space-y-3 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#fde047]">{req.team_name}</h3>
                  <p className="text-xs text-[#c2dec7]">
                    {req.jenis_lomba} · Diajukan oleh <strong>{req.requested_by}</strong>
                  </p>
                </div>
                {req.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={savingId === req.id}
                      onClick={() => handleDecision(req.id, 'approved')}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      ✓ Setujui &amp; Terapkan
                    </button>
                    <button
                      type="button"
                      disabled={savingId === req.id}
                      onClick={() => handleDecision(req.id, 'rejected')}
                      className="px-3.5 py-1.5 rounded-lg border border-red-500/50 text-red-300 text-xs font-bold cursor-pointer"
                    >
                      ✕ Tolak
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-[#c2dec7]">
                    {req.status.toUpperCase()} oleh {req.reviewed_by || '-'}
                  </span>
                )}
              </div>

              {req.payload.new_team_name && req.payload.new_team_name !== req.team_name && (
                <p className="text-xs text-[#e6f2e8]">
                  Nama Tim Baru: <strong className="text-[#fde047]">{req.payload.new_team_name}</strong>
                </p>
              )}

              {Array.isArray(req.payload.members) && req.payload.members.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {req.payload.members.map((m, i) => (
                    <div key={m.id || i} className="rounded-xl bg-[#05140c]/70 border border-white/10 p-3 space-y-0.5">
                      <p className="font-bold text-[#f4ede0]">{m.nama_lengkap}</p>
                      <p className="text-[#c2dec7]">Instansi: {m.asal_instansi || '-'}</p>
                      <p className="text-[#c2dec7]">WA: {m.no_whatsapp || '-'}</p>
                      {(m.nickname || m.id_game) && (
                        <p className="text-[#fde047] font-mono">
                          {m.nickname || '-'} ({m.id_game || '-'})
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
