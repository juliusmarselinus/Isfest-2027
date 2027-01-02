'use client';

import { useState, useEffect, useCallback } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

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

export default function AdminOprecClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applicants, setApplicants] = useState<OprecApplicant[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);

  const [search, setSearch] = useState('');
  const [filterDivisi, setFilterDivisi] = useState('ALL');
  const [selected, setSelected] = useState<OprecApplicant | null>(null);

  const loadData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await fetch('/api/admin/bph/oprecpanitia', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat data oprec');
        return;
      }
      setApplicants(data.applicants || []);
      setDivisions(data.divisions || []);
    } catch {
      if (!silent) setError('Gagal menghubungi server');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(() => loadData(true), {
    topic: 'oprec',
    intervalMs: 5000,
  });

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
  }

  function formatExportTimestamp(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const wib = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
    const pad2 = (n: number) => String(n).padStart(2, '0');
    return `${wib.getMonth() + 1}/${wib.getDate()}/${wib.getFullYear()} ${wib.getHours()}:${pad2(wib.getMinutes())}:${pad2(wib.getSeconds())}`;
  }

  function exportCsv() {
    const divFungsiMap = new Map(divisions.map((d) => [d.name, d.fungsi]));
    const formatDivisi = (name: string) => {
      const fungsi = divFungsiMap.get(name);
      return fungsi ? `${name} (${fungsi})` : name;
    };

    const headers = [
      'Timestamp',
      'Email Student',
      'Nama Lengkap',
      'NIM (00000111233)',
      'Program Studi',
      'Angkatan',
      'Line ID',
      'Username Instagram',
      'Pilihan Divisi 1',
      'Mengapa memilih Divisi tersebut',
      'apa yang kamu ketahui terkait divisi yang kamu pilih, jelaskan!',
      'Link Portofolio (khusus Dokumentasi & Visual)',
      'Pilihan divisi 2',
      'Mengapa memilih Divisi tersebut 2',
      'apa yang kamu ketahui terkait divisi yang kamu pilih, jelaskan! 2',
      'Link Portofolio (khusus Dokumentasi & Visual) 2',
      'Sebut dan Jelaskan 3 Kelebihan kamu!',
      'Sebut dan Jelaskan 3 Kekurangan kamu!',
      'Sebutkan Pengalaman organisasi',
      'Jelaskan apa yang anda ketahui tentang ISFEST?',
      'Mengapa anda ingin masuk isfest',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((a) =>
      [
        formatExportTimestamp(a.created_at),
        a.email_student,
        a.nama_lengkap,
        a.nim,
        a.program_studi,
        a.angkatan,
        a.line_id,
        a.username_instagram,
        formatDivisi(a.divisi_1),
        a.alasan_divisi_1,
        a.pengetahuan_divisi_1,
        a.portofolio_1 || '',
        formatDivisi(a.divisi_2),
        a.alasan_divisi_2,
        a.pengetahuan_divisi_2,
        a.portofolio_2 || '',
        a.kelebihan,
        a.kekurangan,
        a.pengalaman_organisasi,
        a.tahu_isfest,
        a.alasan_masuk_isfest,
      ]
        .map(esc)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oprec-panitia-isfest2027-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const oprecDivisions = divisions.filter((d) => d.name !== 'Guiders');

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">⚠️ {error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary (Mobile: single total card, Desktop: Total + Division filter cards) */}
      <div className="md:hidden rounded-2xl border border-white/20 ring-1 ring-inset ring-white/10 bg-[#04120a]/45 backdrop-blur-md p-4 shadow-lg flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#c2dec7]">
            Total Pendaftar Oprec
          </p>
          <p className="text-3xl font-black text-[#fde047] mt-1">{applicants.length}</p>
        </div>
        {filterDivisi !== 'ALL' && (
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-white/60">{filterDivisi}</p>
            <p className="text-lg font-bold text-[#fff8ea]">{filtered.length}</p>
          </div>
        )}
      </div>

      <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => setFilterDivisi('ALL')}
          className={`col-span-2 group text-left rounded-2xl p-4 flex flex-col justify-between transition-all cursor-pointer backdrop-blur-md border ring-1 ring-inset shadow-lg hover:-translate-y-0.5 ${
            filterDivisi === 'ALL'
              ? 'bg-[#164e2d]/65 border-[#fde047] ring-[#fde047]/40'
              : 'bg-[#04120a]/35 border-white/25 ring-white/10 hover:bg-[#05140c]/50 hover:border-[#fde047]/55'
          }`}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#fde047] truncate">
              Semua Divisi
            </p>
            <p className="text-[10px] text-[#c2dec7]/80 truncate">Total Pendaftar Oprec</p>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-[#fff8ea]">{applicants.length}</span>
            <span className="text-[10px] text-[#c2dec7]/70">orang</span>
          </div>
        </button>

        {oprecDivisions.map((d) => {
          const count = applicants.filter((a) => a.divisi_1 === d.name || a.divisi_2 === d.name).length;
          const isSelected = filterDivisi === d.name;
          return (
            <button
              key={d.name}
              type="button"
              onClick={() => setFilterDivisi(isSelected ? 'ALL' : d.name)}
              className={`group text-left rounded-2xl p-4 flex flex-col justify-between transition-all cursor-pointer backdrop-blur-md border ring-1 ring-inset shadow-lg hover:-translate-y-0.5 ${
                isSelected
                  ? 'bg-[#164e2d]/65 border-[#fde047] ring-[#fde047]/40'
                  : 'bg-[#04120a]/35 border-white/20 ring-white/10 hover:bg-[#05140c]/50 hover:border-[#fde047]/50'
              }`}
            >
              <div>
                <p className="text-xs font-bold text-[#fff8ea] group-hover:text-[#fde047] transition-colors truncate">
                  {d.name}
                </p>
                <p className="text-[10px] text-[#c2dec7]/75 truncate">{d.fungsi}</p>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-[#fde047]">{count}</span>
                <span className="text-[10px] text-[#c2dec7]/70">daftar</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, NIM, atau email..."
          className="w-full sm:flex-1 bg-[#05140c]/65 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] placeholder-[#c2dec7]/50 focus:outline-none focus:border-[#fde047]"
        />
        <div className="flex gap-2.5 sm:gap-3">
          <select
            value={filterDivisi}
            onChange={(e) => setFilterDivisi(e.target.value)}
            className="flex-1 sm:flex-none bg-[#05140c]/65 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#f4ede0]"
          >
            <option value="ALL">Semua Divisi</option>
            {oprecDivisions.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name} ({d.fungsi})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="px-4 py-2.5 rounded-xl bg-[#164e2d] hover:bg-[#1e683d] border border-[#d49b28]/45 text-xs font-bold text-[#fde047] cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            ⬇ Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {/* Unified List (Mobile) & Table (Desktop) */}
      <div className="rounded-2xl border border-white/20 bg-[#0b120e]/80 backdrop-blur-md shadow-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 sm:p-12 text-center text-sm text-white/55">
            Belum ada data pendaftar oprec yang sesuai.
          </div>
        ) : (
          <>
            {/* Mobile Unified Rows with Zebra Shading & Clear Dividers */}
            <div className="md:hidden divide-y divide-white/20">
              {filtered.map((a, idx) => (
                <div
                  key={a.id}
                  className={`px-4 py-3.5 space-y-2.5 ${
                    idx % 2 === 1 ? 'bg-white/[0.045]' : 'bg-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#fde047]/15 border border-[#fde047]/35 text-[11px] font-mono font-bold text-[#fde047] shrink-0">
                          #{idx + 1}
                        </span>
                        <p className="font-semibold text-sm text-[#fff8ea] leading-snug truncate">
                          {a.nama_lengkap}
                        </p>
                      </div>
                      <p className="text-[11px] text-white/60 mt-1 leading-snug">
                        <span className="font-mono text-white/55">{a.nim}</span> · {a.program_studi} ·{' '}
                        <span className="font-mono text-white/75">{a.angkatan}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => openDetail(a)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#fde047] text-[#fde047] hover:text-[#081c12] text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      Detail
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1.5 border-t border-white/10">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-white/45 block">Pilihan 1</span>
                      <span className="text-[#fde047] font-semibold truncate block">{a.divisi_1}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-white/45 block">Pilihan 2</span>
                      <span className="text-white/85 font-medium truncate block">{a.divisi_2}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.04] border-b border-white/10 text-[11px] font-bold uppercase tracking-[0.12em] text-[#fde047]/85">
                    <th className="px-4 py-3.5 w-12 text-center">No</th>
                    <th className="px-5 py-3.5">Nama &amp; NIM</th>
                    <th className="px-5 py-3.5">Prodi / Angkatan</th>
                    <th className="px-5 py-3.5">Pilihan 1</th>
                    <th className="px-5 py-3.5">Pilihan 2</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {filtered.map((a, idx) => (
                    <tr key={a.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="px-4 py-3.5 text-center text-xs font-mono text-white/50">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#fff8ea]">{a.nama_lengkap}</p>
                        <p className="text-xs font-mono text-white/55">{a.nim}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-white/80">
                        {a.program_studi} <span className="text-white/45">· {a.angkatan}</span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#fde047] whitespace-nowrap">
                        {a.divisi_1}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-white/75 whitespace-nowrap">
                        {a.divisi_2}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => openDetail(a)}
                          className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#fde047] text-[#fde047] hover:text-[#081c12] text-xs font-bold transition-colors cursor-pointer"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal Detail Pendaftar */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121614]/95 border border-white/15 rounded-3xl w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Sticky Header */}
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10 bg-white/[0.02]">
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-black text-white tracking-wide truncate">
                  {selected.nama_lengkap}
                </h3>
                <p className="text-xs text-white/65 mt-0.5">
                  <span className="font-mono text-[#fde047]">{selected.nim}</span> · {selected.program_studi} ({selected.angkatan})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white flex items-center justify-center text-sm transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body (Stacked vertically for easy reading) */}
            <div className="overflow-y-auto p-6 space-y-4">
              {/* Kontak & Waktu Daftar */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/45 block">Email Student</span>
                  <span className="text-white/90 font-medium break-all">{selected.email_student}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/45 block">Waktu Daftar</span>
                  <span className="text-white/90 font-medium">
                    {new Date(selected.created_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/45 block">ID LINE</span>
                  <span className="text-white/90 font-medium">{selected.line_id}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/45 block">Instagram</span>
                  <span className="text-white/90 font-medium">@{selected.username_instagram}</span>
                </div>
              </div>

              {/* Pilihan Divisi 1 */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Pilihan Divisi 1</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#fde047]/15 border border-[#fde047]/35 text-[#fde047] font-bold">
                    {selected.divisi_1}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Alasan Memilih Divisi</p>
                  <p className="text-white/90 leading-relaxed">{selected.alasan_divisi_1}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Pengetahuan tentang Divisi</p>
                  <p className="text-white/90 leading-relaxed">{selected.pengetahuan_divisi_1}</p>
                </div>
                {selected.portofolio_1 && (
                  <a
                    href={selected.portofolio_1}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#fde047] hover:underline font-semibold pt-1"
                  >
                    Lihat Portofolio Divisi 1 ↗
                  </a>
                )}
              </div>

              {/* Pilihan Divisi 2 */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Pilihan Divisi 2</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-white font-bold">
                    {selected.divisi_2}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Alasan Memilih Divisi</p>
                  <p className="text-white/90 leading-relaxed">{selected.alasan_divisi_2}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Pengetahuan tentang Divisi</p>
                  <p className="text-white/90 leading-relaxed">{selected.pengetahuan_divisi_2}</p>
                </div>
                {selected.portofolio_2 && (
                  <a
                    href={selected.portofolio_2}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#fde047] hover:underline font-semibold pt-1"
                  >
                    Lihat Portofolio Divisi 2 ↗
                  </a>
                )}
              </div>

              {/* Profil & Motivasi */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 border-b border-white/10 pb-2">
                  Profil &amp; Motivasi
                </p>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Kelebihan</p>
                  <p className="text-white/90 leading-relaxed">{selected.kelebihan}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Kekurangan</p>
                  <p className="text-white/90 leading-relaxed">{selected.kekurangan}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Pengalaman Organisasi</p>
                  <p className="text-white/90 leading-relaxed">{selected.pengalaman_organisasi}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Tahu ISFEST Dari</p>
                  <p className="text-white/90 leading-relaxed">{selected.tahu_isfest}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-white/60">Alasan Masuk ISFEST</p>
                  <p className="text-white/90 leading-relaxed">{selected.alasan_masuk_isfest}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
