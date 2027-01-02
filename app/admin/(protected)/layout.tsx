import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminSidebar from '@/app/components/admin/AdminSidebar';
import Navbar from '@/app/components/layout/Navbar';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  if (session.role === 'peserta') {
    redirect('/peserta');
  }

  if (session.role === 'oprec' || session.role === 'funding_anggota') {
    const bgImage =
      session.role === 'oprec' ? '/assets/adventure/oprec-bg.webp' : '/assets/admin/jungle-lanterns.webp';
    return (
      <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
          <div
            className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${bgImage})` }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,12,8,0.52) 0%, rgba(4,12,8,0.34) 45%, rgba(4,12,8,0.68) 100%)',
            }}
          />
        </div>
        <Navbar />
        <main className="relative flex-1 pt-28 sm:pt-32 pb-12 px-4 sm:px-6 max-w-6xl mx-auto w-full">
          {children}
        </main>
      </div>
    );
  }

  return (
    <AdminSidebar username={session.username} role={session.role}>
      {children}
    </AdminSidebar>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ExpeditionLoader />}>
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
