'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';

interface OprecApplicant {
  id: string;
  created_at: string;
  email_student: string;
  nama_lengkap: string;
  nim: string;
  program_studi: string;
  angkatan: number;
  line_id: string;
  username_instagram: string;
  divisi_1: string;
  alasan_divisi_1: string;
  pengetahuan_divisi_1: string;
  portofolio_1: string | null;
  divisi_2: string;
  alasan_divisi_2: string;
  pengetahuan_divisi_2: string;
  portofolio_2: string | null;
  kelebihan: string;
  kekurangan: string;
  pengalaman_organisasi: string;
  tahu_isfest: string;
  alasan_masuk_isfest: string;
}

interface Division {
  name: string;
  fungsi: string;
}

interface ExistingPanitia {
  nim: string;
  divisi: string;
  jabatan: string;
}

const JABATAN_LIST = ['Anggota', 'Koordinator', 'Bendahara', 'Sekretaris', 'Wakil', 'Ketua', 'Supervisi'];

export default function AdminOprecClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [applicants, setApplicants] = useState<OprecApplicant[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [existingPanitia, setExistingPanitia] = useState<ExistingPanitia[]>([]);

  const [search, setSearch] = useState('');
  const [filterDivisi, setFilterDivisi] = useState('ALL');
  const [selected, setSelected] = useState<OprecApplicant | null>(null);

  // Accept modal
  const [acceptDivisi, setAcceptDivisi] = useState('');
  const [acceptJabatan, setAcceptJabatan] = useState('Anggota');
  const [accepting, setAccepting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch('/api/bph/oprec');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data oprec');
        return;
      }
      setApplicants(data.applicants || []);
      setDivisions(data.divisions || []);
      setExistingPanitia(data.existingPanitia || []);
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const panitiaMap = new Map(existingPanitia.map((p) => [p.nim, p]));

  const filtered = applicants.filter((a) => {
    const q = search.toLowerCase().trim();
    const matchSearch =
      !q ||
      a.nama_lengkap.toLowerCase().includes(q) ||
      a.nim.includes(q) ||
      a.email_student.toLowerCase().includes(q);
    const matchDiv =
      filterDivisi === 'ALL' || a.divisi_1 === filterDivisi || a.divisi_2 === filterDivisi;
    return matchSearch && matchDiv;
  });

  function openDetail(a: OprecApplicant) {
    setSelected(a);
    setAcceptDivisi(a.divisi_1);
    setAcceptJabatan('Anggota');
  }

  async function handleAccept(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setAccepting(true);
    try {
      const res = await fetch('/api/bph/oprec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nim: selected.nim,
          nama: selected.nama_lengkap,
          divisi: acceptDivisi,
          jabatan: acceptJabatan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menerima panitia');
        return;
      }
      showToast(`${selected.nama_lengkap} diterima ke ${acceptDivisi} & otomatis masuk daftar Kas BPH`);
      await loadData();
    } finally {
      setAccepting(false);
    }
  }

  async function handleDeleteApplicant(a: OprecApplicant) {
    if (!confirm(`Hapus data pendaftar ${a.nama_lengkap} (${a.nim})?`)) return;
    const res = await fetch(`/api/bph/oprec?id=${encodeURIComponent(a.id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || 'Gagal menghapus data pendaftar');
      return;
    }
    setSelected(null);
    showToast(`Data pendaftar ${a.nama_lengkap} dihapus`);
    await loadData();
  }

  function exportCsv() {
    const headers = [
      'Waktu Daftar',
      'Nama Lengkap',
      'NIM',
      'Email Student',
      'Program Studi',
      'Angkatan',
      'ID LINE',
      'Instagram',
      'Divisi 1',
      'Alasan Divisi 1',
      'Pengetahuan Divisi 1',
      'Portofolio 1',
      'Divisi 2',
      'Alasan Divisi 2',
      'Pengetahuan Divisi 2',
      'Portofolio 2',
      'Kelebihan',
      'Kekurangan',
      'Pengalaman Organisasi',
      'Tahu ISFEST',
      'Alasan Masuk ISFEST',
      'Status Panitia',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((a) => {
      const acc = panitiaMap.get(a.nim);
      return [
        new Date(a.created_at).toLocaleString('id-ID'),
        a.nama_lengkap,
        a.nim,
        a.email_student,
        a.program_studi,
        a.angkatan,
        a.line_id,
        a.username_instagram,
        a.divisi_1,
        a.alasan_divisi_1,
        a.pengetahuan_divisi_1,
        a.portofolio_1 || '',
        a.divisi_2,
        a.alasan_divisi_2,
        a.pengetahuan_divisi_2,
        a.portofolio_2 || '',
        a.kelebihan,
        a.kekurangan,
        a.pengalaman_organisasi,
        a.tahu_isfest,
        a.alasan_masuk_isfest,
        acc ? `Diterima (${acc.divisi} - ${acc.jabatan})` : 'Menunggu',
      ]
        .map(esc)
        .join(',');
    });
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oprec-panitia-isfest2027-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <div className="py-16 text-center text-[#a0b8a0] animate-pulse">Memuat data pendaftar oprec...</div>;
  }

  if (error) {
    return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#164e2d] border border-[#f5b324] text-[#f4ede0] text-sm font-semibold shadow-2xl">
          ✅ {toast}
        </div>
      )}

      {/* Summary & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Total Pendaftar Oprec</p>
          <p className="text-2xl font-black text-[#f5b324] mt-1">{applicants.length}</p>
        </div>
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Sudah Masuk Panitia</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">
            {applicants.filter((a) => panitiaMap.has(a.nim)).length}
          </p>
        </div>
        <div className="bg-[#0a2317]/80 border border-[#2a6e3f] rounded-2xl p-5">
          <p className="text-xs text-[#a0b8a0] uppercase">Belum Diproses</p>
          <p className="text-2xl font-black text-[#f4ede0] mt-1">
            {applicants.filter((a) => !panitiaMap.has(a.nim)).length}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, NIM, atau email..."
          className="flex-1 min-w-[220px] bg-[#0a2317] border border-[#2a6e3f] rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] placeholder-[#4a7a5a] focus:outline-none focus:border-[#d49b28]"
        />
        <select
          value={filterDivisi}
          onChange={(e) => setFilterDivisi(e.target.value)}
          className="bg-[#0a2317] border border-[#2a6e3f] rounded-xl px-4 py-2.5 text-sm text-[#f4ede0]"
        >
          <option value="ALL">Semua Divisi</option>
          {divisions.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name} ({d.fungsi})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="px-4 py-2.5 rounded-xl bg-[#164e2d] hover:bg-[#1e683d] border border-[#d49b28]/45 text-xs font-bold text-[#fde047] cursor-pointer disabled:opacity-40"
        >
          ⬇ Export CSV ({filtered.length})
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#0a2317]/70 border border-[#2a6e3f] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4a7a5a]">Belum ada data pendaftar oprec yang sesuai.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#081c12]/80 text-xs uppercase text-[#d49b28]">
                <tr>
                  <th className="px-6 py-3">Nama &amp; NIM</th>
                  <th className="px-6 py-3">Prodi / Angkatan</th>
                  <th className="px-6 py-3">Pilihan 1</th>
                  <th className="px-6 py-3">Pilihan 2</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a6e3f]/30">
                {filtered.map((a) => {
                  const accepted = panitiaMap.get(a.nim);
                  return (
                    <tr key={a.id} className="hover:bg-[#164e2d]/20">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#f4ede0]">{a.nama_lengkap}</p>
                        <p className="text-xs font-mono text-[#a0b8a0]">{a.nim}</p>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-[#a0b8a0]">
                        {a.program_studi} ({a.angkatan})
                      </td>
                      <td className="px-6 py-3.5 text-xs font-semibold text-[#f5b324]">{a.divisi_1}</td>
                      <td className="px-6 py-3.5 text-xs text-[#a0b8a0]">{a.divisi_2}</td>
                      <td className="px-6 py-3.5">
                        {accepted ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-900/50 text-emerald-300 border border-emerald-500/40">
                            Diterima: {accepted.divisi}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#164e2d]/60 text-[#a0b8a0]">
                            Menunggu
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          onClick={() => openDetail(a)}
                          className="px-3 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] text-[#fde047] text-xs font-bold cursor-pointer"
                        >
                          Detail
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

      {/* Modal Detail & Terima Panitia */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0a2317] border border-[#d49b28]/60 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#2a6e3f]/50 pb-4">
              <div>
                <h3 className="text-xl font-black text-[#f5b324]">{selected.nama_lengkap}</h3>
                <p className="text-xs text-[#a0b8a0]">
                  {selected.nim} · {selected.program_studi} ({selected.angkatan}) · {selected.email_student}
                </p>
                <p className="text-xs text-[#d49b28] mt-1">
                  LINE: {selected.line_id} · IG: @{selected.username_instagram} · Daftar:{' '}
                  {new Date(selected.created_at).toLocaleString('id-ID')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteApplicant(selected)}
                  className="px-2.5 py-1 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-950/50 text-xs cursor-pointer"
                >
                  Hapus
                </button>
                <button onClick={() => setSelected(null)} className="text-[#a0b8a0] hover:text-white cursor-pointer">
                  ✕
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#081c12] p-4 rounded-xl border border-[#2a6e3f]/50 space-y-1.5">
                <p className="font-bold text-[#f5b324]">Pilihan 1: {selected.divisi_1}</p>
                <p className="text-[#a0b8a0]"><strong className="text-[#f4ede0]">Alasan:</strong> {selected.alasan_divisi_1}</p>
                <p className="text-[#a0b8a0]"><strong className="text-[#f4ede0]">Pengetahuan:</strong> {selected.pengetahuan_divisi_1}</p>
                {selected.portofolio_1 && (
                  <a href={selected.portofolio_1} target="_blank" rel="noreferrer" className="text-[#d49b28] underline block">
                    Lihat Portofolio 1
                  </a>
                )}
              </div>
              <div className="bg-[#081c12] p-4 rounded-xl border border-[#2a6e3f]/50 space-y-1.5">
                <p className="font-bold text-[#f5b324]">Pilihan 2: {selected.divisi_2}</p>
                <p className="text-[#a0b8a0]"><strong className="text-[#f4ede0]">Alasan:</strong> {selected.alasan_divisi_2}</p>
                <p className="text-[#a0b8a0]"><strong className="text-[#f4ede0]">Pengetahuan:</strong> {selected.pengetahuan_divisi_2}</p>
                {selected.portofolio_2 && (
                  <a href={selected.portofolio_2} target="_blank" rel="noreferrer" className="text-[#d49b28] underline block">
                    Lihat Portofolio 2
                  </a>
                )}
              </div>
            </div>

            <div className="bg-[#081c12] p-4 rounded-xl border border-[#2a6e3f]/50 space-y-2 text-xs text-[#a0b8a0]">
              <p><strong className="text-[#f4ede0]">Kelebihan:</strong> {selected.kelebihan}</p>
              <p><strong className="text-[#f4ede0]">Kekurangan:</strong> {selected.kekurangan}</p>
              <p><strong className="text-[#f4ede0]">Pengalaman Organisasi:</strong> {selected.pengalaman_organisasi}</p>
              <p><strong className="text-[#f4ede0]">Tahu ISFEST dari:</strong> {selected.tahu_isfest}</p>
              <p><strong className="text-[#f4ede0]">Alasan Masuk ISFEST:</strong> {selected.alasan_masuk_isfest}</p>
            </div>

            {panitiaMap.has(selected.nim) ? (
              <div className="p-3 rounded-xl bg-emerald-900/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold text-center">
                ✅ Sudah terdaftar sebagai panitia di divisi {panitiaMap.get(selected.nim)?.divisi} ({panitiaMap.get(selected.nim)?.jabatan})
              </div>
            ) : (
              <form onSubmit={handleAccept} className="bg-[#0e3320]/60 border border-[#d49b28]/40 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold text-[#f5b324] uppercase">Terima sebagai Panitia Aktif</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] text-[#a0b8a0] mb-1">Divisi</label>
                    <select
                      value={acceptDivisi}
                      onChange={(e) => setAcceptDivisi(e.target.value)}
                      className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-lg px-3 py-2 text-xs text-[#f4ede0]"
                    >
                      {divisions.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name} ({d.fungsi})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#a0b8a0] mb-1">Jabatan</label>
                    <select
                      value={acceptJabatan}
                      onChange={(e) => setAcceptJabatan(e.target.value)}
                      className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-lg px-3 py-2 text-xs text-[#f4ede0]"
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
                    disabled={accepting}
                    className="py-2 px-4 rounded-lg bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {accepting ? 'Menyimpan...' : '✓ Terima ke Panitia'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
