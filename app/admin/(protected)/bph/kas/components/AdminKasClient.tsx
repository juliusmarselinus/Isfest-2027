'use client';

import { Fragment, useState, useEffect, useCallback } from 'react';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import { useRealtimeSync } from '@/lib/useRealtimeSync';
import {
  KAS_NOMINAL_PER_BULAN,
  calculateKasDendaForMonth,
  getKasTargetByJabatan,
  isKoorOrBph,
} from '@/lib/kas-config';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Eye,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';

interface KasMonth {
  bulan: string;
  nominal: number | null;
}

interface KasPayment {
  id: string;
  created_at: string;
  nim: string;
  bulan: string;
  bukti_transfer_url: string;
  status: 'pending' | 'verified' | 'rejected';
  verified_at: string | null;
  nominal_kas?: number | null;
  nominal_denda?: number | null;
}

interface Panitia {
  id: string;
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
}

interface Division {
  name: string;
  fungsi: string;
}

type TabKey = 'dashboard' | 'verifikasi' | 'rekap';

const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const formatMonth = (dateStr: string) => {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

function getProxyUrl(rawUrl: string) {
  if (!rawUrl.startsWith('http')) return rawUrl;
  return `/api/admin/bph/file?url=${encodeURIComponent(rawUrl)}`;
}

function getTxKey(p: KasPayment) {
  const batchSec = Math.floor(new Date(p.created_at).getTime() / 3000);
  return `${p.nim}|${p.bukti_transfer_url}|${batchSec}`;
}

const VERIF_PAGE_SIZE = 15;

export default function AdminKasClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [migrationWarning, setMigrationWarning] = useState(false);

  const [tab, setTab] = useState<TabKey>('dashboard');
  const [months, setMonths] = useState<KasMonth[]>([]);
  const [payments, setPayments] = useState<KasPayment[]>([]);
  const [panitia, setPanitia] = useState<Panitia[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);

  // Verifikasi filters & pagination
  const [verifSearch, setVerifSearch] = useState('');
  const [verifBulan, setVerifBulan] = useState('ALL');
  const [verifStatus, setVerifStatus] = useState<'ALL' | 'pending' | 'verified' | 'rejected'>('ALL');
  const [verifPage, setVerifPage] = useState(1);

  // Rekap Panitia filters
  const [rekapSearch, setRekapSearch] = useState('');
  const [rekapDivisi, setRekapDivisi] = useState('ALL');
  const [rekapProgress, setRekapProgress] = useState<'ALL' | 'belum' | 'cicil' | 'lunas'>('ALL');

  // Verify / Edit Nominal Modal (can hold 1 or multiple months in the same transaction)
  const [selectedTx, setSelectedTx] = useState<KasPayment[] | null>(null);
  const [editKas, setEditKas] = useState<string>('25000');
  const [editDenda, setEditDenda] = useState<string>('0');
  const [savingVerif, setSavingVerif] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadData = useCallback(async (showSpinner = false) => {
    try {
      if (showSpinner) {
        setLoading(true);
        setError('');
      }
      const res = await fetch('/api/admin/bph/kas', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal memuat data kas');
        return;
      }
      setMonths(data.months || []);
      setPayments(data.payments || []);
      setPanitia(data.panitia || []);
      setDivisions(data.divisions || []);
    } catch {
      setError('Gagal menghubungi server');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/bph/kas', { cache: 'no-store' })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error || 'Gagal memuat data kas');
          return;
        }
        setMonths(data.months || []);
        setPayments(data.payments || []);
        setPanitia(data.panitia || []);
        setDivisions(data.divisions || []);
      })
      .catch(() => {
        if (active) setError('Gagal menghubungi server');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useRealtimeSync(() => loadData(false), {
    topic: 'kas',
    intervalMs: 5000,
  });

  function openVerifyModal(itemOrList: KasPayment | KasPayment[]) {
    const rawList = Array.isArray(itemOrList)
      ? itemOrList
      : payments.filter((p) => getTxKey(p) === getTxKey(itemOrList));
    const list = [...(rawList.length > 0 ? rawList : [itemOrList as KasPayment])].sort((a, b) =>
      a.bulan.localeCompare(b.bulan)
    );
    setSelectedTx(list);

    const totalKas = list.reduce(
      (sum, item) =>
        sum +
        (item.nominal_kas !== undefined && item.nominal_kas !== null
          ? Number(item.nominal_kas)
          : KAS_NOMINAL_PER_BULAN),
      0
    );
    const totalDenda = list.reduce((sum, item) => {
      const autoDenda = calculateKasDendaForMonth(item.bulan).denda;
      return (
        sum +
        (item.nominal_denda !== undefined && item.nominal_denda !== null
          ? Number(item.nominal_denda)
          : autoDenda)
      );
    }, 0);

    setEditKas(String(totalKas));
    setEditDenda(String(totalDenda));
  }

  async function submitVerify(status: 'verified' | 'rejected') {
    if (!selectedTx || selectedTx.length === 0) return;
    setSavingVerif(true);
    try {
      const totalKas = Math.max(0, Math.round(Number(editKas || 0)));
      const totalDenda = status === 'rejected' ? 0 : Math.max(0, Math.round(Number(editDenda || 0)));
      const n = selectedTx.length;
      const baseKas = Math.floor(totalKas / n);
      const remKas = totalKas - baseKas * n;

      const items = selectedTx.map((item, idx) => ({
        id: item.id,
        nominal_kas: idx === 0 ? baseKas + remKas : baseKas,
        nominal_denda: idx === 0 ? totalDenda : 0,
      }));

      const res = await fetch('/api/admin/bph/kas', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, items }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Gagal menyimpan verifikasi');
        return;
      }
      if (data.migrationNeeded) {
        setMigrationWarning(true);
      }
      setSelectedTx(null);
      showToast(
        status === 'verified'
          ? `${n > 1 ? `${n} bulan ` : ''}pembayaran diverifikasi & nominal dicatat`
          : `${n > 1 ? `${n} bulan ` : ''}pembayaran kas ditolak`
      );
      await loadData();
    } finally {
      setSavingVerif(false);
    }
  }

  async function handleDeleteTx(items: KasPayment[]) {
    const label =
      items.length > 1
        ? `Hapus seluruh transaksi (${items.length} bulan) ini?`
        : 'Hapus catatan pembayaran kas ini?';
    if (!confirm(label)) return;
    const ids = items.map((i) => i.id).join(',');
    const res = await fetch(`/api/admin/bph/kas?ids=${encodeURIComponent(ids)}`, { method: 'DELETE' });
    if (!res.ok) {
      alert('Gagal menghapus pembayaran');
      return;
    }
    if (selectedTx && items.some((i) => selectedTx.some((s) => s.id === i.id))) {
      setSelectedTx(null);
    }
    showToast('Catatan pembayaran dihapus');
    await loadData();
  }

  const panitiaByNim = new Map(panitia.map((p) => [p.nim, p]));

  // --- DASHBOARD CALCULATIONS ---
  const koorCount = panitia.filter((p) => isKoorOrBph(p.jabatan)).length;
  const anggotaCount = panitia.length - koorCount;
  const totalTargetKas = panitia.reduce(
    (sum, p) => sum + getKasTargetByJabatan(p.jabatan).totalTarget,
    0
  );

  const verifiedPayments = payments.filter((p) => p.status === 'verified');
  const pendingPayments = payments.filter((p) => p.status === 'pending');

  const totalKasPokokMasuk = verifiedPayments.reduce(
    (sum, p) => sum + Number(p.nominal_kas ?? KAS_NOMINAL_PER_BULAN),
    0
  );
  const totalDendaMasuk = verifiedPayments.reduce(
    (sum, p) => sum + Number(p.nominal_denda ?? 0),
    0
  );
  const totalUangMasuk = totalKasPokokMasuk + totalDendaMasuk;
  const sisaTargetKas = Math.max(0, totalTargetKas - totalKasPokokMasuk);
  const progressPersen =
    totalTargetKas > 0 ? Math.min(100, Math.round((totalKasPokokMasuk / totalTargetKas) * 100)) : 0;

  const paidPeopleCount = new Set(verifiedPayments.map((p) => p.nim)).size;

  // Per-division breakdown
  const divisionStats = divisions.map((div) => {
    const members = panitia.filter((p) => p.divisi === div.name);
    const targetDiv = members.reduce(
      (s, m) => s + getKasTargetByJabatan(m.jabatan).totalTarget,
      0
    );
    const memberNims = new Set(members.map((m) => m.nim));
    const collectedDiv = verifiedPayments
      .filter((p) => memberNims.has(p.nim))
      .reduce((s, p) => s + Number(p.nominal_kas ?? KAS_NOMINAL_PER_BULAN), 0);
    const dendaDiv = verifiedPayments
      .filter((p) => memberNims.has(p.nim))
      .reduce((s, p) => s + Number(p.nominal_denda ?? 0), 0);
    const koorDiv = members.filter((m) => isKoorOrBph(m.jabatan)).length;
    const anggotaDiv = members.length - koorDiv;
    const pct = targetDiv > 0 ? Math.min(100, Math.round((collectedDiv / targetDiv) * 100)) : 0;
    return {
      name: div.name,
      fungsi: div.fungsi,
      memberCount: members.length,
      koorDiv,
      anggotaDiv,
      targetDiv,
      collectedDiv,
      dendaDiv,
      pct,
    };
  });

  // --- VERIFIKASI GROUPED BY TRANSACTION + PAGINATION ---
  const txGroupMap = new Map<string, KasPayment[]>();
  for (const item of payments) {
    const key = getTxKey(item);
    const arr = txGroupMap.get(key) || [];
    arr.push(item);
    txGroupMap.set(key, arr);
  }

  const allTxGroups = Array.from(txGroupMap.entries()).map(([key, rawItems]) => {
    const items = [...rawItems].sort((a, b) => a.bulan.localeCompare(b.bulan));
    const first = items[0];
    const totalKas = items.reduce(
      (s, i) => s + Number(i.nominal_kas ?? KAS_NOMINAL_PER_BULAN),
      0
    );
    const totalDenda = items.reduce((s, i) => s + Number(i.nominal_denda ?? 0), 0);
    const hasPending = items.some((i) => i.status === 'pending');
    const allVerified = items.every((i) => i.status === 'verified');
    const allRejected = items.every((i) => i.status === 'rejected');
    const status: 'pending' | 'verified' | 'rejected' = hasPending
      ? 'pending'
      : allVerified
        ? 'verified'
        : allRejected
          ? 'rejected'
          : 'pending';
    return {
      key,
      nim: first.nim,
      created_at: first.created_at,
      items,
      totalKas,
      totalDenda,
      status,
    };
  });

  const filteredVerif = allTxGroups.filter((tx) => {
    const person = panitiaByNim.get(tx.nim);
    const q = verifSearch.toLowerCase().trim();
    const matchSearch =
      !q ||
      tx.nim.includes(q) ||
      (person?.nama || '').toLowerCase().includes(q) ||
      (person?.divisi || '').toLowerCase().includes(q);
    const matchBulan = verifBulan === 'ALL' || tx.items.some((i) => i.bulan === verifBulan);
    const matchStatus = verifStatus === 'ALL' || tx.status === verifStatus;
    return matchSearch && matchBulan && matchStatus;
  });

  const verifTotalPages = Math.max(1, Math.ceil(filteredVerif.length / VERIF_PAGE_SIZE));
  const safeVerifPage = Math.min(verifPage, verifTotalPages);
  const pagedVerif = filteredVerif.slice(
    (safeVerifPage - 1) * VERIF_PAGE_SIZE,
    safeVerifPage * VERIF_PAGE_SIZE
  );

  // --- REKAP PANITIA GROUPED BY DIVISION (Guiders first) ---
  const DIVISION_ORDER = [
    'Guiders',
    'Trailmakers',
    'Wayfinders',
    'Campfire',
    'Companion',
    'Postmasters',
    'Telescopers',
    'Trailprints',
    'Fundraisers',
    'Backpackers',
    'Surekeepers',
  ];

  const KAS_MATRIX_MONTHS = [
    { key: '2027-02-01', label: 'Feb' },
    { key: '2027-03-01', label: 'Mar' },
    { key: '2027-04-01', label: 'Apr' },
    { key: '2027-05-01', label: 'Mei' },
    { key: '2027-06-01', label: 'Jun' },
    { key: '2027-07-01', label: 'Jul' },
    { key: '2027-08-01', label: 'Agu' },
    { key: '2027-09-01', label: 'Sep' },
    { key: '2027-10-01', label: 'Okt' },
  ];

  const rekapRows = panitia
    .map((p) => {
      const target = getKasTargetByJabatan(p.jabatan);
      const vList = verifiedPayments.filter((pay) => pay.nim === p.nim);
      const pList = pendingPayments.filter((pay) => pay.nim === p.nim);
      const verifiedCount = vList.length;
      const paidKas = vList.reduce((s, pay) => s + Number(pay.nominal_kas ?? KAS_NOMINAL_PER_BULAN), 0);
      const paidDenda = vList.reduce((s, pay) => s + Number(pay.nominal_denda ?? 0), 0);
      const statusType: 'lunas' | 'cicil' | 'belum' =
        verifiedCount >= target.totalBulan
          ? 'lunas'
          : verifiedCount > 0
            ? 'cicil'
            : 'belum';
      const byMonth = new Map<string, KasPayment>();
      for (const pay of payments) {
        if (pay.nim !== p.nim) continue;
        const prev = byMonth.get(pay.bulan);
        if (!prev || pay.status === 'verified' || (pay.status === 'pending' && prev.status === 'rejected')) {
          byMonth.set(pay.bulan, pay);
        }
      }
      return {
        ...p,
        target,
        verifiedList: vList,
        pendingCount: pList.length,
        verifiedCount,
        paidKas,
        paidDenda,
        grandTotal: paidKas + paidDenda,
        statusType,
        byMonth,
        isNineMonths: isKoorOrBph(p.jabatan),
      };
    })
    .filter((row) => {
      const q = rekapSearch.toLowerCase().trim();
      const matchQ = !q || row.nama.toLowerCase().includes(q) || row.nim.includes(q);
      const matchD = rekapDivisi === 'ALL' || row.divisi === rekapDivisi;
      const matchP = rekapProgress === 'ALL' || row.statusType === rekapProgress;
      return matchQ && matchD && matchP;
    });

  const orderedDivisionNames = Array.from(
    new Set([
      ...DIVISION_ORDER,
      ...divisions.map((d) => d.name),
      ...rekapRows.map((r) => r.divisi),
    ])
  );

  const groupedRekap = orderedDivisionNames
    .map((divName) => {
      const divObj = divisions.find((d) => d.name === divName);
      const members = rekapRows
        .filter((r) => r.divisi === divName)
        .sort((a, b) => {
          const aRank = isKoorOrBph(a.jabatan) ? 0 : 1;
          const bRank = isKoorOrBph(b.jabatan) ? 0 : 1;
          if (aRank !== bRank) return aRank - bRank;
          return a.nama.localeCompare(b.nama);
        });
      const koorGroupCount = members.filter((m) => m.isNineMonths).length;
      const anggotaGroupCount = members.length - koorGroupCount;
      return {
        name: divName,
        fungsi: divObj?.fungsi || '',
        members,
        koorGroupCount,
        anggotaGroupCount,
      };
    })
    .filter((g) => g.members.length > 0);

  if (loading) {
    return <ExpeditionLoader />;
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-red-950/70 border border-red-500/45 text-red-200">
        ⚠️ {error}
      </div>
    );
  }

  const glassCard =
    'rounded-2xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#05140c]/55 backdrop-blur-sm shadow-xl';

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-[#0b2919] border border-[#fde047] text-[#fff8ea] text-sm font-semibold shadow-2xl">
          ✅ {toast}
        </div>
      )}

      {migrationWarning && (
        <div className="p-4 rounded-2xl bg-amber-950/75 border border-amber-400/55 text-amber-100 text-xs">
          ⚠️ Status tersimpan, tetapi kolom <code>nominal_kas</code> &amp; <code>nominal_denda</code> belum ada di Supabase.
          Jalankan file <code>supabase/migrations/003_kas_denda_columns.sql</code> di Supabase SQL Editor agar nominal denda aktual tersimpan.
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${glassCard} p-5`}>
          <div className="flex items-center justify-between text-[#fde047] mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#cde3d2]">
              Total Uang Masuk
            </span>
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#fde047]">{formatRp(totalUangMasuk)}</p>
          <p className="text-[11px] text-[#b7d3bd] mt-1">
            Kas {formatRp(totalKasPokokMasuk)} + Denda {formatRp(totalDendaMasuk)}
          </p>
        </div>

        <div className={`${glassCard} p-5`}>
          <div className="flex items-center justify-between text-emerald-300 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#cde3d2]">
              Target Kas Total
            </span>
            <Coins className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-[#fff8ea]">{formatRp(totalTargetKas)}</p>
          <p className="text-[11px] text-[#b7d3bd] mt-1">
            {koorCount} BPH/Koor (9 bln) · {anggotaCount} Anggota (8 bln)
          </p>
        </div>

        <div className={`${glassCard} p-5`}>
          <div className="flex items-center justify-between text-amber-300 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#cde3d2]">
              Menunggu Verifikasi
            </span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-amber-300">{pendingPayments.length}</p>
          <p className="text-[11px] text-[#b7d3bd] mt-1">
            {pendingPayments.length > 0 ? 'Klik tab Verifikasi Pembayaran' : 'Semua sudah dicek'}
          </p>
        </div>

        <div className={`${glassCard} p-5`}>
          <div className="flex items-center justify-between text-emerald-400 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#cde3d2]">
              Partisipasi Panitia
            </span>
            <Users className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-300">
            {paidPeopleCount} / {panitia.length}
          </p>
          <p className="text-[11px] text-[#b7d3bd] mt-1">
            Sisa target: {formatRp(sisaTargetKas)}
          </p>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'dashboard' as TabKey, label: 'Ringkasan & Target Divisi', icon: BarChart3 },
          {
            id: 'verifikasi' as TabKey,
            label: `Verifikasi Pembayaran (${pendingPayments.length} Pending)`,
            icon: CheckCircle2,
          },
          { id: 'rekap' as TabKey, label: `Rekap Panitia (${panitia.length})`, icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                active
                  ? 'bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#06180e] border-[#fde047] shadow-[0_0_18px_rgba(253,224,71,0.3)]'
                  : 'bg-[#05140c]/60 border-white/20 text-[#e6f2e8] hover:border-[#fde047]/60 hover:text-[#fde047]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD & TARGET DIVISI */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          {/* Overall Target Progress */}
          <div className={`${glassCard} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#fde047]">
                  Proyeksi &amp; Realisasi Uang Kas ISFEST 2027
                </h2>
                <p className="text-xs text-[#cde3d2]">
                  Perhitungan otomatis dari {panitia.length} panitia aktif ({koorCount} × 9 bln + {anggotaCount} × 8 bln)
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#164e2d]/80 border border-[#fde047]/45 text-xs font-black text-[#fde047]">
                {progressPersen}% Tercapai
              </span>
            </div>

            <div className="h-3 rounded-full bg-black/45 border border-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-[#f5b324] to-[#fde047] transition-all duration-500"
                style={{ width: `${progressPersen}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
                <span className="text-[#9dc0a6] block">Target Kas Keseluruhan</span>
                <strong className="text-base text-[#fff8ea]">{formatRp(totalTargetKas)}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
                <span className="text-[#9dc0a6] block">Kas Pokok Verified</span>
                <strong className="text-base text-emerald-300">{formatRp(totalKasPokokMasuk)}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
                <span className="text-[#9dc0a6] block">Total Denda Terkumpul</span>
                <strong className="text-base text-amber-300">{formatRp(totalDendaMasuk)}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#164e2d]/35 border border-[#fde047]/25 flex items-center justify-between">
                <span className="text-[#cde3d2] font-semibold">Total Seluruh Panitia</span>
                <strong className="text-base font-black text-[#fde047]">{panitia.length} orang</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#164e2d]/35 border border-emerald-400/25 flex items-center justify-between">
                <span className="text-[#cde3d2] font-semibold">Total Koor + BPH (9 bln)</span>
                <strong className="text-base font-black text-emerald-300">{koorCount} orang</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#164e2d]/35 border border-white/15 flex items-center justify-between">
                <span className="text-[#cde3d2] font-semibold">Total Anggota (8 bln)</span>
                <strong className="text-base font-black text-[#fff8ea]">{anggotaCount} orang</strong>
              </div>
            </div>
          </div>

          {/* Breakdown per Divisi */}
          <div className={`${glassCard} p-6 space-y-4`}>
            <h2 className="text-base font-bold text-[#fde047]">Target &amp; Realisasi per Divisi</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {divisionStats.map((d) => (
                <div
                  key={d.name}
                  className="rounded-xl border border-white/15 bg-black/35 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#fff8ea]">{d.name}</p>
                      <p className="text-[10px] text-[#9dc0a6]">
                        {d.fungsi} · {d.memberCount} panitia
                        {d.memberCount > 0 && ` (${d.koorDiv} Koor/BPH · ${d.anggotaDiv} Anggota)`}
                      </p>
                    </div>
                    <span className="text-xs font-black text-[#fde047]">{d.pct}%</span>
                  </div>

                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#fde047]"
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-[#cde3d2]">
                    <span>Masuk: {formatRp(d.collectedDiv + d.dendaDiv)}</span>
                    <span className="text-[#9dc0a6]">Target: {formatRp(d.targetDiv)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VERIFIKASI PEMBAYARAN */}
      {tab === 'verifikasi' && (
        <div className="space-y-4">
          <div className={`${glassCard} p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#9dc0a6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={verifSearch}
                onChange={(e) => {
                  setVerifSearch(e.target.value);
                  setVerifPage(1);
                }}
                placeholder="Cari nama, NIM, atau divisi..."
                className="w-full rounded-xl bg-[#04110a]/75 border border-white/15 pl-10 pr-4 py-2 text-xs text-[#fff8ea] placeholder-[#8fb599] focus:outline-none focus:border-[#fde047]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={verifBulan}
                onChange={(e) => {
                  setVerifBulan(e.target.value);
                  setVerifPage(1);
                }}
                className="rounded-xl bg-[#04110a]/75 border border-white/15 px-3 py-2 text-xs text-[#fff8ea]"
              >
                <option value="ALL">Semua Bulan</option>
                {months.map((m) => (
                  <option key={m.bulan} value={m.bulan}>
                    {formatMonth(m.bulan)}
                  </option>
                ))}
              </select>

              <select
                value={verifStatus}
                onChange={(e) => {
                  setVerifStatus(e.target.value as 'ALL' | 'pending' | 'verified' | 'rejected');
                  setVerifPage(1);
                }}
                className="rounded-xl bg-[#04110a]/75 border border-white/15 px-3 py-2 text-xs text-[#fff8ea]"
              >
                <option value="ALL">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className={`${glassCard} overflow-hidden`}>
            {pagedVerif.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#b7d3bd]">
                Tidak ada data pembayaran kas yang cocok.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-black/40 text-[11px] uppercase text-[#fde047]">
                    <tr>
                      <th className="px-5 py-3">Panitia</th>
                      <th className="px-5 py-3">Bulan</th>
                      <th className="px-5 py-3">Kas + Denda</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {pagedVerif.map((tx) => {
                      const person = panitiaByNim.get(tx.nim);
                      const firstMonth = tx.items[0]?.bulan;
                      const lastMonth = tx.items[tx.items.length - 1]?.bulan;
                      const monthLabel =
                        tx.items.length === 1
                          ? formatMonth(firstMonth)
                          : `${formatMonth(firstMonth)} – ${formatMonth(lastMonth)}`;
                      return (
                        <tr key={tx.key} className="hover:bg-white/[0.04]">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[#fff8ea]">{person?.nama || tx.nim}</p>
                            <p className="text-xs text-[#b7d3bd]">
                              <span className="font-mono">{tx.nim}</span> · {person?.divisi || '-'}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#e6f2e8]">
                            <span className="font-medium">{monthLabel}</span>
                            {tx.items.length > 1 && (
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-[#164e2d]/80 border border-[#fde047]/35 text-[10px] font-bold text-[#fde047]">
                                {tx.items.length} bln
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            <span className="font-bold text-[#fde047]">
                              {formatRp(tx.totalKas + tx.totalDenda)}
                            </span>
                            {tx.totalDenda > 0 && (
                              <span className="block text-[10px] text-amber-300">
                                (Kas {formatRp(tx.totalKas)} + Denda {formatRp(tx.totalDenda)})
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                tx.status === 'verified'
                                  ? 'bg-emerald-900/60 text-emerald-200 border-emerald-400/50'
                                  : tx.status === 'rejected'
                                    ? 'bg-red-900/60 text-red-200 border-red-400/50'
                                    : 'bg-amber-900/60 text-amber-200 border-amber-400/50'
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openVerifyModal(tx.items)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#164e2d] hover:bg-[#1e683d] border border-[#fde047]/35 text-[#fde047] text-xs font-bold cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{tx.status === 'pending' ? 'Cek & Verif' : 'Detail / Edit'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTx(tx.items)}
                              className="px-2.5 py-1.5 rounded-lg border border-red-400/35 text-red-300 hover:bg-red-950/40 text-xs cursor-pointer"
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

            {/* Pagination */}
            <PaginationBar
              page={safeVerifPage}
              totalPages={verifTotalPages}
              totalItems={filteredVerif.length}
              onChange={setVerifPage}
            />
          </div>
        </div>
      )}

      {/* TAB 3: REKAP PANITIA PER DIVISI (GUIDERS DI ATAS) */}
      {tab === 'rekap' && (
        <div className="space-y-4">
          <div className={`${glassCard} p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#9dc0a6] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rekapSearch}
                onChange={(e) => setRekapSearch(e.target.value)}
                placeholder="Cari nama atau NIM panitia..."
                className="w-full rounded-xl bg-[#04110a]/75 border border-white/15 pl-10 pr-4 py-2 text-xs text-[#fff8ea] placeholder-[#8fb599] focus:outline-none focus:border-[#fde047]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={rekapDivisi}
                onChange={(e) => setRekapDivisi(e.target.value)}
                className="rounded-xl bg-[#04110a]/75 border border-white/15 px-3 py-2 text-xs text-[#fff8ea]"
              >
                <option value="ALL">Semua Divisi</option>
                {orderedDivisionNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={rekapProgress}
                onChange={(e) =>
                  setRekapProgress(e.target.value as 'ALL' | 'belum' | 'cicil' | 'lunas')
                }
                className="rounded-xl bg-[#04110a]/75 border border-white/15 px-3 py-2 text-xs text-[#fff8ea]"
              >
                <option value="ALL">Semua Progress</option>
                <option value="lunas">Lunas</option>
                <option value="cicil">Sebagian</option>
                <option value="belum">Belum Bayar</option>
              </select>
            </div>
          </div>

          <div className={`${glassCard} overflow-hidden`}>
            <div className="px-5 py-3.5 border-b border-white/15 bg-black/35 flex flex-wrap items-center justify-between gap-3 text-xs text-[#cde3d2]">
              <span>
                Klik ikon <strong className="text-emerald-300">✓</strong>,{' '}
                <strong className="text-amber-300">⏳</strong>, atau{' '}
                <strong className="text-red-300">✕</strong> pada kolom bulan untuk melihat detail
                transaksi &amp; bukti transfer.
              </span>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#fff8ea] border border-white/15">
                  Total: {panitia.length} Panitia
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35">
                  {koorCount} Koor + BPH
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#fde047]/15 text-[#fde047] border border-[#fde047]/35">
                  {anggotaCount} Anggota
                </span>
              </div>
            </div>
            {groupedRekap.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#b7d3bd]">
                Tidak ada data panitia yang sesuai filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-black/60 text-[11px] uppercase tracking-wider text-[#fde047] sticky top-0 z-10 border-b border-white/15">
                    <tr>
                      <th className="px-4 py-4 w-12 text-center">No</th>
                      <th className="px-5 py-4 min-w-[230px]">Nama &amp; Jabatan</th>
                      {KAS_MATRIX_MONTHS.map((m) => (
                        <th key={m.key} className="px-3.5 py-4 text-center whitespace-nowrap">
                          {m.label}
                        </th>
                      ))}
                      <th className="px-5 py-4 text-right whitespace-nowrap">Total Terlambat</th>
                      <th className="px-5 py-4 text-right whitespace-nowrap">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      let globalNo = 0;
                      return groupedRekap.map((group) => (
                        <Fragment key={group.name}>
                          <tr className="bg-[#164e2d]/75 border-y border-[#fde047]/30">
                            <td
                              colSpan={3 + KAS_MATRIX_MONTHS.length + 1}
                              className="px-5 py-3 font-black text-xs tracking-wider text-[#fde047]"
                              style={{ fontFamily: 'Cinzel, serif' }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                  {group.name} {group.fungsi ? `(${group.fungsi})` : ''}
                                </span>
                                <span className="font-sans text-[11px] font-semibold text-[#cde3d2] bg-black/30 px-2.5 py-0.5 rounded-full border border-white/15">
                                  {group.members.length} panitia ({group.koorGroupCount} Koor/BPH ·{' '}
                                  {group.anggotaGroupCount} Anggota)
                                </span>
                              </div>
                            </td>
                          </tr>
                          {group.members.map((row) => {
                            globalNo += 1;
                            return (
                              <tr
                                key={row.id}
                                className="border-b border-white/10 even:bg-white/[0.02] hover:bg-white/[0.06] transition-colors"
                              >
                                <td className="px-4 py-4 text-center font-mono text-[#b7d3bd]">
                                  {globalNo}
                                </td>
                                <td className="px-5 py-4">
                                  <p className="text-sm font-bold text-[#fff8ea]">{row.nama}</p>
                                  <p className="text-[11px] text-[#9dc0a6] mt-0.5">
                                    <span className="text-[#fde047]/90 font-semibold">{row.jabatan}</span> ·{' '}
                                    <span className="font-mono">{row.nim}</span>
                                  </p>
                                </td>
                                {KAS_MATRIX_MONTHS.map((m) => {
                                  if (m.key === '2027-02-01' && !row.isNineMonths) {
                                    return (
                                      <td
                                        key={m.key}
                                        className="px-3.5 py-4 text-center text-white/25 text-sm"
                                        title="Anggota mulai Maret"
                                      >
                                        —
                                      </td>
                                    );
                                  }
                                  const pay = row.byMonth.get(m.key);
                                  if (!pay) {
                                    return (
                                      <td key={m.key} className="px-3.5 py-4 text-center text-white/25">
                                        ·
                                      </td>
                                    );
                                  }
                                  if (pay.status === 'verified') {
                                    const denda = Number(pay.nominal_denda ?? 0);
                                    const kasVal = Number(pay.nominal_kas ?? KAS_NOMINAL_PER_BULAN);
                                    return (
                                      <td key={m.key} className="px-3.5 py-4 text-center">
                                        <button
                                          type="button"
                                          onClick={() => openVerifyModal(pay)}
                                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/25 border border-emerald-400/60 text-emerald-300 text-xs font-black cursor-pointer hover:scale-110 hover:ring-2 hover:ring-emerald-400/50 transition-all"
                                          title={`Lunas (${formatRp(kasVal + denda)}) · Klik untuk lihat transaksi`}
                                        >
                                          ✓
                                        </button>
                                        {denda > 0 && (
                                          <span className="block text-[10px] text-amber-300 font-mono mt-1">
                                            +{denda / 1000}k
                                          </span>
                                        )}
                                      </td>
                                    );
                                  }
                                  if (pay.status === 'pending') {
                                    return (
                                      <td key={m.key} className="px-3.5 py-4 text-center">
                                        <button
                                          type="button"
                                          onClick={() => openVerifyModal(pay)}
                                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/25 border border-amber-400/60 text-amber-200 text-xs font-bold cursor-pointer hover:scale-110 transition-transform"
                                          title="Menunggu verifikasi BPH (klik untuk lihat transaksi)"
                                        >
                                          ⏳
                                        </button>
                                      </td>
                                    );
                                  }
                                  return (
                                    <td key={m.key} className="px-3.5 py-4 text-center">
                                      <button
                                        type="button"
                                        onClick={() => openVerifyModal(pay)}
                                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-red-500/20 border border-red-400/50 text-red-300 text-xs font-bold cursor-pointer hover:scale-110 transition-transform"
                                        title="Ditolak (klik untuk lihat detail transaksi)"
                                      >
                                        ✕
                                      </button>
                                    </td>
                                  );
                                })}
                                <td className="px-5 py-4 text-right font-mono text-amber-300 whitespace-nowrap">
                                  {row.paidDenda > 0 ? formatRp(row.paidDenda) : '-'}
                                </td>
                                <td className="px-5 py-4 text-right whitespace-nowrap">
                                  <p className="font-mono text-sm font-bold text-[#fde047]">
                                    {formatRp(row.grandTotal)}
                                  </p>
                                  <p className="text-[10px] text-[#9dc0a6] mt-0.5">
                                    {row.verifiedCount}/{row.target.totalBulan} bln
                                  </p>
                                </td>
                              </tr>
                            );
                          })}
                        </Fragment>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VERIFY & INPUT ACTUAL DENDA MODAL */}
      {selectedTx && selectedTx.length > 0 && (() => {
        const primary = selectedTx[0];
        const last = selectedTx[selectedTx.length - 1];
        const hasPending = selectedTx.some((i) => i.status === 'pending');
        const allVerified = selectedTx.every((i) => i.status === 'verified');
        const modalStatus = hasPending ? 'pending' : allVerified ? 'verified' : 'rejected';
        const rangeLabel =
          selectedTx.length === 1
            ? formatMonth(primary.bulan)
            : `${formatMonth(primary.bulan)} – ${formatMonth(last.bulan)} (${selectedTx.length} bulan)`;
        return (
        <div
          onClick={() => setSelectedTx(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#071a10] border border-[#fde047]/50 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-black text-[#fde047]" style={{ fontFamily: 'Cinzel, serif' }}>
                    Detail &amp; Verifikasi Kas
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      modalStatus === 'verified'
                        ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                        : modalStatus === 'rejected'
                          ? 'bg-red-500/25 text-red-300 border border-red-400/40'
                          : 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                    }`}
                  >
                    {modalStatus}
                  </span>
                </div>
                <p className="text-xs text-[#cde3d2]">
                  {panitiaByNim.get(primary.nim)?.nama || primary.nim} · {rangeLabel}
                </p>
                <p className="text-[11px] text-[#9dc0a6]">
                  Dikirim:{' '}
                  {new Date(primary.created_at).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                  {primary.verified_at &&
                    ` · Diverifikasi: ${new Date(primary.verified_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}`}
                </p>
                {selectedTx.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedTx.map((mItem) => (
                      <span
                        key={mItem.id}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          mItem.status === 'verified'
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : mItem.status === 'rejected'
                              ? 'bg-red-500/20 border-red-400/40 text-red-200'
                              : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        }`}
                      >
                        {formatMonth(mItem.bulan)} ({mItem.status})
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="p-1.5 rounded-lg text-[#cde3d2] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Proof Image */}
            {primary.bukti_transfer_url.startsWith('http') && (
              <div className="rounded-xl overflow-hidden bg-black/55 border border-white/15 flex items-center justify-center max-h-[45vh]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getProxyUrl(primary.bukti_transfer_url)}
                  alt="Bukti Transfer Kas"
                  className="max-h-[45vh] w-auto object-contain"
                />
              </div>
            )}

            {/* BPH Manual Input for Actual Kas & Denda (supports keringanan) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#e6f2e8]">
                  Nominal Kas Aktual (Rp)
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={editKas}
                  onChange={(e) => setEditKas(e.target.value)}
                  className="w-full rounded-xl bg-[#04110a] border border-[#d49b28]/45 px-3.5 py-2.5 text-sm font-mono text-[#fff8ea] focus:outline-none focus:border-[#fde047]"
                />
              </label>

              <label className="block space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#e6f2e8]">
                  Denda Telat Aktual (Rp · bisa 0 jika keringanan)
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={editDenda}
                  onChange={(e) => setEditDenda(e.target.value)}
                  className="w-full rounded-xl bg-[#04110a] border border-[#d49b28]/45 px-3.5 py-2.5 text-sm font-mono text-amber-300 focus:outline-none focus:border-[#fde047]"
                />
              </label>
            </div>

            <div className="px-4 py-3 rounded-xl bg-black/40 border border-white/15 flex items-center justify-between text-xs">
              <span className="text-[#cde3d2]">Total Diterima Sesuai Mutasi Rekening:</span>
              <strong className="text-base text-[#fde047]">
                {formatRp(Number(editKas || 0) + Number(editDenda || 0))}
              </strong>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={savingVerif}
                onClick={() => submitVerify('rejected')}
                className="px-4 py-2.5 rounded-xl border border-red-400/50 text-red-200 hover:bg-red-950/50 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                ✕ Tolak Bukti
              </button>
              <button
                type="button"
                disabled={savingVerif}
                onClick={() => submitVerify('verified')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#06180e] text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {savingVerif ? 'Menyimpan...' : '✓ Verifikasi & Simpan Nominal'}
              </button>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}

function PaginationBar({
  page,
  totalPages,
  totalItems,
  onChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onChange: (p: number) => void;
}) {
  return (
    <div className="px-5 py-3 border-t border-white/10 bg-black/25 flex items-center justify-between text-xs text-[#cde3d2]">
      <span>
        Halaman {page} dari {totalPages} · Total {totalItems} data
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="p-1.5 rounded-lg border border-white/15 bg-black/30 hover:border-[#fde047]/60 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="p-1.5 rounded-lg border border-white/15 bg-black/30 hover:border-[#fde047]/60 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
