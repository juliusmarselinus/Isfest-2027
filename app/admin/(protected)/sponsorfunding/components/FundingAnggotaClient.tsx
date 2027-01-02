'use client';

import { useState, useEffect, useCallback, FormEvent, useRef } from 'react';
import { ChevronRight, ChevronDown, Plus, X, Check, ArrowLeft, Pencil, Calendar, AlertCircle } from 'lucide-react';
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

const DEFAULT_JENIS_DENDA = ['Terlambat Rapat', 'Tidak Hadir Rapat', 'Telat Deadline', 'Atribut / Dresscode', 'Lainnya'];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

function isKoorJabatan(jabatan: string): boolean {
  const j = jabatan.toLowerCase();
  return j.includes('koor') || j.includes('ketua') || j.includes('wakil') || j.includes('bph');
}

function AvatarCircle({ name, jabatan, size = 'md' }: { name: string; jabatan: string; size?: 'sm' | 'md' | 'lg' }) {
  const isKoor = isKoorJabatan(jabatan);
  const sizeCls =
    size === 'sm' ? 'w-8 h-8 text-[11px]' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-xs';
  const colorCls = isKoor
    ? 'bg-[#3b61d1] text-white'
    : 'bg-[#7b93c9] text-[#0f172a]';

  return (
    <div className={`${sizeCls} ${colorCls} rounded-full flex items-center justify-center font-bold tracking-wide shrink-0 shadow-sm`}>
      {getInitials(name)}
    </div>
  );
}

