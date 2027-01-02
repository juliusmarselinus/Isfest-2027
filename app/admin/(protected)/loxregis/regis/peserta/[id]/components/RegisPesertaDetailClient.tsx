'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import InfoCard from '@/app/admin/(protected)/loxregis/regis/peserta/[id]/components/InfoCard';
import MemberList from '@/app/admin/(protected)/loxregis/regis/peserta/[id]/components/MemberList';
import { ProofPreviewCard } from '@/app/admin/(protected)/loxregis/regis/peserta/[id]/components/SharedUI';
import type { LoTeam, LoTeamMember } from '@/lib/loxregis-types';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

export default function RegisPesertaDetailClient({
  teamId,
  category,
}: {
  teamId: string;
  category: 'akademik' | 'nonakademik';
}) {
  const router = useRouter();
  const [team, setTeam] = useState<LoTeam | null>(null);
  const [members, setMembers] = useState<LoTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/loxregis/teams', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setError(data.error || 'Gagal memuat detail tim');
        return;
      }
      const found = (data.teams || []).find(
        (t: LoTeam) => t.id === teamId && t.category === category
      );
      if (!found) {
        if (!silent) setError('Data tim tidak ditemukan');
        return;
      }
      setTeam(found);
      setMembers(
        (data.members || []).filter(
          (m: LoTeamMember) => m.team_id === teamId && m.category === category
        )
      );
    } catch {
      if (!silent) setError('Gagal menghubungi server');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [teamId, category]);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeSync(() => load(true), {
    topic: 'teams',
    intervalMs: 5000,
  });

  async function handlePayment(payment_status: 'verified' | 'rejected' | 'pending') {
    if (!team) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/loxregis/teams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'payment',
          id: team.id,
          category: team.category,
          payment_status,
        }),
      });
      if (res.ok) {
        setTeam((prev) => (prev ? { ...prev, payment_status } : null));
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePassword(newPassword: string): Promise<string | null> {
    if (!team) return 'Tim tidak ditemukan';
    setSaving(true);
    try {
      const res = await fetch('/api/admin/loxregis/teams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_password',
          id: team.id,
          category: team.category,
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return data.error || 'Gagal memperbarui password';
      }
      setTeam((prev) => (prev ? { ...prev, team_password_plain: newPassword } : null));
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!team) return;
    if (!confirm(`Hapus permanen tim "${team.team_name}" beserta akun dan seluruh anggotanya?`)) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/loxregis/teams?id=${encodeURIComponent(team.id)}&category=${encodeURIComponent(team.category)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        router.push('/admin/loxregis/regis/peserta');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <ExpeditionLoader />;
  if (error || !team) {
    return (
      <div className="space-y-4">
        <Link href="/admin/loxregis/regis/peserta" className="text-xs text-[#fde047] hover:underline">
          ← Semua Pendaftar
        </Link>
        <div className="p-6 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200">
          ⚠️ {error || 'Tim tidak ditemukan'}
        </div>
      </div>
    );
  }

  const formattedDate = new Date(team.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const paymentProxyUrl = team.bukti_transfer_url
    ? `/api/admin/bph/file?url=${encodeURIComponent(team.bukti_transfer_url)}`
    : null;
  const followProxyUrl = team.bukti_follow_url
    ? `/api/admin/bph/file?url=${encodeURIComponent(team.bukti_follow_url)}`
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/loxregis/regis/peserta"
            className="inline-block text-xs font-semibold text-[#c2dec7] hover:text-[#fde047]"
          >
            ← Semua Pendaftar
          </Link>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6ee7b7] font-bold">Detail Tim</p>
          <h1
            className="text-2xl sm:text-4xl font-black tracking-wider text-[#fff8ea] uppercase"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            {team.team_name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="px-3 py-1 rounded-full bg-[#164e2d]/70 border border-[#34d399]/35 text-xs font-bold text-[#86efac]">
              {team.jenis_lomba}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                team.payment_status === 'verified'
                  ? 'bg-emerald-900/50 border-emerald-500/40 text-emerald-300'
                  : team.payment_status === 'rejected'
                    ? 'bg-red-900/50 border-red-500/40 text-red-300'
                    : 'bg-amber-900/50 border-amber-500/40 text-amber-300'
              }`}
            >
              {team.payment_status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {team.payment_status !== 'verified' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handlePayment('verified')}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              ✓ Verifikasi Pembayaran
            </button>
          )}
          {team.payment_status === 'pending' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handlePayment('rejected')}
              className="px-4 py-2 rounded-xl border border-amber-500/50 text-amber-300 hover:bg-amber-950/50 text-xs font-bold cursor-pointer"
            >
              Tolak
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleDelete}
            className="px-4 py-2 rounded-xl bg-red-950/75 hover:bg-red-900 border border-red-500/45 text-red-200 text-xs font-bold cursor-pointer"
          >
            ✕ Hapus Tim
          </button>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <InfoCard team={team} formattedDate={formattedDate} saving={saving} onSavePassword={handleSavePassword} />
        <MemberList members={members} category={category} />
      </div>

      {/* Bottom 2-column Grid: Bukti Pembayaran & Bukti Follow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ProofPreviewCard
          title="Bukti Pembayaran"
          proxyUrl={paymentProxyUrl}
          alt={`Bukti pembayaran ${team.team_name}`}
          emptyText="Belum ada bukti pembayaran yang diunggah."
          missingText="File bukti pembayaran tidak ditemukan di storage."
          allowPdf
        />
        <ProofPreviewCard
          title="Bukti Follow"
          proxyUrl={followProxyUrl}
          alt={`Bukti follow ${team.team_name}`}
          emptyText="Belum ada bukti follow IG yang diunggah."
          missingText="File bukti follow tidak ditemukan di storage."
        />
      </div>
    </div>
  );
}
