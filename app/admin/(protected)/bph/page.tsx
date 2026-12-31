import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import BphDashboardClient from '@/app/admin/(protected)/bph/components/BphDashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard BPH',
};

export default async function AdminBphPage() {
  const session = await getSession();
  if (!session || session.role !== 'bph') {
    redirect('/admin');
  }

  return <BphDashboardClient />;
}
