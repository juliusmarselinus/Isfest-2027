'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="px-4 py-2 rounded-xl border border-[#2a6e3f] hover:border-red-500/50 hover:bg-red-900/20 text-[#a0b8a0] hover:text-red-300 text-sm font-medium transition-all duration-200 disabled:opacity-50"
    >
      {loading ? '...' : 'Keluar'}
    </button>
  );
}
