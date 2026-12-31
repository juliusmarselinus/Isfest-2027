export interface ErrorPageMeta {
  code: string;
  title: string;
  reason: string;
}

export const ERROR_PAGES: Record<'404' | '401' | '403' | '500', ErrorPageMeta> = {
  '404': {
    code: '404',
    title: 'Jalur Salah Arah',
    reason:
      'Peta yang kamu cari sepertinya tertiup angin hutan ke jalur lain. Tidak ada tujuan di sini, Petualang.',
  },
  '401': {
    code: '401',
    title: 'Gerbang Masih Terkunci',
    reason:
      'Mohon maaf, kamu harus masuk dengan akunmu terlebih dahulu sebelum melanjutkan perjalanan di jalur ini, Petualang.',
  },
  '403': {
    code: '403',
    title: 'Area Terlarang',
    reason:
      'Mohon maaf, jalur atau berkas ini dijaga khusus dan akunmu belum memiliki izin untuk memasukinya, Petualang.',
  },
  '500': {
    code: '500',
    title: 'Jalur Sedang Terganggu',
    reason:
      'Kiko menemukan sedikit kendala di tengah petualangan saat memuat halaman ini. Coba muat ulang sebentar lagi, Petualang.',
  },
};
