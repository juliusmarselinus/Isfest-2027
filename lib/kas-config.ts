export const KAS_NOMINAL_PER_BULAN = 25_000;
export const KAS_KODE_UNIK = 1; // Kode unik 001 (Rp 1) per 1x transaksi
export const KAS_DEADLINE_DAY = 25;
export const KAS_DENDA_PER_HARI = 2_000;
export const KAS_DENDA_MAKS_PER_BULAN = 20_000;

export const KAS_DURASI_BULAN = {
  koor: 9, // BPH & Koordinator: Feb - Okt 2027
  anggota: 8, // Anggota panitia: Mar - Okt 2027
} as const;

const JABATAN_9_BULAN = new Set([
  'Supervisi',
  'Ketua',
  'Wakil',
  'Sekretaris',
  'Bendahara',
  'Koordinator',
]);

export function isKoorOrBph(jabatan: string): boolean {
  return JABATAN_9_BULAN.has(jabatan);
}

export function getKasTargetByJabatan(jabatan: string) {
  const isKoorOrPengurus = isKoorOrBph(jabatan);
  const totalBulan = isKoorOrPengurus ? KAS_DURASI_BULAN.koor : KAS_DURASI_BULAN.anggota;
  return {
    kategori: isKoorOrPengurus ? 'BPH / Koordinator' : 'Panitia',
    totalBulan,
    nominalPerBulan: KAS_NOMINAL_PER_BULAN,
    totalTarget: totalBulan * KAS_NOMINAL_PER_BULAN,
  };
}

/**
 * Menghasilkan daftar bulan kas resmi ISFEST 2027 berdasarkan jabatan:
 * - Supervisi, Ketua, Wakil, Sekretaris, Bendahara, Koordinator: Februari – Oktober 2027 (9 bulan)
 * - Anggota: Maret – Oktober 2027 (8 bulan)
 */
export function getKasScheduleMonths(jabatan: string): Array<{ bulan: string; nominal: number }> {
  const startMonth = isKoorOrBph(jabatan) ? 2 : 3;
  const endMonth = 10;
  const list: Array<{ bulan: string; nominal: number }> = [];
  for (let m = startMonth; m <= endMonth; m++) {
    list.push({
      bulan: `2027-${String(m).padStart(2, '0')}-01`,
      nominal: KAS_NOMINAL_PER_BULAN,
    });
  }
  return list;
}

/**
 * Hitung denda keterlambatan kas untuk 1 bulan (format 'YYYY-MM-01').
 * Deadline setiap tanggal 25 bulan berjalan.
 * Telat = Rp 2.000/hari, maksimal Rp 20.000/bulan.
 */
export function calculateKasDendaForMonth(bulan: string, referenceDate: Date = new Date()): {
  daysLate: number;
  denda: number;
} {
  const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(bulan);
  if (!match) return { daysLate: 0, denda: 0 };

  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1; // 0-indexed

  // Gunakan tanggal lokal (WIB) tanpa jam agar perbandingan per hari akurat
  const deadlineUtc = Date.UTC(year, monthIdx, KAS_DEADLINE_DAY);
  const wibNow = new Date(referenceDate.getTime() + 7 * 60 * 60 * 1000);
  const todayUtc = Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate());

  const diffDays = Math.floor((todayUtc - deadlineUtc) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) {
    return { daysLate: 0, denda: 0 };
  }

  const denda = Math.min(KAS_DENDA_MAKS_PER_BULAN, diffDays * KAS_DENDA_PER_HARI);
  return { daysLate: diffDays, denda };
}