function RoleBadge({ jabatan }: { jabatan: string }) {
  const isKoor = isKoorJabatan(jabatan);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
        isKoor
          ? 'bg-amber-500/10 border-amber-400/35 text-amber-300'
          : 'bg-slate-400/10 border-slate-400/25 text-slate-300'
      }`}
    >
      {jabatan}
    </span>
  );
}

export default function FundingAnggotaClient({ username }: { username: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [formError, setFormError] = useState('');

  const [isPlotted, setIsPlotted] = useState(false);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [denda, setDenda] = useState<Denda[]>([]);
  const [jenisOptions, setJenisOptions] = useState<string[]>(DEFAULT_JENIS_DENDA);
  const [selectedDivisi, setSelectedDivisi] = useState<string | null>(null);
  const [selectedMemberNim, setSelectedMemberNim] = useState<string | null>(null);

  // Modal input / edit denda
  const [dendaModalOpen, setDendaModalOpen] = useState(false);
  const [editingDenda, setEditingDenda] = useState<Denda | null>(null);
  const [lockedNim, setLockedNim] = useState<string | null>(null);
  const [dendaNim, setDendaNim] = useState('');
  const [dendaJenis, setDendaJenis] = useState(DEFAULT_JENIS_DENDA[0]);
  const [dendaAlasan, setDendaAlasan] = useState('');
  const [dendaJumlah, setDendaJumlah] = useState('');
  const [dendaTanggal, setDendaTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [submittingDenda, setSubmittingDenda] = useState(false);

  // Custom dropdown state inside modal
  const [panitiaDropdownOpen, setPanitiaDropdownOpen] = useState(false);
  const [jenisDropdownOpen, setJenisDropdownOpen] = useState(false);
  const panitiaDdRef = useRef<HTMLDivElement>(null);
  const jenisDdRef = useRef<HTMLDivElement>(null);

  // Modal konfirmasi lunas
  const [confirmLunasItem, setConfirmLunasItem] = useState<Denda | null>(null);
  const [processingConfirm, setProcessingConfirm] = useState(false);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const closeDendaModal = useCallback(() => {
    if (submittingDenda) return;
    setDendaModalOpen(false);
    setEditingDenda(null);
    setLockedNim(null);
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
  }, [submittingDenda]);

  const closeConfirmModal = useCallback(() => {
    if (processingConfirm) return;
    setConfirmLunasItem(null);
  }, [processingConfirm]);

  // Close modals on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (panitiaDropdownOpen || jenisDropdownOpen) {
        setPanitiaDropdownOpen(false);
        setJenisDropdownOpen(false);
        return;
      }
      if (confirmLunasItem) closeConfirmModal();
      else if (dendaModalOpen) closeDendaModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dendaModalOpen, confirmLunasItem, panitiaDropdownOpen, jenisDropdownOpen, closeDendaModal, closeConfirmModal]);

  // Close custom dropdowns when clicking outside them
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (panitiaDdRef.current && !panitiaDdRef.current.contains(e.target as Node)) {
        setPanitiaDropdownOpen(false);
      }
      if (jenisDdRef.current && !jenisDdRef.current.contains(e.target as Node)) {
        setJenisDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const loadData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await fetch('/api/admin/sponsorfunding/overview', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat data');
        return;
      }
      const divs: Division[] = data.divisions || [];
      setIsPlotted(Boolean(data.isPlotted));
      setDivisions(divs);
      setPanitia(data.panitia || []);
      setDenda(data.denda || []);
      if (Array.isArray(data.jenisDenda)) {
        setJenisOptions(data.jenisDenda);
      }
      setSelectedDivisi((prev) => {
        if (divs.length === 1) return divs[0].name;
        if (prev && !divs.some((d) => d.name === prev)) return null;
        return prev;
      });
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
    topic: 'funding',
    intervalMs: 4000,
    tables: ['denda', 'funding_assignments', 'site_settings', 'panitia'],
  });

  // Open modal for creating a new fine (always starts as 'Belum Lunas')
  const openDendaModal = (presetNim?: string) => {
    setEditingDenda(null);
    setLockedNim(presetNim || null);
    setDendaNim(presetNim || '');
    setDendaJenis(jenisOptions[0] || '');
    setDendaAlasan('');
    setDendaJumlah('');
    setDendaTanggal(new Date().toISOString().slice(0, 10));
    setFormError('');
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
    setDendaModalOpen(true);
  };

  // Open modal for editing an existing fine (person is locked)
  const openEditDendaModal = (item: Denda) => {
    setEditingDenda(item);
    setLockedNim(item.nim);
    setDendaNim(item.nim);
    setDendaJenis(item.jenis_denda);
    setDendaAlasan(item.alasan_denda);
    setDendaJumlah(String(item.jumlah_denda));
    setDendaTanggal(item.tanggal_denda);
    setFormError('');
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
    setDendaModalOpen(true);
  };

  async function handleSubmitDenda(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!dendaNim) {
      setFormError('Pilih panitia terlebih dahulu');
      return;
    }
    if (!dendaJenis) {
      setFormError('Jenis denda belum tersedia. Hubungi Koordinator untuk menambahkan jenis denda terlebih dahulu.');
      return;
    }
    setSubmittingDenda(true);
    try {
      const isEdit = Boolean(editingDenda);
      const res = await fetch('/api/admin/sponsorfunding/denda', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: editingDenda!.id } : {}),
          nim: dendaNim,
          jenis_denda: dendaJenis,
          alasan_denda: dendaAlasan,
          jumlah_denda: Number(dendaJumlah),
          tanggal_denda: dendaTanggal,
          // New fines are always 'Belum Lunas'
          ...(isEdit ? {} : { status_pembayaran: 'Belum Lunas' }),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Gagal menyimpan denda');
        return;
      }
      if (data.denda) {
        setDenda((prev) =>
          isEdit
            ? prev.map((d) => (d.id === data.denda.id ? data.denda : d))
            : [data.denda, ...prev]
        );
      }
      setDendaModalOpen(false);
      setEditingDenda(null);
      setLockedNim(null);
      broadcastRealtimeUpdate('funding');
      showToast(isEdit ? 'Catatan denda diperbarui' : 'Denda berhasil ditambahkan');
    } finally {
      setSubmittingDenda(false);
    }
  }

  async function handleConfirmLunas() {
    if (!confirmLunasItem) return;
    setProcessingConfirm(true);
    try {
      const res = await fetch('/api/admin/sponsorfunding/denda', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: confirmLunasItem.id, status_pembayaran: 'Lunas' }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Gagal mengubah status', 'error');
        setConfirmLunasItem(null);
        return;
      }
      // Update state immediately — since PJ view only displays 'Belum Lunas', it disappears cleanly
      if (data.denda) {
        setDenda((prev) => prev.map((d) => (d.id === data.denda.id ? data.denda : d)));
      }
      setConfirmLunasItem(null);
      broadcastRealtimeUpdate('funding');
      showToast('Denda berhasil dilunasi');
    } finally {
      setProcessingConfirm(false);
    }
  }

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-950/60 border border-rose-500/30 text-rose-200 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  // STATE 1: BELUM DI-PLOT
  if (!isPlotted || divisions.length === 0) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-[#0d1117]/88 backdrop-blur-md border border-white/12 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-center justify-center text-2xl">
          ⏳
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-100">Belum Ada Divisi yang Di-plot</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Akun <span className="font-mono text-amber-300">@{username}</span> belum mendapatkan pembagian divisi PJ dari{' '}
            <strong className="text-white">Koordinator Sponsor &amp; Funding</strong>.
          </p>
          <p className="text-xs text-slate-400">
            Hubungi koordinator untuk plotting divisi, lalu tekan tombol refresh di bawah.
          </p>
        </div>
        <button
          onClick={() => loadData(false)}
          className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold cursor-pointer transition-colors"
        >
          Refresh Status Plotting
        </button>
      </div>
    );
  }

  // Only show 'Belum Lunas' fines for funding_anggota!
  const unpaidDenda = denda.filter((d) => d.status_pembayaran === 'Belum Lunas');
  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));

  const activeDivisiObj = selectedDivisi ? divisions.find((d) => d.name === selectedDivisi) : null;
  const activePanitia = selectedDivisi ? panitia.filter((p) => p.divisi === selectedDivisi) : [];
  const activePanitiaNims = new Set(activePanitia.map((p) => p.nim));
  const activeUnpaidDenda = selectedDivisi
    ? unpaidDenda.filter((d) => activePanitiaNims.has(d.nim))
    : [];

  const lockedMemberObj = lockedNim ? panitiaByNim.get(lockedNim) : null;
  const selectedDropdownMember = dendaNim ? panitiaByNim.get(dendaNim) : null;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0d1117]/95 border text-sm font-medium shadow-2xl ${
            toast.type === 'error'
              ? 'border-rose-500/40 text-rose-300'
              : 'border-emerald-400/40 text-emerald-300'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* PILIHAN DIVISI PJ (hanya jika di-plot >= 2 divisi dan belum memilih) */}
      {!selectedDivisi && divisions.length > 1 && (
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
            Pilih Divisi Tanggung Jawab ({divisions.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {divisions.map((div) => {
              const divPanitia = panitia.filter((p) => p.divisi === div.name);
              const divNims = new Set(divPanitia.map((p) => p.nim));
              const divUnpaid = unpaidDenda.filter((d) => divNims.has(d.nim));
              const divTotalUnpaid = divUnpaid.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

              return (
                <button
                  key={div.name}
                  onClick={() => {
                    setSelectedDivisi(div.name);
                    setSelectedMemberNim(null);
                  }}
                  className="text-left group bg-[#0d1117]/82 hover:bg-[#161b22]/92 backdrop-blur-md border border-white/10 hover:border-amber-400/50 rounded-2xl p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                        {div.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">{div.fungsi}</p>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/8 border border-white/10 text-slate-300 font-medium">
                      {divPanitia.length} orang
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/8 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-slate-400">Belum Lunas</p>
                      <p className={`text-base font-bold ${divTotalUnpaid > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {formatRp(divTotalUnpaid)}
                      </p>
                    </div>
                    <span className="text-xs text-slate-400 group-hover:text-amber-300 flex items-center gap-1 transition-colors">
                      {divUnpaid.length} denda
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LEVEL 2: DAFTAR ANGGOTA DIVISI (STYLE SESUAI REFERENSI) */}
      {selectedDivisi && activeDivisiObj && !selectedMemberNim && (() => {
        const divTotalUnpaid = activeUnpaidDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

        return (
          <div className="space-y-5">
            {/* Switcher jika di-plot >= 2 divisi */}
            {divisions.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedDivisi(null);
                    setSelectedMemberNim(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d1117]/80 border border-white/12 hover:border-white/25 text-xs font-medium text-slate-300 hover:text-white cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Semua Divisi
                </button>
                {divisions.map((div) => (
                  <button
                    key={div.name}
                    onClick={() => {
                      setSelectedDivisi(div.name);
                      setSelectedMemberNim(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      div.name === selectedDivisi
                        ? 'bg-amber-400 border-amber-300 text-slate-950'
                        : 'bg-[#0d1117]/75 border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {div.name}
                  </button>
                ))}
              </div>
            )}

            {/* Division Summary Header */}
            <div className="bg-[#0d1117]/82 backdrop-blur-md border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {activeDivisiObj.name}
                  </h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/8 border border-white/10 text-slate-300">
                    {activeDivisiObj.fungsi}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {activePanitia.length} anggota · {activeUnpaidDenda.length} denda belum lunas · PJ @{username}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Total Belum Lunas</p>
                  <p className={`text-xl font-bold leading-tight ${divTotalUnpaid > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {formatRp(divTotalUnpaid)}
                  </p>
                </div>
                {activePanitia.length > 0 && (
                  <button
                    onClick={() => openDendaModal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer shadow-lg transition-colors shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Input Denda
                  </button>
                )}
              </div>
            </div>

            {/* Clean Member List Container (matching user reference) */}
            <div className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              {activePanitia.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  Belum ada data panitia di divisi {activeDivisiObj.name}.
                </div>
              ) : (
                <div className="divide-y divide-white/8">
                  {activePanitia.map((p) => {
                    const pUnpaid = activeUnpaidDenda.filter((d) => d.nim === p.nim);
                    const pBelum = pUnpaid.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedMemberNim(p.nim)}
                        className="w-full text-left flex items-center justify-between gap-4 px-5 py-4 hover:bg-white/[0.04] transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <AvatarCircle name={p.nama} jabatan={p.jabatan} />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[15px] text-white group-hover:text-amber-300 transition-colors truncate">
                                {p.nama}
                              </span>
                              <RoleBadge jabatan={p.jabatan} />
                            </div>
                            <p className="font-mono text-xs text-slate-400 mt-0.5">{p.nim}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <p className="font-semibold text-sm text-white tabular-nums">
                              {formatRp(pBelum)}
                            </p>
                            <p className={`text-xs font-medium mt-0.5 ${pBelum > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {pBelum > 0 ? `${pUnpaid.length} belum lunas` : 'lunas'}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 transition-colors" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* LEVEL 3: DETAIL ANGGOTA (HANYA TAMPIL DENDA BELUM LUNAS) */}
      {selectedDivisi && activeDivisiObj && selectedMemberNim && (() => {
        const memberObj = activePanitia.find((p) => p.nim === selectedMemberNim) || panitiaByNim.get(selectedMemberNim);
        if (!memberObj) return null;

        const memberUnpaid = activeUnpaidDenda.filter((d) => d.nim === memberObj.nim);
        const totalUnpaid = memberUnpaid.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

        return (
          <div className="space-y-5">
            {/* Top Navigation */}
            <button
              onClick={() => setSelectedMemberNim(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0d1117]/82 border border-white/10 hover:border-white/25 text-xs font-medium text-slate-300 hover:text-white cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke {activeDivisiObj.name}
            </button>

            {/* Member Header Card */}
            <div className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <AvatarCircle name={memberObj.nama} jabatan={memberObj.jabatan} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-white">{memberObj.nama}</h2>
                    <RoleBadge jabatan={memberObj.jabatan} />
                  </div>
                  <p className="font-mono text-xs text-slate-400 mt-1">
                    {memberObj.nim} · {activeDivisiObj.name} ({activeDivisiObj.fungsi})
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/8">
                <div className="sm:text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Belum Lunas</p>
                  <p className={`text-xl font-bold leading-tight tabular-nums ${totalUnpaid > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {formatRp(totalUnpaid)}
                  </p>
                </div>
                <button
                  onClick={() => openDendaModal(memberObj.nim)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer shadow-lg transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Denda
                </button>
              </div>
            </div>

            {/* List Denda Belum Lunas */}
            <div className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-3.5 border-b border-white/8 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Daftar Denda Belum Lunas</h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/8 text-slate-300 font-medium">
                  {memberUnpaid.length} aktif
                </span>
              </div>

              {memberUnpaid.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <div className="w-11 h-11 mx-auto rounded-full bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center text-emerald-400">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-200">Semua denda sudah lunas</p>
                  <p className="text-xs text-slate-400">Tidak ada tanggungan denda aktif untuk {memberObj.nama}.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/8">
                  {memberUnpaid.map((item) => (
                    <div
                      key={item.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-amber-300">{item.jenis_denda}</span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Calendar className="w-3 h-3" />
                            {item.tanggal_denda}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300">{item.alasan_denda}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="text-base font-bold text-white tabular-nums mr-1">
                          {formatRp(Number(item.jumlah_denda))}
                        </span>
                        <button
                          onClick={() => openEditDendaModal(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-xs font-medium text-slate-200 cursor-pointer transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmLunasItem(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs font-semibold text-emerald-300 cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Tandai Lunas
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* MODAL INPUT / EDIT DENDA (Transparent Backdrop, Click-Outside to Close, Custom Dropdowns) */}
      {dendaModalOpen && (
        <div
          onClick={closeDendaModal}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-md shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-visible"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  {editingDenda ? 'Edit Catatan Denda' : 'Input Denda Baru'}
                </h3>
                {!editingDenda && (
                  <p className="text-[11px] text-slate-400 mt-0.5">Otomatis tercatat sebagai Belum Lunas</p>
                )}
              </div>
              <button
                type="button"
                onClick={closeDendaModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitDenda} className="p-6 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
              {/* Target Panitia: Read-only card if inside member page or editing; Custom dropdown otherwise */}
              {lockedNim && lockedMemberObj ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Anggota
                  </label>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <AvatarCircle name={lockedMemberObj.nama} jabatan={lockedMemberObj.jabatan} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{lockedMemberObj.nama}</p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {lockedMemberObj.nim} · {lockedMemberObj.divisi}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div ref={panitiaDdRef} className="relative">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Pilih Panitia
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPanitiaDropdownOpen((o) => !o);
                      setJenisDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 bg-[#1a212b] hover:bg-[#1f2733] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-left cursor-pointer transition-colors"
                  >
                    <span className={selectedDropdownMember ? 'text-white font-medium truncate' : 'text-slate-400'}>
                      {selectedDropdownMember
                        ? `${selectedDropdownMember.nama} (${selectedDropdownMember.nim})`
                        : 'Pilih nama panitia...'}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${panitiaDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {panitiaDropdownOpen && (
                    <div className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-[#1a212b] border border-white/15 shadow-2xl py-1.5">
                      {(selectedDivisi ? activePanitia : panitia).map((p) => {
                        const active = p.nim === dendaNim;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setDendaNim(p.nim);
                              setPanitiaDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 text-sm cursor-pointer transition-colors ${
                              active ? 'bg-amber-400/15 text-amber-300' : 'text-slate-200 hover:bg-white/[0.06]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="font-medium truncate">{p.nama}</p>
                              <p className="text-[11px] font-mono text-slate-400">{p.nim}</p>
                            </div>
                            {active && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Jenis Denda (Custom Dropdown) & Nominal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div ref={jenisDdRef} className="relative">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Jenis Denda
                  </label>
                  <button
                    type="button"
                    disabled={jenisOptions.length === 0}
                    onClick={() => {
                      setJenisDropdownOpen((o) => !o);
                      setPanitiaDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 bg-[#1a212b] hover:bg-[#1f2733] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white text-left cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    <span className={dendaJenis ? 'truncate' : 'truncate text-slate-400'}>
                      {dendaJenis || 'Jenis denda kosong'}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${jenisDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {jenisOptions.length === 0 && (
                    <p className="text-[11px] text-amber-300/90 mt-1.5 leading-snug">
                      Jenis denda belum diisi oleh Koordinator. Hubungi Koordinator untuk menambahkannya terlebih dahulu.
                    </p>
                  )}

                  {jenisDropdownOpen && (
                    <div className="absolute z-20 mt-1.5 w-full rounded-xl bg-[#1a212b] border border-white/15 shadow-2xl py-1.5">
                      {jenisOptions.map((j) => {
                        const active = j === dendaJenis;
                        return (
                          <button
                            key={j}
                            type="button"
                            onClick={() => {
                              setDendaJenis(j);
                              setJenisDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-sm cursor-pointer transition-colors ${
                              active ? 'bg-amber-400/15 text-amber-300 font-medium' : 'text-slate-200 hover:bg-white/[0.06]'
                            }`}
                          >
                            <span>{j}</span>
                            {active && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={dendaJumlah}
                    onChange={(e) => setDendaJumlah(e.target.value)}
                    placeholder="10000"
                    required
                    className="w-full bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Alasan */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Alasan / Keterangan
                </label>
                <input
                  type="text"
                  value={dendaAlasan}
                  onChange={(e) => setDendaAlasan(e.target.value)}
                  placeholder="mis: Terlambat rapat pleno 20 menit"
                  required
                  className="w-full bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Tanggal */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Tanggal Kejadian
                </label>
                <input
                  type="date"
                  value={dendaTanggal}
                  onChange={(e) => setDendaTanggal(e.target.value)}
                  required
                  className="w-full bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none transition-colors [color-scheme:dark]"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeDendaModal}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingDenda}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {submittingDenda ? 'Menyimpan...' : editingDenda ? 'Simpan Perubahan' : 'Simpan Denda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI LUNAS (Transparent Backdrop, Click-Outside to Close) */}
      {confirmLunasItem && (() => {
        const person = panitiaByNim.get(confirmLunasItem.nim);

        return (
          <div
            onClick={closeConfirmModal}
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-sm shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Konfirmasi Pelunasan</h3>
                    <p className="text-xs text-slate-400">Denda akan ditandai lunas</p>
                  </div>
                </div>
                <button
                  onClick={closeConfirmModal}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-1.5">
                <p className="font-semibold text-sm text-white">
                  {person?.nama || confirmLunasItem.nim}
                  {person?.divisi && <span className="text-slate-400 font-normal"> · {person.divisi}</span>}
                </p>
                <p className="text-xs font-medium text-amber-300">{confirmLunasItem.jenis_denda}</p>
                <p className="text-xs text-slate-300">{confirmLunasItem.alasan_denda}</p>
                <p className="text-lg font-bold text-white pt-1 tabular-nums">
                  {formatRp(Number(confirmLunasItem.jumlah_denda))}
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Setelah dilunasi, catatan ini akan langsung hilang dari daftar denda aktif dan masuk ke rekap lunas koordinator.
              </p>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={processingConfirm}
                  onClick={closeConfirmModal}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={processingConfirm}
                  onClick={handleConfirmLunas}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {processingConfirm ? 'Memproses...' : 'Ya, Tandai Lunas'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
