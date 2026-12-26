'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface LoRegisOverview {
  akademikTeams: number;
  nonAkademikTeams: number;
  oprecApplicants: number;
  activePanitia: number;
}

export default function AdminLoRegisClient() {
  const [data, setData] = useState<LoRegisOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/loxregis/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-[#a0b8a0] animate-pulse">Memuat ringkasan LO x Regis...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tim Akademik" value={data?.akademikTeams ?? 0} href="/admin/aka" />
        <StatCard label="Tim Non-Akademik" value={data?.nonAkademikTeams ?? 0} href="/admin/nonaka" />
        <StatCard label="Pendaftar Oprec" value={data?.oprecApplicants ?? 0} href="/admin/bph/oprec" />
        <StatCard label="Panitia Aktif" value={data?.activePanitia ?? 0} href="/admin/bph/panitia" />
      </div>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="bg-[#0a2317]/75 hover:bg-[#0e3320]/90 border border-[#2a6e3f] hover:border-[#d49b28]/60 rounded-2xl p-5 transition-all block"
    >
      <p className="text-xs text-[#a0b8a0] uppercase">{label}</p>
      <p className="text-3xl font-black text-[#fde047] mt-1">{value}</p>
      <span className="text-[11px] text-[#d49b28] mt-2 inline-block">Buka panel →</span>
    </Link>
  );
}
