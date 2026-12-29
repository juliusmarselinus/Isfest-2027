import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminSidebar from '@/components/admin/AdminSidebar';

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  if (session.role === 'peserta') {
    redirect('/peserta');
  }

  return (
    <AdminSidebar username={session.username} role={session.role}>
      {children}
    </AdminSidebar>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#06150d] flex animate-pulse">
          <div className="hidden lg:block w-64 border-r border-white/10 bg-[#081c12] p-5 space-y-4">
            <div className="w-36 h-8 rounded-lg bg-[#164e2d]/70" />
            <div className="space-y-2.5 pt-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 rounded-xl bg-[#0f2c1f]" />
              ))}
            </div>
          </div>
          <div className="flex-1 p-6 sm:p-10 space-y-6">
            <div className="w-56 h-8 rounded-xl bg-[#0f2c1f]" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 rounded-2xl bg-[#0f2c1f]" />
              ))}
            </div>
            <div className="h-64 rounded-2xl bg-[#0f2c1f]/80" />
          </div>
        </div>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
