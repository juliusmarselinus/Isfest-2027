export const inputClass =
  'w-full rounded-xl bg-[#05150c]/72 border border-[#d49b28]/35 px-4 py-2.5 text-sm text-[#fff8ea] placeholder-[#8fb599]/65 focus:outline-none focus:border-[#fde047] focus:bg-[#05150c]/88 transition-colors';

export function getInputClass(hasError?: boolean): string {
  if (!hasError) return inputClass;
  return 'w-full rounded-xl bg-red-950/35 border border-red-500 ring-2 ring-red-500/35 px-4 py-2.5 text-sm text-[#fff8ea] placeholder-red-200/60 focus:outline-none focus:border-red-400 focus:bg-red-950/45 transition-colors';
}

export interface Division {
  name: string;
  fungsi: string;
}

export interface SubmittedData {
  id: string;
  nama_lengkap: string;
  nim: string;
  divisi_1: string;
  divisi_2: string;
}

export interface OprecFormValues {
  nama_lengkap: string;
  nim: string;
  email_student: string;
  program_studi: string;
  angkatan: string;
  line_id: string;
  username_instagram: string;
  divisi_1: string;
  alasan_divisi_1: string;
  pengetahuan_divisi_1: string;
  portofolio_1: string;
  divisi_2: string;
  alasan_divisi_2: string;
  pengetahuan_divisi_2: string;
  portofolio_2: string;
  kelebihan: string;
  kekurangan: string;
  pengalaman_organisasi: string;
  tahu_isfest: string;
  alasan_masuk_isfest: string;
}

export const ANGKATAN_OPTIONS = [2026, 2025, 2024, 2023];

export const PRODI_OPTIONS = [
  'Strategic Communication',
  'Desain Komunikasi Visual (DKV)',
  'Sistem Informasi',
  'Film',
  'Manajemen',
  'Perhotelan',
  'Akuntansi',
  'Jurnalistik',
  'Informatika',
  'Artificial Intelligence',
  'Arsitektur',
  'Teknik Komputer',
  'Teknik Elektro',
  'Teknik Fisika',
];

export const SUMBER_INFO_OPTIONS = [
  'Instagram @isfest.umn',
  'Teman / Kenalan',
  'Sosialisasi Kelas / Kampus',
  'Poster / Mading Kampus',
  'LINE / WhatsApp Group',
  'Lainnya',
];

export const PORTFOLIO_DIVISIONS = ['Trailprints', 'Telescopers'];

export function isPortfolioDivision(divisionName: string): boolean {
  return PORTFOLIO_DIVISIONS.includes(divisionName);
}

// Isi dengan URL invite grup LINE jika sudah tersedia
export const LINE_GROUP_URL = '';

export const STEP_BACKGROUNDS: Record<number, { src: string; label: string }> = {
  1: { src: '/assets/adventure/oprec-bg.webp', label: 'Pagi · Gerbang Petualangan' },
  2: { src: '/assets/adventure/oprec-siang.webp', label: 'Siang · Persimpangan Jalur' },
  3: { src: '/assets/adventure/oprec-sore.webp', label: 'Sore · Senja Reruntuhan' },
  4: { src: '/assets/adventure/oprec-malam.webp', label: 'Malam · Api Unggun Basecamp' },
};


