'use client';

import { useState, useEffect, useCallback, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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

const JENIS_PRESETS = ['Terlambat Rapat', 'Tidak Hadir Rapat', 'Telat Deadline', 'Atribut / Dresscode', 'Lainnya'];

export default function FundingKoorClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [divisions, setDivisions] = useState<Division[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [denda, setDenda] = useState<Denda[]>([]);
  const [members, setMembers] = useState<FundingMember[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [migrationMissing, setMigrationMissing] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: 'divisi' | 'anggota' = tabParam === 'plotting' ? 'anggota' : 'divisi';

  const setActiveTab = (tab: 'divisi' | 'anggota') => {
    const nextTab = tab === 'anggota' ? 'plotting' : 'rekap';
    router.replace(`/admin/sponsorfunding?tab=${nextTab}`, { scroll: false });
  };

  const [selectedDivisi, setSelectedDivisi] = useState<string | null>(null);
  const [selectedMemberNim, setSelectedMemberNim] = useState<string | null>(null);
  const [memberFilter, setMemberFilter] = useState<'all' | 'lunas' | 'belum'>('all');

  // Form Input Denda state
  const [dendaModalOpen, setDendaModalOpen] = useState(false);
  const [dendaNim, setDendaNim] = useState('');
  const [dendaJenis, setDendaJenis] = useState(JENIS_PRESETS[0]);
  const [dendaAlasan, setDendaAlasan] = useState('');
  const [dendaJumlah, setDendaJumlah] = useState('');
  const [dendaTanggal, setDendaTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [dendaStatus, setDendaStatus] = useState<'Belum Lunas' | 'Lunas'>('Belum Lunas');
  const [submittingDenda, setSubmittingDenda] = useState(false);

  // Form Buat Akun Anggota state
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [creatingMember, setCreatingMember] = useState(false);

  // Plotting draft per member: account_id -> Set of divisi names
  const [draftAssignments, setDraftAssignments] = useState<Record<string, string[]>>({});
  const [savingAssignId, setSavingAssignId] = useState<string | null>(null);

  // Reset password state
  const [resetTarget, setResetTarget] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');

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
      setDivisions(data.divisions || []);
      setPanitia(data.panitia || []);
      setDenda(data.denda || []);
      setMembers(data.members || []);
      setAssignments(data.assignments || []);
      setMigrationMissing(Boolean(data.migrationMissing));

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
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived maps
  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));
  const totalKeseluruhan = denda.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
  const belumLunasList = denda.filter((d) => d.status_pembayaran === 'Belum Lunas');
  const lunasList = denda.filter((d) => d.status_pembayaran === 'Lunas');
  const totalBelumLunas = belumLunasList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);
  const totalLunas = lunasList.reduce((s, d) => s + Number(d.jumlah_denda || 0), 0);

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
    if (res.ok) {
      showToast(`Status diubah menjadi ${nextStatus}`);
      await loadData();
    }
  }

  async function handleDeleteDenda(id: number) {
    if (!confirm('Hapus catatan denda ini?')) return;
    const res = await fetch(`/api/admin/sponsorfunding/denda?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Denda dihapus');
      await loadData();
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
        alert(data.error || 'Gagal membuat akun anggota');
        return;
      }
      setNewUsername('');
      setNewPassword('');
      showToast(`Akun @${data.member.username} berhasil dibuat`);
      await loadData();
    } finally {
      setCreatingMember(false);
    }
  }

  async function handleResetPassword(username: string) {
    if (resetPasswordVal.length < 6) {
      alert('Password minimal 6 karakter');
      return;
    }
    const res = await fetch('/api/admin/sponsorfunding/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password: resetPasswordVal }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || 'Gagal reset password');
      return;
    }
    setResetTarget(null);
    setResetPasswordVal('');
    showToast(`Password @${username} berhasil diperbarui`);
  }

  async function handleDeleteMember(m: FundingMember) {
    if (!confirm(`Hapus akun anggota @${m.username}? Plotting divisinya juga akan terhapus.`)) return;
    const res = await fetch(`/api/admin/sponsorfunding/members?id=${m.id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast(`Akun @${m.username} dihapus`);
      await loadData();
    }
  }

  function toggleDivisionDraft(accountId: string, divisiName: string) {
    setDraftAssignments((prev) => {
      const current = prev[accountId] || [];
      const exists = current.includes(divisiName);
      return {
        ...prev,
        [accountId]: exists ? current.filter((d) => d !== divisiName) : [...current, divisiName],
      };
    });
  }

  async function handleSaveAssignment(accountId: string) {
    setSavingAssignId(accountId);
    try {
      const res = await fetch('/api/admin/sponsorfunding/assignments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: accountId, divisions: draftAssignments[accountId] || [] }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan plotting');
        return;
      }
      showToast('Plotting divisi tersimpan');
      await loadData();
    } finally {
      setSavingAssignId(null);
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

  return (
    <div className="space-y-8">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#164e2d] border border-[#f5b324] text-[#f4ede0] text-sm font-semibold shadow-2xl">
          ✅ {toast}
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

      {/* Summary Cards & Tabs (hidden when drilling down into a division or member) */}
      {!selectedDivisi && !selectedMemberNim && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard label="Total Denda Keseluruhan" value={formatRp(totalKeseluruhan)} sub={`${denda.length} catatan denda`} accent="gold" />
            <SummaryCard label="Belum Lunas" value={formatRp(totalBelumLunas)} sub={`${belumLunasList.length} kasus aktif`} accent="red" />
            <SummaryCard label="Sudah Lunas" value={formatRp(totalLunas)} sub={`${lunasList.length} kasus selesai`} accent="green" />
            <SummaryCard label="Anggota PJ Fundraisers" value={`${members.length} Akun`} sub={`${panitia.length} panitia terdata`} accent="neutral" />
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setActiveTab('divisi');
                  setSelectedDivisi(null);
                  setSelectedMemberNim(null);
                }}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'divisi'
                    ? 'bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] shadow-lg'
                    : 'bg-[#05140c]/55 border border-white/20 text-[#c2dec7] hover:text-[#f4ede0]'
                }`}
              >
                🗂️ Rekapan Semua Divisi ({divisions.length})
              </button>
              <button
                onClick={() => setActiveTab('anggota')}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'anggota'
                    ? 'bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] shadow-lg'
                    : 'bg-[#05140c]/55 border border-white/20 text-[#c2dec7] hover:text-[#f4ede0]'
                }`}
              >
                👥 Plotingan &amp; Tambah Akun ({members.length})
              </button>
            </div>
          </div>
        </>
      )}

      {/* TAB 1: DIVISI & DENDA */}
      {activeTab === 'divisi' && !selectedDivisi && (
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
      )}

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
                            onClick={() => handleToggleStatus(item)}
                            className="px-3 py-1 rounded-lg border border-white/20 hover:border-[#d49b28] text-xs text-[#f4ede0] cursor-pointer"
                          >
                            {item.status_pembayaran === 'Lunas' ? 'Set Belum Lunas' : 'Tandai Lunas'}
                          </button>
                          <button
                            onClick={() => handleDeleteDenda(item.id)}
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
      {activeTab === 'anggota' && (
        <div className="space-y-8">
          {/* Form buat akun baru */}
          <form
            onSubmit={handleCreateMember}
            className="bg-[#06180e]/80 border border-[#fde047]/35 shadow-xl rounded-2xl p-6 space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-[#f5b324]">Buat Akun Anggota Fundraisers</h3>
              <p className="text-xs text-[#c2dec7]">
                Username &amp; password ini diberikan ke anggota untuk login dan input denda di divisi yang di-plot.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1.5">Username</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="mis: funding_andi"
                  required
                  className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] focus:outline-none focus:border-[#d49b28]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#d49b28] uppercase mb-1.5">Password</label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="min. 6 karakter"
                  required
                  minLength={6}
                  className="w-full bg-[#05140c]/55 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] focus:outline-none focus:border-[#d49b28]"
                />
              </div>
              <button
                type="submit"
                disabled={creatingMember}
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] font-bold text-sm uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {creatingMember ? 'Membuat...' : '+ Buat Akun'}
              </button>
            </div>
          </form>

          {/* Daftar anggota & plotting */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#f4ede0]">Plotting Divisi per Anggota ({members.length})</h3>
            {members.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#06180e]/78 border border-white/20 shadow-lg text-center text-sm text-[#c2dec7]/65">
                Belum ada akun anggota Fundraisers. Buat akun baru di atas terlebih dahulu.
              </div>
            ) : (
              members.map((m) => {
                const selectedList = draftAssignments[m.id] || [];
                return (
                  <div key={m.id} className="bg-[#06180e]/78 border border-white/25 ring-1 ring-inset ring-white/10 shadow-xl rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono font-bold text-base text-[#f5b324]">@{m.username}</p>
                        <p className="text-xs text-[#c2dec7]">
                          Memegang {selectedList.length} divisi:{' '}
                          {selectedList.length > 0 ? selectedList.join(', ') : 'Belum ada divisi'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setResetTarget(resetTarget === m.username ? null : m.username);
                            setResetPasswordVal('');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-white/20 hover:border-[#d49b28] text-xs text-[#c2dec7] hover:text-[#f4ede0] cursor-pointer"
                        >
                          Reset Password
                        </button>
                        <button
                          onClick={() => handleDeleteMember(m)}
                          className="px-3 py-1.5 rounded-lg border border-red-500/30 hover:bg-red-900/30 text-xs text-red-300 cursor-pointer"
                        >
                          Hapus Akun
                        </button>
                      </div>
                    </div>

                    {resetTarget === m.username && (
                      <div className="flex flex-wrap gap-2 items-center bg-[#05140c]/55 p-3 rounded-xl border border-[#d49b28]/40">
                        <input
                          type="text"
                          value={resetPasswordVal}
                          onChange={(e) => setResetPasswordVal(e.target.value)}
                          placeholder="Password baru (min. 6 karakter)"
                          className="flex-1 min-w-[200px] bg-[#05140c]/55 border border-white/20 rounded-lg px-3 py-1.5 text-xs text-[#f4ede0]"
                        />
                        <button
                          onClick={() => handleResetPassword(m.username)}
                          className="px-3 py-1.5 rounded-lg bg-[#d49b28] text-[#081c12] text-xs font-bold cursor-pointer"
                        >
                          Simpan Password
                        </button>
                      </div>
                    )}

                    {/* Division chips */}
                    <div className="flex flex-wrap gap-2">
                      {divisions.map((div) => {
                        const checked = selectedList.includes(div.name);
                        return (
                          <button
                            key={div.name}
                            type="button"
                            onClick={() => toggleDivisionDraft(m.id, div.name)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              checked
                                ? 'bg-[#164e2d] border-[#f5b324] text-[#fde047]'
                                : 'bg-[#05140c]/55 border-white/15 text-[#c2dec7] hover:border-[#d49b28]/50'
                            }`}
                          >
                            {checked ? '✓ ' : ''}
                            {div.name} ({div.fungsi})
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => handleSaveAssignment(m.id)}
                        disabled={savingAssignId === m.id}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                      >
                        {savingAssignId === m.id ? 'Menyimpan...' : 'Simpan Plotting'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODAL INPUT DENDA */}
      {dendaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#071a10]/95 backdrop-blur-md border border-[#fde047]/60 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#f5b324]">Input Denda Panitia</h3>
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
