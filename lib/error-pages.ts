export interface ErrorPageMeta {
  code: string;
  title: string;
  reason: string;
}

export const ERROR_PAGES: Record<'404' | '401' | '403' | '500', ErrorPageMeta> = {
  '404': {
    code: '404',
    title: 'Kiko Tersesat di Semak-Semak!',
    reason:
      'Meow... Kiko salah baca peta nih, jalurnya malah buntu di rumpun pakis! Halaman yang kamu cari nggak ada di sini, Petualang.',
  },
  '401': {
    code: '401',
    title: 'Kiko Lupa Bawa Kunci Gerbang!',
    reason:
      'Psst! Penjaga hutan minta tiket masuk dulu nih. Yuk login dengan akunmu sebelum lanjut petualangan bareng Kiko!',
  },
  '403': {
    code: '403',
    title: 'Wilayah Rahasia Penjaga Hutan!',
    reason:
      'Waduh, Kiko ditahan sama burung hantu penjaga! Jalur atau berkas ini khusus untuk yang punya izin akses aja, Petualang.',
  },
  '500': {
    code: '500',
    title: 'Kiko Ketemu Hewan Buas!',
    reason:
      'Grrr! Kiko tiba-tiba ketemu hewan buas yang lagi nongkrong di tengah jalur nih. Coba muat ulang sebentar lagi pas Kiko udah berhasil lewat ya, Petualang!',
  },
};
