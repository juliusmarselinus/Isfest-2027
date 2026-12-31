import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import RegisPesertaDetailClient from '@/app/admin/(protected)/loxregis/regis/peserta/[id]/components/RegisPesertaDetailClient';

export const metadata: Metadata = {
  title: 'Detail Tim Pendaftar',
};

export default async function AdminRegisPesertaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  const { id } = await params;
  const sp = await searchParams;
  const category = sp.category === 'nonakademik' ? 'nonakademik' : 'akademik';

  return <RegisPesertaDetailClient teamId={id} category={category} />;
}
