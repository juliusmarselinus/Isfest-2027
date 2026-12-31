import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import LoAnggotaClient from '@/app/admin/(protected)/loxregis/lo/anggota/components/LoAnggotaClient';

export const metadata: Metadata = {
  title: 'Lihat Anggota',
};

export default async function AdminLoAnggotaPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo', 'lo_anggota'].includes(session.role)) {
    redirect('/admin');
  }

  return <LoAnggotaClient />;
}
