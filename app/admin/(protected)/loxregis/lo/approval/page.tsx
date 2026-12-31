import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import LoApprovalClient from '@/app/admin/(protected)/loxregis/lo/approval/components/LoApprovalClient';

export const metadata: Metadata = {
  title: 'Approval Edit LO',
};

export default async function AdminLoApprovalPage() {
  const session = await getSession();
  if (!session || !['bph', 'lo'].includes(session.role)) {
    redirect('/admin');
  }

  return <LoApprovalClient />;
}
