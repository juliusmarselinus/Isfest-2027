'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AkaCompKey, AkaResourceConfig, AkaResourcesBundle } from '@/lib/aka-resources';

function toLocalInputValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

export default function AkaResourcesManager() {
  const [bundle, setBundle] = useState<AkaResourcesBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingComp, setSavingComp] = useState<AkaCompKey | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/aka/resources', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.resources) {
        setBundle(data.resources);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateField(comp: AkaCompKey, field: keyof AkaResourceConfig, value: string | null) {
    setBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [comp]: {
          ...prev[comp],
          [field]: value,
        },
      };
    });
  }

  async function handleSave(comp: AkaCompKey) {
    if (!bundle) return;
    setSavingComp(comp);
    try {
      const res = await fetch('/api/admin/aka/resources', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comp, config: bundle[comp] }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal menyimpan pengaturan berkas');
        return;
      }
      showToast('success', `Pengaturan ${comp === 'uiux' ? 'UI/UX' : 'Data Competition'} berhasil disimpan!`);
    } finally {
      setSavingComp(null);
    }
  }

  async function handleUploadFile(
    comp: AkaCompKey,
    field: keyof AkaResourceConfig,
    file: File | null
  ) {
    if (!file) return;
    const key = `${comp}-${field}`;
    setUploadingKey(key);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('comp', comp);
      form.append('field', field);

      const res = await fetch('/api/admin/aka/resources', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Gagal mengunggah file');
        return;
      }
      updateField(comp, field, data.url);
      showToast('success', 'File berhasil diunggah! Klik Simpan Pengaturan untuk menerapkannya.');
    } finally {
      setUploadingKey(null);
    }
  }

  if (loading || !bundle) {
    return (
      <div className="p-6 rounded-2xl bg-[#04120a]/35 border border-white/20 text-xs text-[#c2dec7]">
        Memuat pengaturan soal &amp; rubrik PDF...
      </div>
    );
  }

  const comps: Array<{ key: AkaCompKey; title: string; hasDataset: boolean }> = [
    { key: 'uiux', title: 'UI/UX Competition', hasDataset: false },
    { key: 'datcom', title: 'Data Competition', hasDataset: true },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-xs font-bold shadow-2xl border backdrop-blur-md ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
              : 'bg-red-950/90 border-red-400/50 text-red-200'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {comps.map(({ key, title, hasDataset }) => {
          const cfg = bundle[key];
          const fields: Array<{
            field: keyof AkaResourceConfig;
            label: string;
            accept: string;
          }> = [
            { field: 'guidebook_url', label: 'Guidebook (PDF / Link)', accept: '.pdf' },
            { field: 'rubrik_pdf_url', label: 'Rubrik Penilaian (PDF)', accept: '.pdf' },
            { field: 'soal_pdf_url', label: key === 'uiux' ? 'Studi Kasus / Soal (PDF)' : 'Soal & Brief (PDF)', accept: '.pdf' },
            ...(hasDataset
              ? [{ field: 'dataset_url' as keyof AkaResourceConfig, label: 'Dataset (ZIP / CSV / Drive Link)', accept: '.zip,.csv,.pdf' }]
              : []),
          ];

          return (
            <div
              key={key}
              className="bg-[#04120a]/45 backdrop-blur-md border border-[#d49b28]/45 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="border-b border-white/15 pb-3">
                <h3 className="text-base font-black text-[#fde047] uppercase tracking-wider">{title}</h3>
                <p className="text-xs text-[#c2dec7] mt-0.5">
                  Atur jadwal rilis soal/dataset/rubrik PDF dan unggah file atau tempel tautan.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase text-[#f4ede0] block">
                  Jadwal Rilis Soal, Dataset &amp; Rubrik PDF
                </label>
                <input
                  type="datetime-local"
                  value={toLocalInputValue(cfg.unlock_at)}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateField(key, 'unlock_at', val ? new Date(val).toISOString() : null);
                  }}
                  className="w-full bg-[#05140c]/80 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-[#f4ede0]"
                />
                <p className="text-[11px] text-[#c2dec7]/75">
                  Sebelum tanggal &amp; jam ini, berkas Soal, Rubrik PDF, dan Dataset terkunci otomatis di Portal Peserta.
                </p>
              </div>

              <div className="space-y-3">
                {fields.map(({ field, label, accept }) => {
                  const val = (cfg[field] as string | null) || '';
                  const isUploading = uploadingKey === `${key}-${field}`;
                  return (
                    <div key={field} className="space-y-1">
                      <label className="text-xs font-semibold text-[#d49b28] block">{label}</label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="url"
                          value={val}
                          onChange={(e) => updateField(key, field, e.target.value || null)}
                          placeholder="Tempel link URL atau unggah file →"
                          className="flex-1 min-w-[180px] bg-[#05140c]/80 border border-white/20 rounded-xl px-3 py-2 text-xs text-[#f4ede0]"
                        />
                        <label className="px-3 py-2 rounded-xl bg-[#164e2d] hover:bg-[#1e683d] text-[#fde047] text-xs font-bold cursor-pointer whitespace-nowrap">
                          {isUploading ? 'Mengunggah...' : 'Upload File'}
                          <input
                            type="file"
                            accept={accept}
                            disabled={isUploading}
                            className="hidden"
                            onChange={(e) => handleUploadFile(key, field, e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={savingComp === key}
                onClick={() => handleSave(key)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:brightness-105 text-[#081c12] font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {savingComp === key ? 'Menyimpan...' : `Simpan Pengaturan ${title}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
