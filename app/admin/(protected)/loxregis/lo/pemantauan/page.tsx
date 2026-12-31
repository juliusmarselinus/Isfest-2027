import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import LoPemantauanClient from '@/app/admin/(protected)/loxregis/lo/pemantauan/components/LoPemantauanClient';

export const metadata: Metadata = {
  title: 'Pemantauan LO',
};

export default async function AdminLoPemantauanPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return <LoPemantauanClient />;
}
