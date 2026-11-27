import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import AdminLogoutButton from '@/components/AdminLogoutButton';
import AdminPanitiaClient from '@/components/AdminPanitiaClient';

export default async function AdminPanitiaPage() {
  const session = await getSession();
  if (!session || session.role === 'funding_anggota') {
    redirect('/admin');
  }

  return (
    <div className="min-h-screen bg-[#081c12] text-[#f4ede0] font-sans">
      <header className="border-b border-[#2a6e3f]/50 bg-[#0a2317]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="px-3 py-1.5 rounded-lg border border-[#2a6e3f] hover:border-[#d49b28]/60 text-xs text-[#a0b8a0] hover:text-[#f5b324] transition-colors"
            >
              ← Basecamp
            </a>
            <div>
              <h1 className="text-lg font-black tracking-widest text-[#f5b324]" style={{ fontFamily: 'Cinzel, serif' }}>
                DIVISI &amp; PANITIA
              </h1>
              <p className="text-xs text-[#a0b8a0]">Struktur divisi &amp; daftar panitia aktif ISFEST 2027</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-[#d49b28] font-mono">@{session.username}</span>
            <AdminLogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <AdminPanitiaClient />
      </main>
    </div>
  );
}
