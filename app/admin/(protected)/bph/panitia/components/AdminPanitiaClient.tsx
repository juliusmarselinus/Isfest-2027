'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import { broadcastRealtimeUpdate, useRealtimeSync } from '@/lib/useRealtimeSync';

interface Division {
  name: string;
  fungsi: string;
}

interface Panitia {
  id: string;
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
  created_at: string;
}

const JABATAN_LIST = ['Anggota', 'Koordinator', 'Bendahara', 'Sekretaris', 'Wakil', 'Ketua', 'Supervisi'];

export default function AdminPanitiaClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [divisions, setDivisions] = useState<Division[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [canEdit, setCanEdit] = useState(false);
  const [filterDivisi, setFilterDivisi] = useState('ALL');

  // Form tambah panitia
  const [nim, setNim] = useState('');
  const [nama, setNama] = useState('');
  const [divisi, setDivisi] = useState('');
  const [jabatan, setJabatan] = useState('Anggota');
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await fetch('/api/admin/bph/panitia', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat data panitia');
        return;
      }
      setDivisions(data.divisions || []);
      setPanitia(data.panitia || []);
      setCanEdit(Boolean(data.canEdit));
      if ((data.divisions || []).length > 0 && !divisi) {
        setDivisi(data.divisions[0].name);
      }
    } catch {
      if (!silent) setError('Gagal menghubungi server');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [divisi]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(() => loadData(true), {
    topic: 'funding',
    intervalMs: 5000,
    tables: ['panitia', 'divisions'],
  });

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/bph/panitia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nim, nama, divisi, jabatan }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menambah panitia');
        return;
      }
      setNim('');
      setNama('');
      showToast('Panitia ditambahkan');
      await loadData();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item: Panitia) {
    if (!confirm(`Hapus ${item.nama} (${item.nim}) dari daftar panitia?`)) return;
    const res = await fetch(`/api/admin/bph/panitia?id=${item.id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Panitia dihapus');
      await loadData();
    }
  }

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;
  }

  const filtered = filterDivisi === 'ALL' ? panitia : panitia.filter((p) => p.divisi === filterDivisi);

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#164e2d] border border-[#f5b324] text-[#f4ede0] text-sm font-semibold shadow-2xl">
          ✅ {toast}
        </div>
      )}

      {/* Ringkasan 11 Divisi */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {divisions.map((d) => {
          const count = panitia.filter((p) => p.divisi === d.name).length;
          const active = filterDivisi === d.name;
          return (
            <button
              key={d.name}
              onClick={() => setFilterDivisi(active ? 'ALL' : d.name)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                active
                  ? 'bg-[#164e2d] border-[#f5b324]'
                  : 'bg-[#04120a]/35 backdrop-blur-md border-white/20 hover:border-[#d49b28]/60'
              }`}
            >
              <p className="font-bold text-sm text-[#f4ede0]">{d.name}</p>
              <p className="text-xs text-[#d49b28]">{d.fungsi}</p>
              <p className="text-xs text-[#c2dec7] mt-2">{count} anggota</p>
            </button>
          );
        })}
      </div>

      {/* Form Tambah Panitia (hanya BPH & LO) */}
      {canEdit && (
        <form onSubmit={handleAdd} className="bg-[#04120a]/40 backdrop-blur-md border border-[#fde047]/35 shadow-xl rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#f5b324]">Tambah Panitia Aktif</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs text-[#d49b28] uppercase mb-1">NIM (11 digit)</label>
              <input
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="00000123456"
                required
                pattern="\d{11}"
                className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#d49b28] uppercase mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama panitia"
                required
                className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#d49b28] uppercase mb-1">Divisi</label>
              <select
                value={divisi}
                onChange={(e) => setDivisi(e.target.value)}
                className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
              >
                {divisions.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.fungsi})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#d49b28] uppercase mb-1">Jabatan</label>
              <select
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value)}
                className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
              >
                {JABATAN_LIST.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : '+ Tambah'}
            </button>
          </div>
        </form>
      )}

      {/* Tabel Panitia */}
      <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/15 flex items-center justify-between">
          <h3 className="font-bold text-[#f4ede0]">
            Daftar Panitia {filterDivisi !== 'ALL' ? `— ${filterDivisi}` : ''} ({filtered.length})
          </h3>
          {filterDivisi !== 'ALL' && (
            <button
              onClick={() => setFilterDivisi('ALL')}
              className="text-xs text-[#d49b28] hover:underline cursor-pointer"
            >
              Tampilkan Semua Divisi
            </button>
          )}
        </div>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#c2dec7]/65">Belum ada data panitia.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#05140c]/55 text-xs uppercase text-[#d49b28]">
                <tr>
                  <th className="px-6 py-3">NIM</th>
                  <th className="px-6 py-3">Nama</th>
                  <th className="px-6 py-3">Divisi</th>
                  <th className="px-6 py-3">Jabatan</th>
                  {canEdit && <th className="px-6 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#164e2d]/20">
                    <td className="px-6 py-3.5 font-mono text-xs text-[#c2dec7]">{item.nim}</td>
                    <td className="px-6 py-3.5 font-semibold text-[#f4ede0]">{item.nama}</td>
                    <td className="px-6 py-3.5 text-xs text-[#d49b28]">{item.divisi}</td>
                    <td className="px-6 py-3.5 text-xs text-[#c2dec7]">{item.jabatan}</td>
                    {canEdit && (
                      <td className="px-6 py-3.5 text-right">
                        <button
                          onClick={() => handleDelete(item)}
                          className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-300 text-xs cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
