'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

const ROLE_LABELS: Record<string, string> = {
  bph: 'BPH – Guiders',
  lo: 'LO & Regis – Companion',
  akademik: 'Akademik – Wayfinders',
  nonakademik: 'Non-Akademik – Campfire',
  sponsorfunding: 'Sponsor & Funding – Fundraisers',
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login gagal');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#081c12] flex items-center justify-center p-4 font-sans">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#164e2d]/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#2a6e3f]/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#d49b28] to-[#f5b324] mb-4 shadow-lg shadow-[#d49b28]/30">
            <span className="text-2xl">🧭</span>
          </div>
          <h1
            className="text-3xl font-black tracking-widest text-[#f5b324] mb-1"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            ISFEST 2027
          </h1>
          <p className="text-[#a0b8a0] text-sm tracking-wider">PORTAL PANITIA — THE GREAT DIGITAL EXPEDITION</p>
        </div>

        {/* Card */}
        <div className="bg-[#0a2317]/80 backdrop-blur border border-[#d49b28]/40 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-[#f4ede0] mb-6 text-center">Masuk ke Dashboard</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-[#d49b28] tracking-widest uppercase mb-2">
                Username Divisi
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="mis: bph, acara, lo ..."
                required
                autoComplete="username"
                className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-4 py-3 text-[#f4ede0] placeholder-[#4a7a5a] focus:outline-none focus:border-[#d49b28] focus:ring-1 focus:ring-[#d49b28]/50 transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-[#d49b28] tracking-widest uppercase mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-4 py-3 text-[#f4ede0] placeholder-[#4a7a5a] focus:outline-none focus:border-[#d49b28] focus:ring-1 focus:ring-[#d49b28]/50 transition-all"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-900/30 border border-red-500/40 rounded-xl px-4 py-3 text-red-300 text-sm text-center">
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] font-bold tracking-widest text-sm uppercase hover:from-[#f5b324] hover:to-[#d49b28] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#d49b28]/20"
            >
              {loading ? 'Memverifikasi...' : 'Masuk ke Basecamp 🏕️'}
            </button>
          </form>

          {/* Divisi hint */}
          <details className="mt-6">
            <summary className="text-[#4a7a5a] text-xs cursor-pointer hover:text-[#d49b28] transition-colors text-center">
              Lihat daftar divisi & username
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-1">
              {Object.entries(ROLE_LABELS).map(([key, label]) => (
                <div key={key} className="flex items-center gap-2 text-xs text-[#a0b8a0] px-2 py-1 rounded-lg hover:bg-[#164e2d]/30">
                  <span className="font-mono text-[#d49b28] w-20 shrink-0">{key}</span>
                  <span>→ {label}</span>
                </div>
              ))}
            </div>
          </details>
        </div>

        <p className="text-center text-[#4a7a5a] text-xs mt-6">
          ISFEST 2027 · HIMSI UMN · Panitia Only
        </p>
      </div>
    </div>
  );
}
