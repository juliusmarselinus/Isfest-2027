'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import { KAS_NOMINAL_PER_BULAN, getKasTargetByJabatan } from '@/lib/kas-config';

interface KasMonth {
  bulan: string;
  nominal: number | null;
  created_at: string;
}

interface KasPayment {
  id: string;
  created_at: string;
  nim: string;
  bulan: string;
  bukti_transfer_url: string;
  status: 'pending' | 'verified' | 'rejected';
  verified_at: string | null;
}

interface Panitia {
  id: string;
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
}

const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const formatMonth = (dateStr: string) => {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

export default function AdminKasClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [months, setMonths] = useState<KasMonth[]>([]);
  const [payments, setPayments] = useState<KasPayment[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);

  const [filterBulan, setFilterBulan] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Form tambah bulan kas
  const [newMonth, setNewMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [newNominal, setNewNominal] = useState(String(KAS_NOMINAL_PER_BULAN));
  const [creatingMonth, setCreatingMonth] = useState(false);

  // Form catat kas manual
  const [manualOpen, setManualOpen] = useState(false);
  const [manualNim, setManualNim] = useState('');
  const [manualBulan, setManualBulan] = useState('');
  const [manualStatus, setManualStatus] = useState<'verified' | 'pending'>('verified');
  const [savingManual, setSavingManual] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/admin/kas');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data kas');
        return;
      }
      setMonths(data.months || []);
      setPayments(data.payments || []);
      setPanitia(data.panitia || []);
      if ((data.months || []).length > 0 && !manualBulan) {
        setManualBulan(data.months[0].bulan);
      }
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, [manualBulan]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateMonth(e: FormEvent) {
    e.preventDefault();
    setCreatingMonth(true);
    try {
      const res = await fetch('/api/admin/kas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_month',
          bulan: newMonth,
          nominal: newNominal ? Number(newNominal) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menambah bulan kas');
        return;
      }
      showToast('Bulan kas ditambahkan');
      await loadData();
    } finally {
      setCreatingMonth(false);
    }
  }

  async function handleManualPayment(e: FormEvent) {
    e.preventDefault();
    setSavingManual(true);
    try {
      const res = await fetch('/api/admin/kas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nim: manualNim,
          bulan: manualBulan,
          status: manualStatus,
          bukti_transfer_url: 'manual-input-bph',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal mencatat pembayaran');
        return;
      }
      setManualOpen(false);
      showToast('Pembayaran kas dicatat');
      await loadData();
    } finally {
      setSavingManual(false);
    }
  }

  async function handleUpdateStatus(id: string, status: 'pending' | 'verified' | 'rejected') {
    const res = await fetch('/api/admin/kas', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Status diubah menjadi ${status}`);
      await loadData();
    }
  }

  async function handleDeletePayment(id: string) {
    if (!confirm('Hapus catatan pembayaran kas ini?')) return;
    const res = await fetch(`/api/admin/kas?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Catatan kas dihapus');
      await loadData();
    }
  }

  if (loading) {
    return <div className="py-16 text-center text-[#a0b8a0] animate-pulse">Memuat data kas panitia...</div>;
  }

  if (error) {
    return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;
  }

  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));
  const monthNominalMap = new Map(months.map((m) => [m.bulan, Number(m.nominal || 0)]));

  const verifiedPayments = payments.filter((p) => p.status === 'verified');
  const pendingPayments = payments.filter((p) => p.status === 'pending');
  const rejectedPayments = payments.filter((p) => p.status === 'rejected');
  const totalTerkumpul = verifiedPayments.reduce((s, p) => s + (monthNominalMap.get(p.bulan) || 0), 0);

  const filtered = payments.filter((p) => {
    const matchBulan = filterBulan === 'ALL' || p.bulan === filterBulan;
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchBulan && matchStatus;
  });

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#164e2d] border border-[#f5b324] text-[#f4ede0] text-sm font-semibold shadow-2xl">
          ✅ {toast}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Total Kas Terkumpul</p>
          <p className="text-2xl font-black text-[#f5b324] mt-1">{formatRp(totalTerkumpul)}</p>
          <p className="text-xs text-[#4a7a5a] mt-1">{verifiedPayments.length} pembayaran verified</p>
        </div>
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Menunggu Verifikasi</p>
          <p className="text-2xl font-black text-amber-400 mt-1">{pendingPayments.length}</p>
          <p className="text-xs text-[#4a7a5a] mt-1">perlu dicek BPH</p>
        </div>
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Ditolak</p>
          <p className="text-2xl font-black text-red-400 mt-1">{rejectedPayments.length}</p>
          <p className="text-xs text-[#4a7a5a] mt-1">pembayaran rejected</p>
        </div>
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Bulan Kas Aktif</p>
          <p className="text-2xl font-black text-[#f4ede0] mt-1">{months.length} Bulan</p>
          <p className="text-xs text-[#4a7a5a] mt-1">{panitia.length} panitia terdata</p>
        </div>
      </div>

      {/* Kelola Bulan Kas */}
      <div className="bg-[#0a2317]/80 border border-[#d49b28]/40 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#f5b324]">Bulan Kas Panitia</h2>
            <p className="text-xs text-[#a0b8a0]">Tambahkan bulan tagihan kas beserta nominalnya.</p>
          </div>
          {months.length > 0 && panitia.length > 0 && (
            <button
              onClick={() => setManualOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#164e2d] hover:bg-[#1e683d] border border-[#d49b28]/60 text-[#fde047] text-xs font-bold cursor-pointer"
            >
              + Catat Pembayaran Manual
            </button>
          )}
        </div>

        <form onSubmit={handleCreateMonth} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs text-[#d49b28] uppercase mb-1">Bulan</label>
            <input
              type="month"
              value={newMonth}
              onChange={(e) => setNewMonth(e.target.value)}
              required
              className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#d49b28] uppercase mb-1">Nominal (Rp)</label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={newNominal}
              onChange={(e) => setNewNominal(e.target.value)}
              placeholder="20000"
              className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3 py-2 text-sm text-[#f4ede0]"
            />
          </div>
          <button
            type="submit"
            disabled={creatingMonth}
            className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer disabled:opacity-50"
          >
            {creatingMonth ? 'Menyimpan...' : '+ Tambah Bulan Kas'}
          </button>
        </form>

        {months.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {months.map((m) => (
              <div
                key={m.bulan}
                className="px-3 py-1.5 rounded-xl bg-[#081c12] border border-[#2a6e3f] text-xs flex items-center gap-2"
              >
                <span className="font-semibold text-[#f4ede0]">{formatMonth(m.bulan)}</span>
                <span className="text-[#f5b324] font-mono">
                  {m.nominal ? formatRp(m.nominal) : 'Nominal fleksibel'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daftar Pembayaran Kas */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#f4ede0]">Daftar Pembayaran Kas ({filtered.length})</h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              className="bg-[#0a2317] border border-[#2a6e3f] rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
            >
              <option value="ALL">Semua Bulan</option>
              {months.map((m) => (
                <option key={m.bulan} value={m.bulan}>
                  {formatMonth(m.bulan)}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#0a2317] border border-[#2a6e3f] rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
            >
              <option value="ALL">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="bg-[#0a2317]/70 border border-[#2a6e3f] rounded-2xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4a7a5a]">Belum ada catatan pembayaran kas.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#081c12]/80 text-xs uppercase text-[#d49b28]">
                  <tr>
                    <th className="px-6 py-3">Panitia</th>
                    <th className="px-6 py-3">Divisi</th>
                    <th className="px-6 py-3">Bulan</th>
                    <th className="px-6 py-3">Nominal</th>
                    <th className="px-6 py-3">Bukti</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a6e3f]/30">
                  {filtered.map((item) => {
                    const person = panitiaByNim.get(item.nim);
                    const nom = monthNominalMap.get(item.bulan) || 0;
                    return (
                      <tr key={item.id} className="hover:bg-[#164e2d]/20">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#f4ede0]">{person?.nama || item.nim}</p>
                          <p className="text-xs font-mono text-[#4a7a5a]">{item.nim}</p>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-[#d49b28]">
                          {person ? `${person.divisi} (${getKasTargetByJabatan(person.jabatan).totalBulan} bln)` : '-'}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-[#a0b8a0]">{formatMonth(item.bulan)}</td>
                        <td className="px-6 py-3.5 font-bold">{nom ? formatRp(nom) : '-'}</td>
                        <td className="px-6 py-3.5 text-xs">
                          {item.bukti_transfer_url.startsWith('http') ? (
                            <a
                              href={item.bukti_transfer_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#f5b324] underline"
                            >
                              Lihat Bukti
                            </a>
                          ) : (
                            <span className="text-[#4a7a5a] font-mono">{item.bukti_transfer_url}</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              item.status === 'verified'
                                ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40'
                                : item.status === 'rejected'
                                  ? 'bg-red-900/50 text-red-300 border border-red-500/40'
                                  : 'bg-amber-900/50 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {item.status !== 'verified' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'verified')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-900/50 hover:bg-emerald-800/60 text-emerald-300 text-xs font-bold cursor-pointer"
                            >
                              Verifikasi
                            </button>
                          )}
                          {item.status !== 'rejected' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'rejected')}
                              className="px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-300 text-xs cursor-pointer"
                            >
                              Tolak
                            </button>
                          )}
                          <button
                            onClick={() => handleDeletePayment(item.id)}
                            className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-300 text-xs cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal catat kas manual */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a2317] border border-[#d49b28]/60 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#f5b324]">Catat Pembayaran Kas</h3>
              <button onClick={() => setManualOpen(false)} className="text-[#a0b8a0] hover:text-white cursor-pointer">
                ✕
              </button>
            </div>
            <form onSubmit={handleManualPayment} className="space-y-4">
              <div>
                <label className="block text-xs text-[#d49b28] uppercase mb-1">Panitia</label>
                <select
                  value={manualNim}
                  onChange={(e) => setManualNim(e.target.value)}
                  required
                  className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                >
                  <option value="">-- Pilih Panitia --</option>
                  {panitia.map((p) => (
                    <option key={p.id} value={p.nim}>
                      {p.nama} ({p.nim}) — {p.divisi}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#d49b28] uppercase mb-1">Bulan</label>
                <select
                  value={manualBulan}
                  onChange={(e) => setManualBulan(e.target.value)}
                  required
                  className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                >
                  {months.map((m) => (
                    <option key={m.bulan} value={m.bulan}>
                      {formatMonth(m.bulan)} {m.nominal ? `(${formatRp(m.nominal)})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#d49b28] uppercase mb-1">Status</label>
                <select
                  value={manualStatus}
                  onChange={(e) => setManualStatus(e.target.value as 'verified' | 'pending')}
                  className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                >
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setManualOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#2a6e3f] text-sm text-[#a0b8a0] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingManual}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingManual ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
