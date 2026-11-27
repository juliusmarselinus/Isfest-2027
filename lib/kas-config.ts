export const KAS_NOMINAL_PER_BULAN = 25_000;

export const KAS_DURASI_BULAN = {
  koor: 9, // Koordinator & BPH / Pengurus Inti
  anggota: 8, // Anggota divisi
} as const;

const JABATAN_9_BULAN = new Set([
  'Supervisi',
  'Ketua',
  'Wakil',
  'Sekretaris',
  'Bendahara',
  'Koordinator',
]);

export function getKasTargetByJabatan(jabatan: string) {
  const isKoorOrPengurus = JABATAN_9_BULAN.has(jabatan);
  const totalBulan = isKoorOrPengurus ? KAS_DURASI_BULAN.koor : KAS_DURASI_BULAN.anggota;
  return {
    kategori: isKoorOrPengurus ? 'Koordinator / Pengurus' : 'Anggota',
    totalBulan,
    nominalPerBulan: KAS_NOMINAL_PER_BULAN,
    totalTarget: totalBulan * KAS_NOMINAL_PER_BULAN,
  };
}
