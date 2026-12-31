'use client';

import React, { useState } from 'react';
import type { LoTeam } from '@/app/admin/(protected)/loxregis/types';
import { InfoRow } from './SharedUI';

export default function InfoCard({
  team,
  formattedDate,
  saving,
  onSavePassword,
}: {
  team: LoTeam;
  formattedDate: string;
  saving: boolean;
  onSavePassword: (newPassword: string) => Promise<string | null>;
}) {
  const [copiedField, setCopiedField] = useState<'username' | 'password' | null>(null);
  const [editingPassword, setEditingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState(team.team_password_plain || '');
  const [pwError, setPwError] = useState('');

  function copyValue(text: string, field: 'username' | 'password') {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPwError('');
    const err = await onSavePassword(newPassword);
    if (err) {
      setPwError(err);
      return;
    }
    setEditingPassword(false);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-xl">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7]">Info Tim</h2>
        <div className="divide-y divide-white/10 text-xs sm:text-sm">
          <InfoRow label="LOMBA" value={team.jenis_lomba} />
          <InfoRow label="JENJANG" value={team.jenjang || '-'} />
          <InfoRow label="DOMISILI" value={team.domisili_tim || '-'} />
          <InfoRow label="TANGGAL DAFTAR" value={formattedDate} />
        </div>
      </div>

      <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7]">Akun Tim</h2>
          <button
            type="button"
            onClick={() => {
              setEditingPassword((p) => !p);
              setPwError('');
            }}
            className="px-3 py-1 rounded-lg bg-[#05140c]/80 border border-white/20 hover:border-[#fde047] text-[11px] font-bold text-[#f4ede0] cursor-pointer"
          >
            {editingPassword ? 'Batal' : 'Edit'}
          </button>
        </div>

        <div className="rounded-xl bg-[#05140c]/75 border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase text-[#c2dec7]/75">Username</p>
            <p className="text-sm font-mono font-bold text-[#fde047]">{team.team_name.toLowerCase()}</p>
          </div>
          <button
            type="button"
            onClick={() => copyValue(team.team_name.toLowerCase(), 'username')}
            className="px-3 py-1.5 rounded-lg bg-[#081c12] border border-white/20 hover:border-[#fde047] text-xs font-bold text-[#f4ede0] cursor-pointer"
          >
            {copiedField === 'username' ? 'Copied!' : 'Copy'}
          </button>
        </div>

        {editingPassword ? (
          <form onSubmit={handleSubmit} className="rounded-xl bg-[#05140c]/75 border border-[#fde047]/35 p-3 space-y-2">
            <label className="text-[10px] uppercase text-[#fde047] font-bold block">
              Set / Reset Password Baru
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="flex-1 rounded-lg bg-[#081c12] border border-white/20 px-3 py-1.5 text-xs font-mono text-[#f4ede0]"
              />
              <button
                type="submit"
                disabled={saving}
                className="px-3.5 py-1.5 rounded-lg bg-[#fde047] text-[#081c12] text-xs font-black uppercase cursor-pointer"
              >
                Simpan
              </button>
            </div>
            {pwError && <p className="text-[11px] text-red-300">{pwError}</p>}
          </form>
        ) : (
          <div className="rounded-xl bg-[#05140c]/75 border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase text-[#c2dec7]/75">Password</p>
              <p className="text-sm font-mono font-bold text-[#f4ede0]">
                {team.team_password_plain || 'Belum tercatat (klik Edit untuk set ulang)'}
              </p>
            </div>
            {team.team_password_plain && (
              <button
                type="button"
                onClick={() => copyValue(team.team_password_plain || '', 'password')}
                className="px-3 py-1.5 rounded-lg bg-[#081c12] border border-white/20 hover:border-[#fde047] text-xs font-bold text-[#f4ede0] cursor-pointer"
              >
                {copiedField === 'password' ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
