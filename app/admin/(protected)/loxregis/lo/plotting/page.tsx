import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import LoPlottingClient from '@/app/admin/(protected)/loxregis/lo/plotting/components/LoPlottingClient';

export const metadata: Metadata = {
  title: 'Plotting Anggota LO',
};

export default async function AdminLoPlottingPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return <LoPlottingClient />;
}
