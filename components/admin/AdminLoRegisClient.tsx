'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ExpeditionLoader from '@/components/layout/ExpeditionLoader';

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
    return <ExpeditionLoader />;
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
      className="rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/35 hover:bg-[#05140c]/55 backdrop-blur-md hover:border-[#fde047]/60 p-5 transition-all block shadow-xl"
    >
      <p className="text-xs text-[#e6f2e8]/85 uppercase">{label}</p>
      <p className="text-3xl font-black text-[#fde047] mt-1">{value}</p>
      <span className="text-[11px] text-[#fde047]/90 font-semibold mt-2 inline-block">Buka panel →</span>
    </Link>
  );
}
