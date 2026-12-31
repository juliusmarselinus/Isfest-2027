'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';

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
}

interface Denda {
  id: number;
  nim: string;
  tanggal_denda: string;
  jenis_denda: string;
  alasan_denda: string;
  jumlah_denda: number;
  status_pembayaran: 'Belum Lunas' | 'Lunas';
  tanggal_pembayaran: string | null;
  created_at: string;
}

const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const JENIS_PRESETS = ['Terlambat Rapat', 'Tidak Hadir Rapat', 'Telat Deadline', 'Atribut / Dresscode', 'Lainnya'];

export default function FundingAnggotaClient({ username }: { username: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [isPlotted, setIsPlotted] = useState(false);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [denda, setDenda] = useState<Denda[]>([]);
  const [selectedDivisi, setSelectedDivisi] = useState<string | null>(null);

  // Modal input denda
  const [dendaModalOpen, setDendaModalOpen] = useState(false);
  const [dendaNim, setDendaNim] = useState('');
  const [dendaJenis, setDendaJenis] = useState(JENIS_PRESETS[0]);
  const [dendaAlasan, setDendaAlasan] = useState('');
  const [dendaJumlah, setDendaJumlah] = useState('');
  const [dendaTanggal, setDendaTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [dendaStatus, setDendaStatus] = useState<'Belum Lunas' | 'Lunas'>('Belum Lunas');
  const [submittingDenda, setSubmittingDenda] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/admin/sponsorfunding/overview');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data');
        return;
      }
      setIsPlotted(Boolean(data.isPlotted));
      setDivisions(data.divisions || []);
      setPanitia(data.panitia || []);
      setDenda(data.denda || []);
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openDendaModal = (nim = '') => {
    setDendaNim(nim);
    setDendaJenis(JENIS_PRESETS[0]);
    setDendaAlasan('');
    setDendaJumlah('');
    setDendaTanggal(new Date().toISOString().slice(0, 10));
    setDendaStatus('Belum Lunas');
    setDendaModalOpen(true);
  };

  async function handleSubmitDenda(e: FormEvent) {
    e.preventDefault();
    setSubmittingDenda(true);
    try {
      const res = await fetch('/api/admin/sponsorfunding/denda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nim: dendaNim,
          jenis_denda: dendaJenis,
          alasan_denda: dendaAlasan,
          jumlah_denda: Number(dendaJumlah),
          tanggal_denda: dendaTanggal,
          status_pembayaran: dendaStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan denda');
        return;
      }
      setDendaModalOpen(false);
      showToast('Denda berhasil ditambahkan');
      await loadData();
    } finally {
      setSubmittingDenda(false);
    }
  }

  async function handleToggleStatus(item: Denda) {
    const nextStatus = item.status_pembayaran === 'Lunas' ? 'Belum Lunas' : 'Lunas';
    const res = await fetch('/api/admin/sponsorfunding/denda', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, status_pembayaran: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Gagal mengubah status');
      return;
    }
    showToast(`Status diubah menjadi ${nextStatus}`);
    await loadData();
  }

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">
        ⚠️ {error}
      </div>
    );
  }

  // STATE 1: BELUM DI-PLOT
  if (!isPlotted || divisions.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-8 bg-[#05140c]/55/90 border border-[#d49b28]/50 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#164e2d] border border-[#d49b28]/60 flex items-center justify-center text-3xl">
          ⏳
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
            Kamu Belum Di-plot ke Divisi Mana Pun
          </h2>
          <p className="text-sm text-[#c2dec7] leading-relaxed">
            Akun <span className="font-mono text-[#f5b324]">@{username}</span> belum mendapatkan pembagian divisi PJ dari{' '}
            <strong className="text-[#f4ede0]">Koordinator Sponsor &amp; Funding</strong>.
          </p>
          <p className="text-xs text-[#c2dec7]/65">
            Silakan hubungi Koor Sponsor &amp; Funding agar melakukan plotting divisi untuk akunmu terlebih dahulu, lalu tekan tombol refresh di bawah.
          </p>
        </div>
        <button
          onClick={loadData}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer hover:opacity-95 transition-opacity"
        >
          🔄 Refresh Status Plotting
        </button>
      </div>
    );
  }

  // STATE 2: SUDAH DI-PLOT
  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));

  const activeDivisiObj = selectedDivisi ? divisions.find((d) => d.name === selectedDivisi) : null;
  const activePanitia = selectedDivisi ? panitia.filter((p) => p.divisi === selectedDivisi) : [];
  const activePanitiaNims = new Set(activePanitia.map((p) => p.nim));
  const activeDenda = selectedDivisi ? denda.filter((d) => activePanitiaNims.has(d.nim)) : [];

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#164e2d] border border-[#f5b324] text-[#f4ede0] text-sm font-semibold shadow-2xl">
          ✅ {toast}
        </div>
      )}

      {/* GRID DIVISI PJ */}
      {!selectedDivisi && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {divisions.map((div) => {
            const divPanitia = panitia.filter((p) => p.divisi === div.name);
            const divNims = new Set(divPanitia.map((p) => p.nim));
            const divDenda = denda.filter((d) => divNims.has(d.nim));
            const divTotal = divDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
            const divBelum = divDenda
              .filter((d) => d.status_pembayaran === 'Belum Lunas')
              .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

            return (
              <button
                key={div.name}
                onClick={() => setSelectedDivisi(div.name)}
                className="text-left group bg-[#04120a]/35 backdrop-blur-md hover:bg-[#0e3320] border border-white/20 hover:border-[#d49b28] rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-black text-lg text-[#f4ede0] group-hover:text-[#f5b324] transition-colors">
                      {div.name}
                    </h3>
                    <p className="text-xs text-[#d49b28] font-medium">{div.fungsi}</p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#164e2d] text-[#c2dec7] font-semibold">
                    {divPanitia.length} panitia
                  </span>
                </div>

                <div className="pt-3 border-t border-white/15 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#c2dec7]">Total Denda</span>
                    <span className="font-bold text-[#f4ede0]">{formatRp(divTotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#c2dec7]">Belum Lunas</span>
                    <span className={`font-bold ${divBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {formatRp(divBelum)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* DETAIL DIVISI PJ */}
      {selectedDivisi && activeDivisiObj && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#071a10]/95 backdrop-blur-md border border-[#fde047]/40 rounded-2xl p-6">
            <div>
              <button
                onClick={() => setSelectedDivisi(null)}
                className="text-xs text-[#d49b28] hover:underline mb-2 inline-block cursor-pointer"
              >
                ← Kembali ke divisi PJ saya
              </button>
              <h2 className="text-2xl font-black text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
                {activeDivisiObj.name} — {activeDivisiObj.fungsi}
              </h2>
              <p className="text-xs text-[#c2dec7] mt-1">
                {activePanitia.length} anggota panitia · {activeDenda.length} catatan denda
              </p>
            </div>
            {activePanitia.length > 0 && (
              <button
                onClick={() => openDendaModal(activePanitia[0].nim)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer"
              >
                + Input Denda di Divisi Ini
              </button>
            )}
          </div>

          <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/15">
              <h3 className="font-bold text-[#f4ede0]">Daftar Anggota Divisi</h3>
            </div>
            {activePanitia.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#c2dec7]/65">
                Belum ada data panitia di divisi {activeDivisiObj.name}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#05140c]/55 text-xs uppercase text-[#d49b28]">
                    <tr>
                      <th className="px-6 py-3">NIM</th>
                      <th className="px-6 py-3">Nama</th>
                      <th className="px-6 py-3">Jabatan</th>
                      <th className="px-6 py-3">Total Denda</th>
                      <th className="px-6 py-3">Belum Lunas</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {activePanitia.map((p) => {
                      const pDenda = activeDenda.filter((d) => d.nim === p.nim);
                      const pTotal = pDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
                      const pBelum = pDenda
                        .filter((d) => d.status_pembayaran === 'Belum Lunas')
                        .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
                      return (
                        <tr key={p.id} className="hover:bg-[#164e2d]/20">
                          <td className="px-6 py-3.5 font-mono text-xs text-[#c2dec7]">{p.nim}</td>
                          <td className="px-6 py-3.5 font-semibold text-[#f4ede0]">{p.nama}</td>
                          <td className="px-6 py-3.5 text-xs text-[#d49b28]">{p.jabatan}</td>
                          <td className="px-6 py-3.5 font-medium">{formatRp(pTotal)}</td>
                          <td className={`px-6 py-3.5 font-bold ${pBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {formatRp(pBelum)}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              onClick={() => openDendaModal(p.nim)}
                              className="px-3 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] text-[#fde047] text-xs font-bold cursor-pointer"
                            >
                              + Denda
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

          <div className="bg-[#04120a]/35 backdrop-blur-md border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/15">
              <h3 className="font-bold text-[#f4ede0]">Riwayat Denda ({activeDivisiObj.name})</h3>
            </div>
            {activeDenda.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#c2dec7]/65">Belum ada catatan denda di divisi ini.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#05140c]/55 text-xs uppercase text-[#d49b28]">
                    <tr>
                      <th className="px-6 py-3">Tanggal</th>
                      <th className="px-6 py-3">Nama</th>
                      <th className="px-6 py-3">Jenis &amp; Alasan</th>
                      <th className="px-6 py-3">Nominal</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {activeDenda.map((item) => {
                      const person = panitiaByNim.get(item.nim);
                      return (
                        <tr key={item.id} className="hover:bg-[#164e2d]/20">
                          <td className="px-6 py-3.5 text-xs text-[#c2dec7] whitespace-nowrap">{item.tanggal_denda}</td>
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-[#f4ede0]">{person?.nama || item.nim}</p>
                            <p className="text-xs font-mono text-[#c2dec7]/65">{item.nim}</p>
                          </td>
                          <td className="px-6 py-3.5">
                            <p className="font-medium text-[#f5b324] text-xs">{item.jenis_denda}</p>
                            <p className="text-xs text-[#c2dec7]">{item.alasan_denda}</p>
                          </td>
                          <td className="px-6 py-3.5 font-bold whitespace-nowrap">{formatRp(Number(item.jumlah_denda))}</td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                item.status_pembayaran === 'Lunas'
                                  ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-red-900/50 text-red-300 border border-red-500/40'
                              }`}
                            >
                              {item.status_pembayaran}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <button
                              onClick={() => handleToggleStatus(item)}
                              className="px-3 py-1 rounded-lg border border-white/20 hover:border-[#d49b28] text-xs text-[#f4ede0] cursor-pointer"
                            >
                              {item.status_pembayaran === 'Lunas' ? 'Set Belum Lunas' : 'Tandai Lunas'}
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
      )}

      {/* MODAL INPUT DENDA */}
      {dendaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#071a10]/95 backdrop-blur-md border border-[#fde047]/60 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#f5b324]">Input Denda Panitia (PJ)</h3>
              <button onClick={() => setDendaModalOpen(false)} className="text-[#c2dec7] hover:text-white cursor-pointer">
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmitDenda} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Panitia</label>
                <select
                  value={dendaNim}
                  onChange={(e) => setDendaNim(e.target.value)}
                  required
                  className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                >
                  <option value="">-- Pilih Panitia --</option>
                  {(selectedDivisi ? activePanitia : panitia).map((p) => (
                    <option key={p.id} value={p.nim}>
                      {p.nama} ({p.nim}) — {p.divisi}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Jenis Denda</label>
                  <select
                    value={dendaJenis}
                    onChange={(e) => setDendaJenis(e.target.value)}
                    className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                  >
                    {JENIS_PRESETS.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={dendaJumlah}
                    onChange={(e) => setDendaJumlah(e.target.value)}
                    placeholder="10000"
                    required
                    className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Alasan / Keterangan</label>
                <input
                  type="text"
                  value={dendaAlasan}
                  onChange={(e) => setDendaAlasan(e.target.value)}
                  placeholder="mis: Terlambat rapat pleno 20 menit"
                  required
                  className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={dendaTanggal}
                    onChange={(e) => setDendaTanggal(e.target.value)}
                    required
                    className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1">Status</label>
                  <select
                    value={dendaStatus}
                    onChange={(e) => setDendaStatus(e.target.value as 'Belum Lunas' | 'Lunas')}
                    className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-[#f4ede0]"
                  >
                    <option value="Belum Lunas">Belum Lunas</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDendaModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/20 text-sm text-[#c2dec7] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingDenda}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  {submittingDenda ? 'Menyimpan...' : 'Simpan Denda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
