import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export default async function AdminLoIndexPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (session.role === 'lo_anggota') {
    redirect('/admin/loxregis/lo/anggota');
  }
  if (!['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  redirect('/admin/loxregis/lo/pemantauan');
}
