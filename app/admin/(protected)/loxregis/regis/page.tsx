import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import RegisDashboardClient from '@/app/admin/(protected)/loxregis/regis/components/RegisDashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard Registrasi',
};

export default async function AdminRegisDashboardPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return <RegisDashboardClient />;
}
