'use client';

import { useState, useEffect, useCallback, FormEvent, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, X, ChevronDown, ChevronRight, CalendarDays, Tag, Plus, Trash2, KeyRound, AlertCircle } from 'lucide-react';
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

interface FundingMember {
  id: string;
  username: string;
  role: string;
  created_at: string;
}

interface Assignment {
  id: string;
  account_id: string;
  divisi: string;
}

const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const DEFAULT_JENIS_DENDA = ['Terlambat Rapat', 'Tidak Hadir Rapat', 'Telat Deadline', 'Atribut / Dresscode', 'Lainnya'];

export default function FundingKoorClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [divisions, setDivisions] = useState<Division[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [denda, setDenda] = useState<Denda[]>([]);
  const [members, setMembers] = useState<FundingMember[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [jenisOptions, setJenisOptions] = useState<string[]>(DEFAULT_JENIS_DENDA);
  const [migrationMissing, setMigrationMissing] = useState(false);

  // Kelola Jenis Denda modal
  const [jenisModalOpen, setJenisModalOpen] = useState(false);
  const [newJenisInput, setNewJenisInput] = useState('');
  const [savingJenis, setSavingJenis] = useState(false);
  const [confirmDeleteJenis, setConfirmDeleteJenis] = useState<string | null>(null);
  const [confirmJenisText, setConfirmJenisText] = useState('');

  // Status Plotting Divisi collapsible (collapsed by default)
  const [plottingOverviewOpen, setPlottingOverviewOpen] = useState(false);

  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'divisi' | 'anggota' = tabParam === 'plotting' ? 'anggota' : 'divisi';

  const [selectedDivisi, setSelectedDivisi] = useState<string | null>(null);
  const [selectedMemberNim, setSelectedMemberNim] = useState<string | null>(null);
  const [showAllRecap, setShowAllRecap] = useState(false);
  const [memberFilter, setMemberFilter] = useState<'all' | 'lunas' | 'belum'>('all');
  const [recentFilter, setRecentFilter] = useState<'all' | 'lunas' | 'belum'>('all');
  const [recentDivisiFilter, setRecentDivisiFilter] = useState<string>('ALL');
  const [recentDivDropdownOpen, setRecentDivDropdownOpen] = useState(false);
  const recentDivDdRef = useRef<HTMLDivElement>(null);

  // Form Input / Edit Denda state
  const [dendaModalOpen, setDendaModalOpen] = useState(false);
  const [editingDenda, setEditingDenda] = useState<Denda | null>(null);
  const [lockedNim, setLockedNim] = useState<string | null>(null);
  const [dendaNim, setDendaNim] = useState('');
  const [dendaJenis, setDendaJenis] = useState(DEFAULT_JENIS_DENDA[0]);
  const [dendaAlasan, setDendaAlasan] = useState('');
  const [dendaJumlah, setDendaJumlah] = useState('');
  const [dendaTanggal, setDendaTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [dendaFormError, setDendaFormError] = useState('');
  const [submittingDenda, setSubmittingDenda] = useState(false);

  // Custom dropdowns in Denda Modal
  const [panitiaDropdownOpen, setPanitiaDropdownOpen] = useState(false);
  const [jenisDropdownOpen, setJenisDropdownOpen] = useState(false);
  const panitiaDdRef = useRef<HTMLDivElement>(null);
  const jenisDdRef = useRef<HTMLDivElement>(null);

  // Modal Konfirmasi Lunas / Belum Lunas / Hapus Denda
  const [confirmAction, setConfirmAction] = useState<{ type: 'toggle' | 'delete'; item: Denda } | null>(null);
  const [confirmDendaText, setConfirmDendaText] = useState('');
  const [processingConfirm, setProcessingConfirm] = useState(false);

  // Modal Konfirmasi Hapus Akun Anggota
  const [confirmDeleteMember, setConfirmDeleteMember] = useState<FundingMember | null>(null);
  const [confirmMemberText, setConfirmMemberText] = useState('');
  const [deletingMember, setDeletingMember] = useState(false);

  // Form Buat Akun Anggota state
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [creatingMember, setCreatingMember] = useState(false);

  // Plotting per division: division name whose PJ dropdown is open
  const [draftAssignments, setDraftAssignments] = useState<Record<string, string[]>>({});
  const [savingDivName, setSavingDivName] = useState<string | null>(null);
  const [plotDivTarget, setPlotDivTarget] = useState<string | null>(null);

  // Reset password state
  const [resetTarget, setResetTarget] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const closeDendaModal = useCallback(() => {
    if (submittingDenda) return;
    setDendaModalOpen(false);
    setEditingDenda(null);
    setLockedNim(null);
    setDendaFormError('');
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
  }, [submittingDenda]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (panitiaDropdownOpen || jenisDropdownOpen || plotDivTarget || recentDivDropdownOpen) {
        setPanitiaDropdownOpen(false);
        setJenisDropdownOpen(false);
        setPlotDivTarget(null);
        setRecentDivDropdownOpen(false);
        return;
      }
      if (confirmDeleteJenis && !savingJenis) {
        setConfirmDeleteJenis(null);
        setConfirmJenisText('');
      } else if (jenisModalOpen && !savingJenis) {
        setJenisModalOpen(false);
      } else if (confirmDeleteMember && !deletingMember) {
        setConfirmDeleteMember(null);
        setConfirmMemberText('');
      } else if (confirmAction && !processingConfirm) {
        setConfirmAction(null);
        setConfirmDendaText('');
      } else if (dendaModalOpen) closeDendaModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    dendaModalOpen,
    confirmAction,
    processingConfirm,
    confirmDeleteJenis,
    jenisModalOpen,
    savingJenis,
    confirmDeleteMember,
    deletingMember,
    panitiaDropdownOpen,
    jenisDropdownOpen,
    plotDivTarget,
    recentDivDropdownOpen,
    closeDendaModal,
  ]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (panitiaDdRef.current && !panitiaDdRef.current.contains(e.target as Node)) {
        setPanitiaDropdownOpen(false);
      }
      if (jenisDdRef.current && !jenisDdRef.current.contains(e.target as Node)) {
        setJenisDropdownOpen(false);
      }
      if (recentDivDdRef.current && !recentDivDdRef.current.contains(e.target as Node)) {
        setRecentDivDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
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
      setDivisions(data.divisions || []);
      setPanitia(data.panitia || []);
      setDenda(data.denda || []);
      setMembers(data.members || []);
      setAssignments(data.assignments || []);
      setMigrationMissing(Boolean(data.migrationMissing));
      if (Array.isArray(data.jenisDenda)) {
        setJenisOptions(data.jenisDenda);
      }

      const map: Record<string, string[]> = {};
      for (const m of data.members || []) {
        map[m.id] = [];
      }
      for (const a of data.assignments || []) {
        if (!map[a.account_id]) map[a.account_id] = [];
        map[a.account_id].push(a.divisi);
      }
      setDraftAssignments(map);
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
    tables: ['denda', 'funding_assignments', 'accounts', 'site_settings', 'panitia'],
  });

  // Derived maps
  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));
  const totalKeseluruhan = denda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
  const belumLunasList = denda.filter((d) => d.status_pembayaran === 'Belum Lunas');
  const lunasList = denda.filter((d) => d.status_pembayaran === 'Lunas');
  const totalBelumLunas = belumLunasList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
  const totalLunas = lunasList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

  const openDendaModal = (presetNim?: string) => {
    setEditingDenda(null);
    setLockedNim(presetNim || null);
    setDendaNim(presetNim || '');
    setDendaJenis(jenisOptions[0] || '');
    setDendaAlasan('');
    setDendaJumlah('');
    setDendaTanggal(new Date().toISOString().slice(0, 10));
    setDendaFormError('');
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
    setDendaModalOpen(true);
  };

  const openEditDendaModal = (item: Denda) => {
    setEditingDenda(item);
    setLockedNim(item.nim);
    setDendaNim(item.nim);
    setDendaJenis(item.jenis_denda);
    setDendaAlasan(item.alasan_denda);
    setDendaJumlah(String(item.jumlah_denda));
    setDendaTanggal(item.tanggal_denda);
    setDendaFormError('');
    setPanitiaDropdownOpen(false);
    setJenisDropdownOpen(false);
    setDendaModalOpen(true);
  };

  async function handleSubmitDenda(e: FormEvent) {
    e.preventDefault();
    setDendaFormError('');
    if (!dendaNim) {
      setDendaFormError('Pilih panitia terlebih dahulu');
      return;
    }
    if (!dendaJenis) {
      setDendaFormError('Jenis denda masih kosong. Tambahkan jenis denda terlebih dahulu di menu Kelola Jenis Denda.');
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
          ...(isEdit ? {} : { status_pembayaran: 'Belum Lunas' }),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDendaFormError(data.error || 'Gagal menyimpan denda');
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

  async function handleConfirmAction() {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setProcessingConfirm(true);
    try {
      if (type === 'toggle') {
        const nextStatus = item.status_pembayaran === 'Lunas' ? 'Belum Lunas' : 'Lunas';
        const res = await fetch('/api/admin/sponsorfunding/denda', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: item.id, status_pembayaran: nextStatus }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Gagal mengubah status', 'error');
          setConfirmAction(null);
          return;
        }
        if (data.denda) {
          setDenda((prev) => prev.map((d) => (d.id === data.denda.id ? data.denda : d)));
        }
        showToast(`Status diubah menjadi ${nextStatus}`);
      } else {
        const res = await fetch(`/api/admin/sponsorfunding/denda?id=${item.id}`, { method: 'DELETE' });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          showToast(data.error || 'Gagal menghapus denda', 'error');
          setConfirmAction(null);
          return;
        }
        setDenda((prev) => prev.filter((d) => d.id !== item.id));
        showToast('Denda dihapus');
      }
      setConfirmAction(null);
      setConfirmDendaText('');
      broadcastRealtimeUpdate('funding');
    } finally {
      setProcessingConfirm(false);
    }
  }

  async function handleCreateMember(e: FormEvent) {
    e.preventDefault();
    setCreatingMember(true);
    try {
      const res = await fetch('/api/admin/sponsorfunding/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Gagal membuat akun anggota', 'error');
        return;
      }
      setNewUsername('');
      setNewPassword('');
      broadcastRealtimeUpdate('funding');
      showToast(`Akun @${data.member.username} berhasil dibuat`);
      await loadData(true);
    } finally {
      setCreatingMember(false);
    }
  }

  async function handleResetPassword(username: string) {
    if (resetPasswordVal.length < 6) {
      showToast('Password minimal 6 karakter', 'error');
      return;
    }
    const res = await fetch('/api/admin/sponsorfunding/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: resetPasswordVal }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Gagal reset password', 'error');
      return;
    }
    setResetTarget(null);
    setResetPasswordVal('');
    showToast(`Password @${username} berhasil diperbarui`);
  }

  async function handleConfirmDeleteMember() {
    if (!confirmDeleteMember) return;
    setDeletingMember(true);
    try {
      const m = confirmDeleteMember;
      const res = await fetch(`/api/admin/sponsorfunding/members?id=${m.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Gagal menghapus akun anggota', 'error');
        setConfirmDeleteMember(null);
        return;
      }
      setConfirmDeleteMember(null);
      setConfirmMemberText('');
      broadcastRealtimeUpdate('funding');
      showToast(`Akun @${m.username} dihapus`);
      await loadData(true);
    } finally {
      setDeletingMember(false);
    }
  }

  async function updateMemberDivisions(
    accountId: string,
    nextDivisions: string[],
    successMsg: string,
    divNameForLoading?: string
  ) {
    setSavingDivName(divNameForLoading || accountId);
    setPlotDivTarget(null);
    try {
      const res = await fetch('/api/admin/sponsorfunding/assignments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, divisions: nextDivisions }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Gagal menyimpan plotting', 'error');
        return;
      }
      setDraftAssignments((prev) => ({ ...prev, [accountId]: nextDivisions }));
      broadcastRealtimeUpdate('funding');
      showToast(successMsg);
      await loadData(true);
    } finally {
      setSavingDivName(null);
    }
  }

  async function saveJenisDendaList(nextItems: string[], successMsg: string) {
    setSavingJenis(true);
    try {
      const res = await fetch('/api/admin/sponsorfunding/jenis-denda', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: nextItems }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Gagal menyimpan jenis denda', 'error');
        return false;
      }
      setJenisOptions(data.items || nextItems);
      broadcastRealtimeUpdate('funding');
      showToast(successMsg);
      return true;
    } finally {
      setSavingJenis(false);
    }
  }

  async function handleAddJenisDenda(e: FormEvent) {
    e.preventDefault();
    const trimmed = newJenisInput.trim();
    if (!trimmed) return;
    if (jenisOptions.some((j) => j.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Jenis denda sudah ada', 'error');
      return;
    }
    const ok = await saveJenisDendaList([...jenisOptions, trimmed], `Jenis "${trimmed}" ditambahkan`);
    if (ok) setNewJenisInput('');
  }

  async function handleConfirmDeleteJenis() {
    if (!confirmDeleteJenis) return;
    const target = confirmDeleteJenis;
    const next = jenisOptions.filter((j) => j !== target);
    const ok = await saveJenisDendaList(next, `Jenis "${target}" dihapus`);
    if (ok) {
      setConfirmDeleteJenis(null);
      setConfirmJenisText('');
    }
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

  const activeDivisiObj = selectedDivisi ? divisions.find((d) => d.name === selectedDivisi) : null;
  const activePanitia = selectedDivisi ? panitia.filter((p) => p.divisi === selectedDivisi) : [];
  const activePanitiaNims = new Set(activePanitia.map((p) => p.nim));
  const activeDenda = selectedDivisi ? denda.filter((d) => activePanitiaNims.has(d.nim)) : [];

  const lockedMemberObj = lockedNim ? panitiaByNim.get(lockedNim) : null;
  const selectedDropdownMember = dendaNim ? panitiaByNim.get(dendaNim) : null;

  return (
    <div className="space-y-8">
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

      {/* Migration banner if needed */}
      {migrationMissing && (
        <div className="p-4 rounded-2xl bg-amber-900/30 border border-amber-500/50 text-amber-200 text-sm">
          <p className="font-bold mb-1">⚠️ Migrasi SQL untuk Anggota &amp; Plotting belum dijalankan</p>
          <p className="text-xs text-amber-200/80">
            Fitur lihat divisi &amp; input denda sudah aktif. Untuk mengaktifkan pembuatan akun anggota dan plotting divisi, jalankan isi file{' '}
            <code className="px-1.5 py-0.5 rounded bg-black/40 text-[#f5b324]">supabase/migrations/001_funding_anggota.sql</code>{' '}
            di Supabase Dashboard → SQL Editor.
          </p>
        </div>
      )}

      {/* Summary Cards (hidden when drilling down into a division or member) */}
      {!selectedDivisi && !selectedMemberNim && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SummaryCard label="Total Denda Keseluruhan" value={formatRp(totalKeseluruhan)} sub={`${denda.length} catatan denda`} accent="gold" />
          <SummaryCard label="Belum Lunas" value={formatRp(totalBelumLunas)} sub={`${belumLunasList.length} kasus aktif`} accent="red" />
          <SummaryCard label="Sudah Lunas" value={formatRp(totalLunas)} sub={`${lunasList.length} kasus selesai`} accent="green" />
          <SummaryCard label="Anggota PJ Fundraisers" value={`${members.length} Akun`} sub={`${panitia.length} panitia terdata`} accent="neutral" />
        </div>
      )}

      {/* TAB 1: DIVISI & REKAP KESELURUHAN */}
      {activeTab === 'divisi' && !selectedDivisi && !showAllRecap && (
        <div className="space-y-5">
          {/* Action bar di atas grid divisi (sesuai referensi, tanpa tombol + Tambah Denda di depan) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAllRecap(true)}
              className="flex-1 text-left group bg-[#0d1117]/85 hover:bg-[#131922]/92 backdrop-blur-md border border-white/10 hover:border-amber-400/40 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4 transition-all cursor-pointer shadow-xl"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-500/12 border border-blue-400/20 flex items-center justify-center text-blue-300 shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                      Lihat Semua Catatan Denda
                    </p>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 font-bold text-[11px]">
                      {denda.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    Rekap keseluruhan per tanggal &amp; divisi, urut dari yang terbaru
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 shrink-0 transition-colors" />
            </button>

            <button
              type="button"
              onClick={() => setJenisModalOpen(true)}
              className="group bg-[#0d1117]/85 hover:bg-[#131922]/92 backdrop-blur-md border border-white/10 hover:border-amber-400/40 rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer shadow-xl shrink-0"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-400/20 flex items-center justify-center text-amber-300 shrink-0">
                  <Tag className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                    Kelola Jenis Denda
                  </p>
                  <p className={`text-xs mt-0.5 ${jenisOptions.length === 0 ? 'text-rose-300' : 'text-slate-400'}`}>
                    {jenisOptions.length === 0 ? 'Belum ada jenis' : `${jenisOptions.length} jenis aktif`}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 shrink-0 transition-colors" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {divisions.map((div) => {
              const divPanitia = panitia.filter((p) => p.divisi === div.name);
              const divNims = new Set(divPanitia.map((p) => p.nim));
              const divDenda = denda.filter((d) => divNims.has(d.nim));
              const divTotal = divDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
              const divLunas = divDenda
                .filter((d) => d.status_pembayaran === 'Lunas')
                .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
              const divBelum = divDenda
                .filter((d) => d.status_pembayaran === 'Belum Lunas')
                .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

              const pjIds = assignments.filter((a) => a.divisi === div.name).map((a) => a.account_id);
              const pjNames = members.filter((m) => pjIds.includes(m.id)).map((m) => `@${m.username}`);

              return (
                <button
                  key={div.name}
                  onClick={() => setSelectedDivisi(div.name)}
                  className="text-left group bg-[#06180e]/78 hover:bg-[#0b2919]/90 border border-white/20 hover:border-[#d49b28] rounded-2xl p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 shadow-xl"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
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
                  </div>

                  <div className="pt-3 border-t border-white/15 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#c2dec7]">Total Denda</span>
                      <span className="font-bold text-[#f4ede0]">{formatRp(divTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#c2dec7]">Sudah Lunas</span>
                      <span className="font-bold text-emerald-400">{formatRp(divLunas)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#c2dec7]">Belum Lunas</span>
                      <span className={`font-bold ${divBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {formatRp(divBelum)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[#c2dec7]/65">PJ Funding:</span>
                      <span className="text-[#d49b28] font-mono truncate max-w-[160px]">
                        {pjNames.length > 0 ? pjNames.join(', ') : 'Belum di-plot'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW DEDIKASI: REKAPAN DENDA KESELURUHAN BY DATA TERBARU */}
      {activeTab === 'divisi' && !selectedDivisi && showAllRecap && (() => {
        const sortedRecent = [...denda].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime() || b.id - a.id
        );
        const byDivisi =
          recentDivisiFilter === 'ALL'
            ? sortedRecent
            : sortedRecent.filter((d) => panitiaByNim.get(d.nim)?.divisi === recentDivisiFilter);
        const filteredRecent =
          recentFilter === 'lunas'
            ? byDivisi.filter((d) => d.status_pembayaran === 'Lunas')
            : recentFilter === 'belum'
              ? byDivisi.filter((d) => d.status_pembayaran === 'Belum Lunas')
              : byDivisi;

        return (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setShowAllRecap(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#06180e]/85 border border-white/20 hover:border-[#d49b28]/60 text-xs font-bold uppercase tracking-wider text-[#d49b28] hover:text-[#fde047] cursor-pointer transition-colors"
            >
              ← Kembali ke Rekap Divisi
            </button>

            <div className="bg-[#06180e]/85 border border-white/20 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl">
              <div className="px-6 py-4 rounded-t-2xl border-b border-white/15 space-y-3 bg-[#04120a]/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#f5b324] text-base">Rekapan Data Denda Terbaru (Keseluruhan)</h3>
                    <p className="text-xs text-[#c2dec7]/70 mt-0.5">
                      Diurutkan dari data yang paling baru diinput di semua divisi
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Custom Dropdown Filter Divisi */}
                    <div ref={recentDivDdRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setRecentDivDropdownOpen((o) => !o)}
                        className="inline-flex items-center justify-between gap-2 min-w-[165px] px-3.5 py-1.5 rounded-xl bg-[#1a212b] hover:bg-[#1f2733] border border-white/15 text-xs font-semibold text-white cursor-pointer transition-colors"
                      >
                        <span className="truncate">
                          {recentDivisiFilter === 'ALL' ? 'Semua Divisi' : recentDivisiFilter}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                            recentDivDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {recentDivDropdownOpen && (
                        <div className="absolute right-0 z-30 mt-1.5 w-56 max-h-64 overflow-y-auto rounded-xl bg-[#1a212b] border border-white/15 shadow-2xl py-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRecentDivisiFilter('ALL');
                              setRecentDivDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-xs cursor-pointer transition-colors ${
                              recentDivisiFilter === 'ALL'
                                ? 'bg-amber-400/15 text-amber-300 font-semibold'
                                : 'text-slate-200 hover:bg-white/[0.06]'
                            }`}
                          >
                            <span>Semua Divisi</span>
                            {recentDivisiFilter === 'ALL' && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                          </button>
                          {divisions.map((div) => {
                            const active = recentDivisiFilter === div.name;
                            return (
                              <button
                                key={div.name}
                                type="button"
                                onClick={() => {
                                  setRecentDivisiFilter(div.name);
                                  setRecentDivDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-amber-400/15 text-amber-300 font-semibold'
                                    : 'text-slate-200 hover:bg-white/[0.06]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="truncate">{div.name}</p>
                                  <p className="text-[10px] text-slate-400 truncate">{div.fungsi}</p>
                                </div>
                                {active && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setRecentFilter('all')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                        recentFilter === 'all'
                          ? 'bg-[#164e2d] border-[#f5b324] text-[#fde047]'
                          : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                      }`}
                    >
                      Semua ({byDivisi.length})
                    </button>
                    <button
                      onClick={() => setRecentFilter('belum')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                        recentFilter === 'belum'
                          ? 'bg-red-900/60 border-red-400 text-red-300'
                          : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                      }`}
                    >
                      Belum Lunas ({byDivisi.filter((d) => d.status_pembayaran === 'Belum Lunas').length})
                    </button>
                    <button
                      onClick={() => setRecentFilter('lunas')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                        recentFilter === 'lunas'
                          ? 'bg-emerald-900/60 border-emerald-400 text-emerald-300'
                          : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                      }`}
                    >
                      Sudah Lunas ({byDivisi.filter((d) => d.status_pembayaran === 'Lunas').length})
                    </button>
                  </div>
                </div>
              </div>

              {filteredRecent.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#c2dec7]/65">
                  Belum ada catatan denda untuk filter ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#04120a]/75 text-xs uppercase text-[#d49b28]">
                      <tr>
                        <th className="px-5 py-3">Tanggal</th>
                        <th className="px-5 py-3">Panitia</th>
                        <th className="px-5 py-3">Divisi</th>
                        <th className="px-5 py-3">Jenis &amp; Alasan</th>
                        <th className="px-5 py-3">Nominal</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredRecent.map((item) => {
                        const p = panitiaByNim.get(item.nim);
                        return (
                          <tr key={item.id} className="hover:bg-[#164e2d]/20">
                            <td className="px-5 py-3.5 text-xs text-[#c2dec7] whitespace-nowrap">{item.tanggal_denda}</td>
                            <td className="px-5 py-3.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (p?.divisi) {
                                    setSelectedDivisi(p.divisi);
                                    setSelectedMemberNim(p.nim);
                                    setMemberFilter('all');
                                  }
                                }}
                                className="text-left group cursor-pointer"
                              >
                                <p className="font-semibold text-[#f4ede0] group-hover:text-[#f5b324] transition-colors">
                                  {p?.nama || item.nim}
                                </p>
                                <p className="font-mono text-[11px] text-[#c2dec7]/65">{item.nim}</p>
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-xs">
                              <span className="px-2.5 py-0.5 rounded-full bg-[#164e2d]/60 border border-[#d49b28]/30 text-[#fde047] font-semibold whitespace-nowrap">
                                {p?.divisi || '—'}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-semibold text-[#f5b324] text-xs">{item.jenis_denda}</p>
                              <p className="text-xs text-[#c2dec7]/85">{item.alasan_denda}</p>
                            </td>
                            <td className="px-5 py-3.5 font-bold whitespace-nowrap">{formatRp(Number(item.jumlah_denda))}</td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                                  item.status_pembayaran === 'Lunas'
                                    ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-red-900/50 text-red-300 border border-red-500/40'
                                }`}
                              >
                                {item.status_pembayaran}
                              </span>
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
        );
      })()}

      {/* TAB 1 DRILL-DOWN: LEVEL 2 - DAFTAR ANGGOTA DIVISI */}
      {activeTab === 'divisi' && selectedDivisi && activeDivisiObj && !selectedMemberNim && (() => {
        const divTotal = activeDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const divLunas = activeDenda
          .filter((d) => d.status_pembayaran === 'Lunas')
          .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const divBelum = activeDenda
          .filter((d) => d.status_pembayaran === 'Belum Lunas')
          .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const pjIds = assignments.filter((a) => a.divisi === activeDivisiObj.name).map((a) => a.account_id);
        const pjNames = members.filter((m) => pjIds.includes(m.id)).map((m) => `@${m.username}`);

        return (
        <div className="space-y-6">
          <div className="bg-[#06180e]/90 border border-[#fde047]/35 shadow-xl rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <button
                  onClick={() => {
                    setSelectedDivisi(null);
                    setSelectedMemberNim(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d49b28] hover:text-[#fde047] mb-2 cursor-pointer transition-colors"
                >
                  ← Kembali ke semua divisi
                </button>
                <h2 className="text-2xl font-black text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
                  {activeDivisiObj.name} — {activeDivisiObj.fungsi}
                </h2>
                <p className="text-xs text-[#c2dec7] mt-1">
                  {activePanitia.length} anggota panitia · {activeDenda.length} catatan denda · PJ:{' '}
                  <span className="text-[#fde047] font-mono">
                    {pjNames.length > 0 ? pjNames.join(', ') : 'Belum di-plot'}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
              <div className="rounded-xl bg-[#04120a]/75 border border-white/15 px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Total Denda Divisi</p>
                <p className="text-lg font-black text-[#f5b324] mt-0.5">{formatRp(divTotal)}</p>
              </div>
              <div className="rounded-xl bg-[#04120a]/75 border border-white/15 px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Sudah Lunas</p>
                <p className="text-lg font-black text-emerald-400 mt-0.5">{formatRp(divLunas)}</p>
              </div>
              <div className="rounded-xl bg-[#04120a]/75 border border-white/15 px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Belum Lunas</p>
                <p className={`text-lg font-black mt-0.5 ${divBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {formatRp(divBelum)}
                </p>
              </div>
            </div>
          </div>

          {/* Anggota Divisi (klik nama untuk buka rincian & input denda) */}
          <div className="bg-[#06180e]/82 border border-white/20 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/15 flex items-center justify-between bg-[#04120a]/60">
              <div>
                <h3 className="font-bold text-[#f4ede0]">Daftar Anggota Divisi</h3>
                <p className="text-xs text-[#c2dec7]/65 mt-0.5">Klik anggota untuk melihat rincian &amp; input denda</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-[#164e2d] text-[#c2dec7] font-semibold">
                {activePanitia.length} orang
              </span>
            </div>
            {activePanitia.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#c2dec7]/65">
                Belum ada data panitia di divisi {activeDivisiObj.name}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#04120a]/75 text-xs uppercase text-[#d49b28]">
                    <tr>
                      <th className="px-6 py-3">Anggota</th>
                      <th className="px-6 py-3">Jabatan</th>
                      <th className="px-6 py-3">Catatan</th>
                      <th className="px-6 py-3">Total Denda</th>
                      <th className="px-6 py-3">Belum Lunas</th>
                      <th className="px-6 py-3 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {activePanitia.map((p) => {
                      const pDenda = activeDenda.filter((d) => d.nim === p.nim);
                      const pTotal = pDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
                      const pBelum = pDenda
                        .filter((d) => d.status_pembayaran === 'Belum Lunas')
                        .reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
                      const initials = p.nama
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() || '')
                        .join('');
                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            setSelectedMemberNim(p.nim);
                            setMemberFilter('all');
                          }}
                          className="hover:bg-[#164e2d]/30 transition-colors cursor-pointer group"
                        >
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#164e2d] border border-[#d49b28]/45 flex items-center justify-center text-xs font-bold text-[#fde047] shrink-0">
                                {initials}
                              </div>
                              <div>
                                <p className="font-semibold text-[#f4ede0] group-hover:text-[#f5b324] transition-colors">
                                  {p.nama}
                                </p>
                                <p className="font-mono text-xs text-[#c2dec7]/65">{p.nim}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#164e2d]/60 border border-[#d49b28]/30 text-[#fde047]">
                              {p.jabatan}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-xs text-[#c2dec7]">{pDenda.length} catatan</td>
                          <td className="px-6 py-3.5 font-medium">{formatRp(pTotal)}</td>
                          <td className={`px-6 py-3.5 font-bold ${pBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {formatRp(pBelum)}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#04120a]/80 border border-white/15 group-hover:border-[#f5b324]/60 text-[#fde047] text-xs font-semibold transition-colors">
                              Lihat →
                            </span>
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
        );
      })()}

      {/* TAB 1 DRILL-DOWN: LEVEL 3 - DETAIL PER ANGGOTA */}
      {activeTab === 'divisi' && selectedDivisi && activeDivisiObj && selectedMemberNim && (() => {
        const memberObj = activePanitia.find((p) => p.nim === selectedMemberNim) || panitiaByNim.get(selectedMemberNim);
        if (!memberObj) return null;

        const memberDenda = activeDenda.filter((d) => d.nim === memberObj.nim);
        const mTotal = memberDenda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const mLunasList = memberDenda.filter((d) => d.status_pembayaran === 'Lunas');
        const mBelumList = memberDenda.filter((d) => d.status_pembayaran === 'Belum Lunas');
        const mLunas = mLunasList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const mBelum = mBelumList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
        const lunasPct = mTotal > 0 ? Math.round((mLunas / mTotal) * 100) : 100;

        const filteredDenda =
          memberFilter === 'lunas'
            ? mLunasList
            : memberFilter === 'belum'
              ? mBelumList
              : memberDenda;

        const initials = memberObj.nama
          .split(' ')
          .slice(0, 2)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('');

        const ringRadius = 26;
        const ringCirc = 2 * Math.PI * ringRadius;
        const ringOffset = ringCirc - (lunasPct / 100) * ringCirc;

        return (
        <div className="space-y-6">
          {/* Back button */}
          <button
            onClick={() => setSelectedMemberNim(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#06180e]/85 border border-white/20 hover:border-[#d49b28]/60 text-xs font-bold uppercase tracking-wider text-[#d49b28] hover:text-[#fde047] cursor-pointer transition-colors"
          >
            ← Kembali ke {activeDivisiObj.name}
          </button>

          {/* Member Profile Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1b5e38] to-[#0c2d1b] border-2 border-[#f5b324]/60 flex items-center justify-center text-lg font-black text-[#fde047] shadow-lg shrink-0">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-2xl font-black text-[#f4ede0]" style={{ fontFamily: 'Cinzel, serif' }}>
                    {memberObj.nama}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#164e2d] border border-[#f5b324]/45 text-[#fde047]">
                    {memberObj.jabatan}
                  </span>
                </div>
                <p className="text-xs font-mono text-[#c2dec7]/75 mt-1">
                  {memberObj.nim} · {activeDivisiObj.name.toUpperCase()} ({activeDivisiObj.fungsi.toUpperCase()})
                </p>
              </div>
            </div>
          </div>

          {/* Ring + 3 Stat Boxes */}
          <div className="bg-[#06180e]/85 border border-white/20 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row items-center gap-5">
            <div className="flex items-center justify-center relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke={lunasPct === 100 ? '#34d399' : '#f5b324'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-black text-[#f4ede0] leading-none">{lunasPct}%</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#c2dec7]/75 mt-0.5">
                  Lunas
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full">
              <div className="rounded-xl bg-[#04120a]/80 border border-white/15 px-4 py-3.5">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Total Denda</p>
                <p className="text-xl font-black text-[#f5b324] mt-1">{formatRp(mTotal)}</p>
              </div>
              <div className="rounded-xl bg-[#04120a]/80 border border-white/15 px-4 py-3.5">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Perlu Dibayar</p>
                <p className={`text-xl font-black mt-1 ${mBelum > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {formatRp(mBelum)}
                </p>
              </div>
              <div className="rounded-xl bg-[#04120a]/80 border border-white/15 px-4 py-3.5">
                <p className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75">Sudah Dibayar</p>
                <p className="text-xl font-black text-emerald-400 mt-1">{formatRp(mLunas)}</p>
              </div>
            </div>
          </div>

          {/* Filter + Tambah Denda */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[2px] text-[#c2dec7]/75">
                Rincian Catatan Denda
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setMemberFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    memberFilter === 'all'
                      ? 'bg-[#164e2d] border-[#f5b324] text-[#fde047]'
                      : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                  }`}
                >
                  Semua ({memberDenda.length})
                </button>
                <button
                  onClick={() => setMemberFilter('lunas')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    memberFilter === 'lunas'
                      ? 'bg-emerald-900/60 border-emerald-400 text-emerald-300'
                      : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                  }`}
                >
                  Sudah Lunas ({mLunasList.length})
                </button>
                <button
                  onClick={() => setMemberFilter('belum')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    memberFilter === 'belum'
                      ? 'bg-red-900/60 border-red-400 text-red-300'
                      : 'bg-[#06180e]/75 border-white/15 text-[#c2dec7] hover:border-white/30'
                  }`}
                >
                  Belum Lunas ({mBelumList.length})
                </button>
              </div>
            </div>

            <button
              onClick={() => openDendaModal(memberObj.nim)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] hover:brightness-110 text-[#081c12] text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg transition-all"
            >
              + Tambah Denda
            </button>
          </div>

          {/* Tabel Catatan Denda Anggota */}
          <div className="bg-[#06180e]/85 border border-white/20 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl overflow-hidden">
            {filteredDenda.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#c2dec7]/65">
                Belum ada catatan denda untuk filter ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#04120a]/75 text-xs uppercase text-[#d49b28]">
                    <tr>
                      <th className="px-6 py-3">Tanggal Denda</th>
                      <th className="px-6 py-3">Jenis Denda</th>
                      <th className="px-6 py-3">Alasan Kena Denda</th>
                      <th className="px-6 py-3">Tgl Bayar</th>
                      <th className="px-6 py-3">Nominal</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredDenda.map((item) => (
                      <tr key={item.id} className="hover:bg-[#164e2d]/20">
                        <td className="px-6 py-3.5 text-xs text-[#c2dec7] whitespace-nowrap">{item.tanggal_denda}</td>
                        <td className="px-6 py-3.5 font-semibold text-[#f5b324] text-xs whitespace-nowrap">{item.jenis_denda}</td>
                        <td className="px-6 py-3.5 text-xs text-[#f4ede0]">{item.alasan_denda}</td>
                        <td className="px-6 py-3.5 text-xs text-[#c2dec7] whitespace-nowrap">
                          {item.tanggal_pembayaran || '—'}
                        </td>
                        <td className="px-6 py-3.5 font-bold whitespace-nowrap">{formatRp(Number(item.jumlah_denda))}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                              item.status_pembayaran === 'Lunas'
                                ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500/40'
                                : 'bg-red-900/50 text-red-300 border border-red-500/40'
                            }`}
                          >
                            {item.status_pembayaran}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => setConfirmAction({ type: 'toggle', item })}
                            className={`px-3 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                              item.status_pembayaran === 'Lunas'
                                ? 'border-white/20 hover:border-[#d49b28] text-[#f4ede0]'
                                : 'border-emerald-500/45 bg-emerald-900/35 hover:bg-emerald-900/60 text-emerald-300'
                            }`}
                          >
                            {item.status_pembayaran === 'Lunas' ? 'Set Belum Lunas' : 'Tandai Lunas'}
                          </button>
                          <button
                            onClick={() => openEditDendaModal(item)}
                            className="px-2.5 py-1 rounded-lg border border-[#d49b28]/40 hover:bg-[#d49b28]/20 text-xs text-[#fde047] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setConfirmAction({ type: 'delete', item })}
                            className="px-2.5 py-1 rounded-lg border border-red-500/30 hover:bg-red-900/30 text-xs text-red-300 cursor-pointer"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        );
      })()}

      {/* TAB 2: ANGGOTA FUNDRAISERS & PLOTTING */}
      {activeTab === 'anggota' && (() => {
        // Map divisi -> @username PJ yang memegangnya (eksklusif 1 PJ per divisi)
        const divisionOwnerMap = new Map<string, FundingMember>();
        for (const m of members) {
          const held = draftAssignments[m.id] || [];
          for (const divName of held) {
            if (!divisionOwnerMap.has(divName)) {
              divisionOwnerMap.set(divName, m);
            }
          }
        }
        const unassignedDivisions = divisions.filter((d) => !divisionOwnerMap.has(d.name));
        const assignedCount = divisions.length - unassignedDivisions.length;

        return (
          <div className="space-y-6">
            {/* 1. Status Plotting Semua Divisi (tutup/buka, default tertutup) */}
            <div className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setPlottingOverviewOpen((o) => !o)}
                className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-white/[0.02] cursor-pointer transition-colors"
              >
                <div>
                  <h3 className="text-base font-bold text-white">Status Plotting Divisi</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {plottingOverviewOpen
                      ? 'Klik divisi yang belum ada PJ untuk langsung memilih penanggung jawab'
                      : 'Klik untuk membuka dan mengatur plotting divisi'}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 font-semibold">
                    {assignedCount} Sudah Ada PJ
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold border ${
                      unassignedDivisions.length > 0
                        ? 'bg-rose-500/10 border-rose-400/30 text-rose-300'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {unassignedDivisions.length} Belum Ada PJ
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 ml-1 transition-transform ${
                      plottingOverviewOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {plottingOverviewOpen && (
                <div className="px-6 pb-6 pt-2 border-t border-white/8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {divisions.map((div) => {
                  const owner = divisionOwnerMap.get(div.name);
                  const isDropdownOpen = plotDivTarget === div.name;
                  const isSavingThis = savingDivName === div.name;

                  return (
                    <div
                      key={div.name}
                      className={`relative flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border ${
                        owner
                          ? 'bg-white/[0.03] border-white/10'
                          : 'bg-rose-500/[0.06] border-rose-400/25'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{div.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{div.fungsi}</p>
                      </div>

                      {owner ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold pl-2.5 pr-1.5 py-1 rounded-lg bg-emerald-500/12 border border-emerald-400/25 text-emerald-300">
                            <span>@{owner.username}</span>
                            <button
                              type="button"
                              disabled={isSavingThis}
                              onClick={() => {
                                const held = draftAssignments[owner.id] || [];
                                updateMemberDivisions(
                                  owner.id,
                                  held.filter((d) => d !== div.name),
                                  `${div.name} dilepas dari @${owner.username}`,
                                  div.name
                                );
                              }}
                              className="p-0.5 rounded hover:bg-white/15 text-emerald-200 hover:text-white cursor-pointer disabled:opacity-50"
                              title={`Lepas ${div.name} dari @${owner.username}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        </div>
                      ) : (
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            disabled={isSavingThis || members.length === 0}
                            onClick={() => setPlotDivTarget(isDropdownOpen ? null : div.name)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            {isSavingThis ? 'Menyimpan...' : members.length === 0 ? 'Belum ada akun' : 'Plot PJ'}
                          </button>

                          {isDropdownOpen && members.length > 0 && (
                            <div className="absolute right-0 z-30 mt-1.5 w-48 max-h-52 overflow-y-auto rounded-xl bg-[#1a212b] border border-white/15 shadow-2xl py-1.5">
                              {members.map((m) => {
                                const held = draftAssignments[m.id] || [];
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() =>
                                      updateMemberDivisions(
                                        m.id,
                                        [...held, div.name],
                                        `${div.name} di-plot ke @${m.username}`,
                                        div.name
                                      )
                                    }
                                    className="w-full text-left px-3 py-2 hover:bg-white/[0.08] flex items-center justify-between gap-2 text-xs cursor-pointer transition-colors"
                                  >
                                    <span className="font-mono font-semibold text-white">@{m.username}</span>
                                    <span className="text-[10px] text-slate-400">{held.length} div</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Form buat akun baru */}
            <form
              onSubmit={handleCreateMember}
              className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl"
            >
              <div>
                <h3 className="text-base font-bold text-white">Buat Akun Anggota Fundraisers</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Username &amp; password ini diberikan ke anggota untuk login dan mengelola denda di divisi yang di-plot.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="mis: funding_andi"
                    required
                    className="w-full bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="min. 6 karakter"
                    required
                    minLength={6}
                    className="w-full bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingMember}
                  className="py-2.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {creatingMember ? 'Membuat...' : '+ Buat Akun'}
                </button>
              </div>
            </form>

            {/* 3. Daftar Anggota & Plotting Eksklusif */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Daftar Akun Anggota ({members.length})</h3>
              </div>

              {members.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#0d1117]/85 border border-white/10 shadow-xl text-center text-sm text-slate-400">
                  Belum ada akun anggota Fundraisers. Buat akun baru di atas terlebih dahulu.
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((m) => {
                    const heldDivisions = draftAssignments[m.id] || [];

                    return (
                      <div
                        key={m.id}
                        className="bg-[#0d1117]/85 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#3b61d1] text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                              {m.username.slice(0, 2)}
                            </div>
                            <div>
                              <p className="font-mono font-bold text-sm text-white">@{m.username}</p>
                              <p className="text-xs text-slate-400">
                                {heldDivisions.length > 0
                                  ? `Memegang ${heldDivisions.length} divisi`
                                  : 'Belum ada divisi yang di-plot'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(resetTarget === m.username ? null : m.username);
                                setResetPasswordVal('');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-200 cursor-pointer transition-colors"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                              Reset Password
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteMember(m);
                                setConfirmMemberText('');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-medium text-rose-300 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus Akun
                            </button>
                          </div>
                        </div>

                        {resetTarget === m.username && (
                          <div className="flex flex-wrap gap-2 items-center bg-white/[0.03] p-3 rounded-xl border border-white/10">
                            <input
                              type="text"
                              value={resetPasswordVal}
                              onChange={(e) => setResetPasswordVal(e.target.value)}
                              placeholder="Password baru (min. 6 karakter)"
                              className="flex-1 min-w-[200px] bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleResetPassword(m.username)}
                              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
                            >
                              Simpan Password
                            </button>
                          </div>
                        )}

                        {/* Read-only: hanya menampilkan divisi yang sudah di-plot ke anggota ini */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/8">
                          {heldDivisions.length === 0 ? (
                            <span className="text-xs text-slate-500 italic">
                              Belum ada divisi — pilih PJ di kotak Status Plotting Divisi di atas.
                            </span>
                          ) : (
                            heldDivisions.map((divName) => {
                              const divObj = divisions.find((d) => d.name === divName);
                              return (
                                <span
                                  key={divName}
                                  className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-500/12 border border-emerald-400/30 text-xs font-semibold text-emerald-300"
                                >
                                  {divName}
                                  {divObj ? ` (${divObj.fungsi})` : ''}
                                </span>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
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
              {dendaFormError && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{dendaFormError}</span>
                </div>
              )}

              {lockedNim && lockedMemberObj ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Anggota
                  </label>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <div className="w-8 h-8 rounded-full bg-[#3b61d1] text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                      {lockedMemberObj.nama.slice(0, 2).toUpperCase()}
                    </div>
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
                        ? `${selectedDropdownMember.nama} (${selectedDropdownMember.divisi})`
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
                              <p className="text-[11px] font-mono text-slate-400">
                                {p.nim} · {p.divisi}
                              </p>
                            </div>
                            {active && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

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
                    <div className="mt-1.5 space-y-1">
                      <p className="text-[11px] text-amber-300/90 leading-snug">
                        Jenis denda masih kosong. Isi terlebih dahulu agar bisa input denda.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          closeDendaModal();
                          setJenisModalOpen(true);
                        }}
                        className="text-[11px] font-semibold text-amber-300 underline hover:text-amber-200 cursor-pointer"
                      >
                        + Buka Kelola Jenis Denda
                      </button>
                    </div>
                  )}

                  {jenisDropdownOpen && (
                    <div className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl bg-[#1a212b] border border-white/15 shadow-2xl py-1.5">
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

      {/* MODAL KONFIRMASI LUNAS / BELUM LUNAS / HAPUS DENDA */}
      {confirmAction && (() => {
        const { type, item } = confirmAction;
        const p = panitiaByNim.get(item.nim);
        const isDelete = type === 'delete';
        const nextStatus = item.status_pembayaran === 'Lunas' ? 'Belum Lunas' : 'Lunas';
        const deleteReady = !isDelete || confirmDendaText.trim().toUpperCase() === 'KONFIRMASI';

        return (
          <div
            onClick={() => {
              if (!processingConfirm) {
                setConfirmAction(null);
                setConfirmDendaText('');
              }
            }}
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className={`text-base font-bold ${isDelete ? 'text-rose-400' : 'text-white'}`}>
                  {isDelete
                    ? 'Hapus Catatan Denda?'
                    : nextStatus === 'Lunas'
                      ? 'Konfirmasi Pelunasan'
                      : 'Ubah Status ke Belum Lunas?'}
                </h3>
                <button
                  onClick={() => {
                    if (!processingConfirm) {
                      setConfirmAction(null);
                      setConfirmDendaText('');
                    }
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-sm text-white">
                  {p?.nama || item.nim}{' '}
                  {p?.divisi && <span className="text-slate-400 font-normal">· {p.divisi}</span>}
                </p>
                <p className="text-amber-300 font-medium">{item.jenis_denda}</p>
                <p className="text-slate-300">{item.alasan_denda}</p>
                <p className="text-base font-bold text-white pt-1 tabular-nums">{formatRp(Number(item.jumlah_denda))}</p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {isDelete
                  ? 'Catatan denda ini akan dihapus permanen dan tidak bisa dikembalikan.'
                  : nextStatus === 'Lunas'
                    ? 'Status pembayaran akan langsung ditandai Lunas dengan tanggal bayar hari ini.'
                    : 'Status pembayaran akan dikembalikan menjadi Belum Lunas.'}
              </p>

              {isDelete && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1.5">
                    Ketik <span className="font-mono font-bold text-rose-300">KONFIRMASI</span> untuk menghapus:
                  </label>
                  <input
                    type="text"
                    value={confirmDendaText}
                    onChange={(e) => setConfirmDendaText(e.target.value)}
                    placeholder="KONFIRMASI"
                    autoFocus
                    className="w-full bg-[#1a212b] border border-white/12 focus:border-rose-400/60 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={processingConfirm}
                  onClick={() => {
                    setConfirmAction(null);
                    setConfirmDendaText('');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={processingConfirm || !deleteReady}
                  onClick={handleConfirmAction}
                  className={`px-5 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                    isDelete
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : nextStatus === 'Lunas'
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  {processingConfirm
                    ? 'Memproses...'
                    : isDelete
                      ? 'Ya, Hapus'
                      : nextStatus === 'Lunas'
                        ? 'Ya, Tandai Lunas'
                        : 'Ya, Set Belum Lunas'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL KONFIRMASI HAPUS AKUN ANGGOTA */}
      {confirmDeleteMember && (() => {
        const memberDeleteReady = confirmMemberText.trim() === confirmDeleteMember.username;
        return (
          <div
            onClick={() => {
              if (!deletingMember) {
                setConfirmDeleteMember(null);
                setConfirmMemberText('');
              }
            }}
            className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-400 shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Hapus Akun Anggota?</h3>
                    <p className="text-xs text-slate-400 font-mono">@{confirmDeleteMember.username}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!deletingMember) {
                      setConfirmDeleteMember(null);
                      setConfirmMemberText('');
                    }
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Akun <span className="font-mono text-white font-semibold">@{confirmDeleteMember.username}</span> dan semua plotting divisinya akan dihapus permanen. Divisi yang sebelumnya dipegang akan kembali kosong.
              </p>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">
                  Ketik username <span className="font-mono font-bold text-rose-300">{confirmDeleteMember.username}</span> untuk konfirmasi:
                </label>
                <input
                  type="text"
                  value={confirmMemberText}
                  onChange={(e) => setConfirmMemberText(e.target.value)}
                  placeholder={confirmDeleteMember.username}
                  autoFocus
                  className="w-full bg-[#1a212b] border border-white/12 focus:border-rose-400/60 rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deletingMember}
                  onClick={() => {
                    setConfirmDeleteMember(null);
                    setConfirmMemberText('');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deletingMember || !memberDeleteReady}
                  onClick={handleConfirmDeleteMember}
                  className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {deletingMember ? 'Menghapus...' : 'Ya, Hapus Akun'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* MODAL KELOLA JENIS DENDA (KOOR) */}
      {jenisModalOpen && (
        <div
          onClick={() => !savingJenis && setJenisModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-md shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Kelola Jenis Denda</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Daftar ini otomatis muncul di form input denda Koor &amp; Anggota PJ
                </p>
              </div>
              <button
                type="button"
                onClick={() => !savingJenis && setJenisModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <form onSubmit={handleAddJenisDenda} className="flex gap-2">
                <input
                  type="text"
                  value={newJenisInput}
                  onChange={(e) => setNewJenisInput(e.target.value)}
                  placeholder="Tambah jenis denda baru..."
                  required
                  className="flex-1 bg-[#1a212b] border border-white/12 focus:border-amber-400/60 rounded-xl px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingJenis || !newJenisInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Tambah
                </button>
              </form>

              <div className="max-h-64 overflow-y-auto divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.02]">
                {jenisOptions.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Belum ada jenis denda. Tambahkan jenis denda baru di atas agar muncul saat input denda.
                  </div>
                ) : (
                  jenisOptions.map((j) => (
                    <div key={j} className="px-4 py-2.5 flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-200 font-medium">{j}</span>
                      <button
                        type="button"
                        disabled={savingJenis}
                        onClick={() => {
                          setConfirmDeleteJenis(j);
                          setConfirmJenisText('');
                        }}
                        className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/15 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        title={`Hapus ${j}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS JENIS DENDA */}
      {confirmDeleteJenis && (() => {
        const ready = confirmJenisText.trim().toUpperCase() === 'KONFIRMASI';
        return (
          <div
            onClick={() => {
              if (!savingJenis) {
                setConfirmDeleteJenis(null);
                setConfirmJenisText('');
              }
            }}
            className="fixed inset-0 z-[55] bg-black/45 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#11161d]/96 backdrop-blur-xl border border-white/15 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-rose-400">Hapus Jenis Denda?</h3>
                <button
                  onClick={() => {
                    if (!savingJenis) {
                      setConfirmDeleteJenis(null);
                      setConfirmJenisText('');
                    }
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Jenis denda <span className="font-semibold text-white">&ldquo;{confirmDeleteJenis}&rdquo;</span> akan dihapus dari daftar pilihan input denda.
              </p>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">
                  Ketik <span className="font-mono font-bold text-rose-300">KONFIRMASI</span> untuk menghapus:
                </label>
                <input
                  type="text"
                  value={confirmJenisText}
                  onChange={(e) => setConfirmJenisText(e.target.value)}
                  placeholder="KONFIRMASI"
                  autoFocus
                  className="w-full bg-[#1a212b] border border-white/12 focus:border-rose-400/60 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={savingJenis}
                  onClick={() => {
                    setConfirmDeleteJenis(null);
                    setConfirmJenisText('');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={savingJenis || !ready}
                  onClick={handleConfirmDeleteJenis}
                  className="px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  {savingJenis ? 'Menghapus...' : 'Ya, Hapus'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: 'gold' | 'red' | 'green' | 'neutral';
}) {
  const valueColor =
    accent === 'gold'
      ? 'text-[#f5b324]'
      : accent === 'red'
        ? 'text-red-400'
        : accent === 'green'
          ? 'text-emerald-400'
          : 'text-[#f4ede0]';

  return (
    <div className="bg-[#06180e]/78 border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-5">
      <p className="text-xs text-[#c2dec7] uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-black ${valueColor}`}>{value}</p>
      <p className="text-xs text-[#c2dec7]/65 mt-1">{sub}</p>
    </div>
  );
}
