import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import RegisPesertaClient from '@/app/admin/(protected)/loxregis/regis/peserta/components/RegisPesertaClient';

export const metadata: Metadata = {
  title: 'Semua Pendaftar',
};

export default async function AdminRegisPesertaPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return <RegisPesertaClient />;
}
