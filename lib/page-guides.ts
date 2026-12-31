export interface GuideStep {
  title: string;
  description: string;
  selector?: string;
}

const ROUTE_GUIDES: Array<{ match: (path: string) => boolean; steps: GuideStep[] }> = [
  {
    match: (p) => p === '/',
    steps: [
      {
        title: '🧭 Kompas Navigasi',
        description:
          'Meow! Selamat datang di garis start ISFEST 2027. Dari kompas di atas ini kamu bisa menjelajahi Tentang, Lomba, Peta Divisi, Oprec, hingga gerbang Masuk & Daftar!',
        selector: 'header',
      },
      {
        title: '🌴 Gerbang The Nine Trails',
        description:
          'Inilah gerbang utama "The Nine Trails Adventure"! Klik "DAFTAR SEKARANG" untuk mendaftarkan tim ekspedisimu, atau "LIHAT LOMBA" untuk mengintai tantangan yang menanti.',
        selector: 'main button, main a[href="/lomba"]',
      },
      {
        title: '⚔️ Arena Sembilan Jejak',
        description:
          'Gulir ke bawah melewati rimbunnya daun tropis untuk menemukan cabang kompetisi Akademik (UI/UX, Data Science) maupun Non-Akademik (Mobile Legends, Valorant).',
        selector: 'main h2',
      },
      {
        title: '🤝 Sekutu & Kanal Ekspedisi',
        description:
          'Di kaki lembah halaman ini terpampang para sponsor, media partner, serta kanal resmi ISFEST UMN 2027 agar kamu tak pernah tertinggal jejak terbaru!',
        selector: 'footer',
      },
    ],
  },
  {
    match: (p) => p === '/tentang',
    steps: [
      {
        title: '📜 Kisah The Nine Trails',
        description:
          'Selamat datang di catatan sejarah ekspedisi! Halaman ini mengisahkan Information Systems Festival (ISFEST) 2027 yang digelar oleh HIMSI UMN dengan semangat "Chase the Unknown, Beyond the Ordinary".',
        selector: 'main h1',
      },
      {
        title: '📖 Mengenal Lebih Dekat ISFEST',
        description:
          'ISFEST adalah program kerja tahunan Himpunan Mahasiswa Sistem Informasi (HIMSI) UMN sebagai wadah pengembangan kompetensi, kreativitas, dan karakter generasi muda di bidang teknologi informasi.',
        selector: 'main > div:nth-child(2)',
      },
      {
        title: '🐾 Kiko, Pemandu Jejakmu',
        description:
          'Tahun ini kita menapaki sembilan jalur petualangan bersama aku, Kiko si kucing petualang! Setiap jalur melambangkan keberanian belajar, berkolaborasi, dan menembus batas diri.',
        selector: 'main > div:nth-child(3)',
      },
      {
        title: '🎯 Visi & Misi Petualangan',
        description:
          'Inilah kompas visi dan misi ISFEST 2027 dalam menyelenggarakan kompetisi akademik berstandar industri, turnamen e-sports yang sportif, serta memperluas jejaring teknologi.',
        selector: 'main > div:nth-child(4)',
      },
      {
        title: '🧭 Kompas Navigasi Cepat',
        description:
          'Sudah siap melangkah lebih jauh? Gunakan kompas di atas untuk langsung menuju Arena Lomba, Peta 9 Divisi, atau mendaftarkan timmu!',
        selector: 'header',
      },
    ],
  },
  {
    match: (p) => p.startsWith('/lomba'),
    steps: [
      {
        title: '🏆 Arena 4 Jalur Trail',
        description:
          'Selamat datang di gerbang utama kompetisi ISFEST 2027! Ada 4 jalur trail yang menantimu—2 Akademik (UI/UX & Data Competition) dan 2 Non-Akademik (Mobile Legends & Valorant) dengan total prizepool Rp 21 Juta+!',
        selector: 'main h1',
      },
      {
        title: '🗺️ Jelajahi Kartu Lomba',
        description:
          'Gulir ke bawah untuk melihat keempat kartu lomba di sini! Klik tombol detail pada kartu mana saja untuk mengintip syarat tim, biaya gelombang pendaftaran, jadwal, serta mengunduh guidebook resmi.',
        selector: '#lomba .grid > div:first-child',
      },
      {
        title: '📞 Pos Narahubung (Contact Person)',
        description:
          'Masih bingung soal aturan main, dataset, atau teknis turnamen? Di bawah kartu lomba tersedia Contact Person terpisah untuk kategori Akademik dan Non-Akademik yang siap membantumu via WhatsApp.',
        selector: '#lomba h4',
      },
      {
        title: '🎒 Siap Berangkat? Daftar!',
        description:
          'Jika hatimu sudah mantap memilih jalur kompetisi, klik tombol "DAFTAR SEKARANG" ini untuk langsung mengisi formulir pendaftaran timmu!',
        selector: 'main a[href="/daftar"]',
      },
    ],
  },
  {
    match: (p) => p === '/divisi',
    steps: [
      {
        title: '🗺️ Peta 9 Pos Ekspedisi',
        description:
          'Inilah peta rahasia 9 pos divisi panitia ISFEST 2027—jantung dari "The Nine Trails Adventure" yang menjaga jalannya seluruh festival.',
        selector: 'main h1',
      },
      {
        title: '🐾 Ikuti Jejak Langkah Kiko',
        description:
          'Klik pos divisi mana saja di peta untuk mengintip peran dan misi mereka—aku akan langsung berlari menemanimu menuju pos tersebut!',
        selector: 'main h2',
      },
      {
        title: '🏕️ Gabung ke Basecamp Panitia',
        description:
          'Penasaran ingin ikut membangun petualangan ini dari balik layar? Saat Open Recruitment dibuka, klik menu OPREC di navbar untuk mendaftar!',
        selector: 'header',
      },
    ],
  },
  {
    match: (p) => p === '/oprecpanitia',
    steps: [
      {
        title: '🏕️ Pendaftaran Penjelajah Baru',
        description:
          'Selamat datang di gerbang Open Recruitment Panitia ISFEST 2027! Jalur ini dibuka khusus untuk mahasiswa aktif Universitas Multimedia Nusantara.',
        selector: 'main h1',
      },
      {
        title: '🪪 Identitas Mahasiswa UMN',
        description:
          'Pastikan kamu mengisi Email Student UMN (@student.umn.ac.id) dan NIM angka yang valid agar surat panggilan ekspedisi sampai ke tanganmu.',
        selector: 'form input',
      },
      {
        title: '🧭 Pilih Pos Divisi & Portofolio',
        description:
          'Tentukan Divisi 1 & Divisi 2 pilihanmu beserta motivasinya. Khusus penjelajah yang memilih Trailprints atau Telescopers, jangan lupa sematkan tautan portofoliomu!',
        selector: 'form button[type="submit"]',
      },
    ],
  },
  {
    match: (p) => p === '/daftar',
    steps: [
      {
        title: '🗺️ Rute Pendaftaran Tim',
        description:
          'Ikuti empat pos pendaftaran secara berurutan: Pilih Lomba → Data Tim → Data Anggota → Unggah Bukti Pembayaran. Jangan sampai ada jejak yang terlewat ya!',
        selector: 'main h1, main h2',
      },
      {
        title: '🔑 Kunci Gerbang Portal Tim',
        description:
          'Nama Tim (huruf kecil) dan Kata Sandi yang kamu racik di tahap Data Tim akan menjadi kunci rahasia untuk masuk ke Portal Peserta nanti.',
        selector: 'form, main input',
      },
      {
        title: '💳 Bukti Bekal Ekspedisi',
        description:
          'Unggah bukti transfer dalam format JPG, PNG, WEBP, atau PDF (maksimal 5 MB) agar tim LO & Registrasi kami bisa segera memverifikasi keberangkatan timmu.',
      },
    ],
  },
  {
    match: (p) => p === '/kas',
    steps: [
      {
        title: '💰 Buku Kas Ekspedisi',
        description:
          'Pos ini khusus untuk panitia aktif ISFEST 2027 yang ingin mengecek catatan kas bulanan dan menyetorkan bukti pembayaran.',
        selector: 'main h1, main h2',
      },
      {
        title: '🔍 Lacak dengan NIM',
        description:
          'Masukkan NIM milikmu (hanya angka) pada kolom pencarian untuk melihat jadwal kas, status setoran, serta catatan keterlambatan jika ada.',
        selector: 'input',
      },
    ],
  },
  {
    match: (p) => p === '/login',
    steps: [
      {
        title: '🗝️ Gerbang Portal Penjelajah',
        description:
          'Masukkan kunci akunmu di sini! Portal ini menjadi pintu masuk menuju Basecamp Peserta (pakai Nama Tim) maupun Ruang Kendali Admin Panitia.',
        selector: 'main h1, main h2',
      },
      {
        title: '🔐 Username & Kata Sandi',
        description:
          'Pastikan username dan kata sandi sudah benar. Begitu gerbang terbuka, kamu akan langsung diarahkan ke portal yang sesuai dengan peranmu.',
        selector: 'form',
      },
    ],
  },
  {
    match: (p) => p === '/peserta',
    steps: [
      {
        title: '🏕️ Basecamp Tim Peserta',
        description:
          'Selamat datang di basecamp timmu! Di sini kamu bisa memantau status verifikasi pendaftaran, melihat profil anggota, dan memastikan tim siap bertanding.',
        selector: 'main h1',
      },
      {
        title: '📦 Pengumpulan Karya & Berkas',
        description:
          'Perbarui tautan Google Drive atau Figma sesuai ketentuan lomba pilihanmu sebelum gerbang pengumpulan ditutup!',
      },
    ],
  },
  {
    match: (p) => p === '/admin/aka',
    steps: [
      {
        title: '📜 Ruang Kendali Akademik',
        description:
          'Di pos ini panitia Akademik mengelola pendaftaran dan memverifikasi pembayaran tim lomba UI/UX Competition & Data Competition.',
      },
      {
        title: '✅ Verifikasi & Berkas Tim',
        description:
          'Buka detail tim untuk memeriksa kelengkapan anggota serta bukti transfer, lalu tetapkan status Terverifikasi atau Ditolak.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/nonaka',
    steps: [
      {
        title: '🎮 Ruang Kendali Non-Akademik',
        description:
          'Kelola seluruh tim penantang turnamen Mobile Legends & Valorant, mulai dari cek roster hingga verifikasi bukti pembayaran.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/bph/kas',
    steps: [
      {
        title: '💰 Verifikasi Kas BPH',
        description:
          'Periksa bukti transfer kas yang masuk dari para panitia, lalu sahkan atau tolak setoran agar pembukuan ekspedisi tetap rapi.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/bph/oprecpanitia',
    steps: [
      {
        title: '🏕️ Pusat Kontrol Oprec',
        description:
          'Pantau calon penjelajah yang mendaftar Open Recruitment, buka/tutup gerbang oprec, dan kelola data kandidat panitia.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/bph/panitia',
    steps: [
      {
        title: '🧭 Daftar Panitia Ekspedisi',
        description:
          'Kelola seluruh data panitia aktif ISFEST 2027 beserta NIM, penempatan 9 divisi, dan jabatannya.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/loxregis',
    steps: [
      {
        title: '📋 Pos LO x Registrasi',
        description:
          'Pantau ringkasan pendaftaran seluruh cabang lomba dan koordinasikan pendampingan Liaison Officer untuk tiap tim peserta.',
      },
    ],
  },
  {
    match: (p) => p === '/admin/sponsorfunding',
    steps: [
      {
        title: '🤝 Pos Sponsor & Funding',
        description:
          'Atur penugasan anggota, pantau target dana ekspedisi, dan kelola catatan denda divisi Sponsor & Funding dari satu tempat.',
      },
    ],
  },
  {
    match: (p) => p.startsWith('/admin'),
    steps: [
      {
        title: '🧭 Menara Kendali Admin',
        description:
          'Gunakan panel navigasi di sisi kiri untuk berpindah antar pos pengelolaan: Oprec, Uang Kas, Data Panitia, serta divisi Akademik & Non-Akademik.',
      },
    ],
  },
  {
    match: (p) => p.startsWith('/status/'),
    steps: [
      {
        title: '🚧 Pos Status Ekspedisi',
        description:
          'Halaman ini menampilkan pratinjau halaman status resmi ISFEST 2027 (404, 401, 403, dan 500) beserta panduan kembali ke jalur utama.',
        selector: 'main h1',
      },
    ],
  },
];

const DEFAULT_GUIDE: GuideStep[] = [
  {
    title: '🐾 Panduan Petualangan Kiko',
    description:
      'Meow! Gunakan kompas navigasi di atas untuk menjelajahi informasi lomba, peta 9 divisi, atau mendaftarkan timmu di ISFEST 2027.',
    selector: 'header',
  },
];

export function getGuideStepsForPath(pathname: string): GuideStep[] {
  const normalized = pathname || '/';
  const isClient = typeof document !== 'undefined';

  // Dynamic step-aware guide for /daftar (matching 2026 FloatingMascot behavior)
  if (normalized === '/daftar' && isClient) {
    if (document.querySelector('[data-tour="daftar-step-1"]')) {
      return [
        {
          title: '🧭 Langkah Registrasi Tim',
          description:
            'Selesaikan pendaftaran tim ekspedisimu melalui 4 pos berurutan: Pilih Lomba, Identitas Tim, Data Anggota, dan Pembayaran!',
          selector: '[data-tour="daftar-stepper"]',
        },
        {
          title: '🏆 Pilih Jalur Kompetisi (Wajib)',
          description:
            'Pilih salah satu cabang lomba ISFEST 2027: UI/UX Competition, Data Competition, Valorant, atau Mobile Legends. Perhatikan juga biaya pendaftaran dan kuota timnya!',
          selector: '[data-tour="daftar-step-1"] .grid',
        },
        {
          title: '🎒 Lanjut ke Pos Berikutnya',
          description:
            'Setelah memilih jalur trail yang tepat, klik tombol "Lanjut ke Nama Tim" di bagian bawah formulir untuk melanjutkan perjalanan!',
        },
      ];
    }

    if (document.querySelector('[data-tour="daftar-step-2"]')) {
      return [
        {
          title: '🧭 Langkah 2: Identitas Tim',
          description:
            'Kamu berada di pos kedua! Di sini kita akan mencatat identitas utama tim ekspedisimu.',
          selector: '[data-tour="daftar-stepper"]',
        },
        {
          title: '🏕️ Nama Tim & Kata Sandi (Wajib)',
          description:
            'Buat Nama Tim yang unik (otomatis huruf kecil) dan Kata Sandi yang aman. Keduanya akan menjadi kunci untuk login ke Portal Peserta nanti!',
          selector: '[data-tour="daftar-step-2"] input',
        },
        {
          title: '🏫 Asal Instansi, Domisili & Jenjang',
          description:
            'Lengkapi asal sekolah/universitas/komunitas, domisili kota/kabupaten, serta jenjang pendidikan timmu dengan benar agar verifikasi berjalan mulus.',
          selector: '[data-tour="daftar-step-2"]',
        },
      ];
    }

    if (document.querySelector('[data-tour="daftar-step-3"]')) {
      return [
        {
          title: '🧭 Langkah 3: Ketua & Anggota Tim',
          description:
            'Kamu berada di pos ketiga! Saatnya mendaftarkan ketua tim dan seluruh rekan petualanganmu.',
          selector: '[data-tour="daftar-stepper"]',
        },
        {
          title: '👑 Data Ketua Tim (Wajib)',
          description:
            'Isi nama lengkap, nomor WhatsApp aktif, dan email ketua tim. Untuk cabang E-Sport, pastikan Nickname/ID Game serta ID Number sesuai dengan akun tanding!',
          selector: '[data-tour="daftar-step-3"] input',
        },
        {
          title: '👥 Anggota Tim & Persyaratan',
          description:
            'Lengkapi data seluruh anggota sesuai ketentuan cabang lomba (Akademik maupun E-Sport). Pastikan semua data akurat karena akan dipakai untuk koordinasi & sertifikat!',
          selector: '[data-tour="daftar-step-3"]',
        },
      ];
    }

    if (document.querySelector('[data-tour="daftar-step-4"]')) {
      return [
        {
          title: '🧭 Langkah 4: Pembayaran & Bukti',
          description:
            'Satu langkah terakhir sebelum timmu resmi terdaftar di ISFEST 2027!',
          selector: '[data-tour="daftar-stepper"]',
        },
        {
          title: '💳 Rekening Tujuan & Nominal',
          description:
            'Transfer biaya pendaftaran sesuai nominal yang tertera ke rekening resmi panitia. Pastikan berita transfer atau catatan sudah sesuai petunjuk.',
          selector: '[data-tour="daftar-step-4"]',
        },
        {
          title: '🧾 Unggah Bukti Transfer (Wajib)',
          description:
            'Unggah foto atau screenshot bukti transfer (JPG, PNG, WEBP, atau PDF maks. 5 MB), lalu klik kirim agar panitia segera memverifikasi timmu!',
          selector: '[data-tour="daftar-step-4"] input[type="file"]',
        },
      ];
    }

    if (document.querySelector('[data-tour="daftar-step-5"]')) {
      return [
        {
          title: '🎉 Pendaftaran Berhasil!',
          description:
            'Meow! Selamat, timmu resmi tercatat di ekspedisi ISFEST 2027! Simpan Nama Tim dan Kata Sandimu baik-baik untuk masuk lewat halaman Masuk / Login.',
          selector: '[data-tour="daftar-step-5"]',
        },
      ];
    }
  }

  const found = ROUTE_GUIDES.find((entry) => entry.match(normalized));
  return found ? found.steps : DEFAULT_GUIDE;
}
