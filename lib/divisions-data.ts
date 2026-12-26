export interface DivisionNode {
  id: string;
  stepNum: number;
  name: string;
  fungsi: string;
  tagline: string;
  description: string;
  roles: string[];
  /** Percentage coordinates (0-100) directly on the full-screen adventure canvas */
  x: number;
  y: number;
  color: string;
  icon:
    | 'shield'
    | 'compass'
    | 'users'
    | 'megaphone'
    | 'trophy'
    | 'gamepad'
    | 'camera'
    | 'coins'
    | 'palette'
    | 'package'
    | 'heart';
}

export const DIVISIONS_2027: DivisionNode[] = [
  {
    id: 'guiders',
    stepNum: 1,
    name: 'Guiders',
    fungsi: 'BPH',
    tagline: 'Koordinasi, Penyelarasan & Pengambil Keputusan',
    description:
      'Mengurus keseluruhan jalannya kepanitiaan agar semua divisi dapat berkoordinasi dengan baik, menyelaraskan kerja antar divisi, serta menjadi pengambil keputusan utama di ISFEST 2027.',
    roles: ['Ketua Pelaksana', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Supervisi'],
    x: 50,
    y: 50,
    color: '#fde047',
    icon: 'shield',
  },
  {
    id: 'trailmakers',
    stepNum: 2,
    name: 'Trailmakers',
    fungsi: 'Acara',
    tagline: 'Perancang Rundown & Pelaksana Acara',
    description:
      'Membuat rundown, menyelenggarakan seluruh rangkaian acara, dan memastikan semua agenda berjalan sesuai dengan rencana yang telah disusun.',
    roles: ['Konseptor Acara', 'Stage Manager', 'Timekeeper', 'Show Director'],
    x: 50,
    y: 12,
    color: '#fb923c',
    icon: 'compass',
  },
  {
    id: 'companion',
    stepNum: 3,
    name: 'Companion',
    fungsi: 'LO x Regis',
    tagline: 'PIC Tim Pendaftar & Pencari Peserta',
    description:
      'Menjadi PIC bagi tim yang mendaftar, mendampingi peserta selama rangkaian berlangsung, serta mencari peserta untuk lomba dan seminar ISFEST 2027.',
    roles: ['Liaison Officer', 'Verifikasi Registrasi', 'Participant Support'],
    x: 72,
    y: 19,
    color: '#60a5fa',
    icon: 'users',
  },
  {
    id: 'postmasters',
    stepNum: 4,
    name: 'Postmasters',
    fungsi: 'PR x Medpar',
    tagline: 'Pusat Publikasi & Media Partner',
    description:
      'Menjadi pusat publikasi di seluruh rangkaian acara ISFEST 2027 serta menjalin dan mengelola kerja sama dengan media partner.',
    roles: ['Media Partner', 'Public Relations', 'Campus Ambassador'],
    x: 85,
    y: 38,
    color: '#f472b6',
    icon: 'megaphone',
  },
  {
    id: 'wayfinders',
    stepNum: 5,
    name: 'Wayfinders',
    fungsi: 'Akademik',
    tagline: 'Pengawal Lomba Akademik UI/UX & Datcom',
    description:
      'Mengadakan dan mengelola cabang lomba akademik (UI/UX Competition & Data Competition), mulai dari penyusunan soal, regulasi lomba, hingga koordinasi dewan juri.',
    roles: ['PJ UI/UX Competition', 'PJ Data Competition', 'Liaison Juri'],
    x: 85,
    y: 62,
    color: '#38bdf8',
    icon: 'trophy',
  },
  {
    id: 'campfire',
    stepNum: 6,
    name: 'Campfire',
    fungsi: 'Non Akademik',
    tagline: 'Penyelenggara Lomba E-Sports & Bracket',
    description:
      'Mengadakan lomba E-Sport seperti Mobile Legends dan Valorant, serta membuat dan mengatur bracket pertandingan hingga babak final.',
    roles: ['PJ Mobile Legends', 'PJ Valorant', 'Wasit & Caster Coord'],
    x: 72,
    y: 81,
    color: '#fb7185',
    icon: 'gamepad',
  },
  {
    id: 'telescopers',
    stepNum: 7,
    name: 'Telescopers',
    fungsi: 'Dokumentasi',
    tagline: 'Pengabadi Perjalanan ISFEST 2027',
    description:
      'Mengabadikan seluruh perjalanan ISFEST 2027 mulai dari tahap persiapan hingga puncak acara melalui foto, video, dan aftermovie.',
    roles: ['Fotografer', 'Videografer', 'Video Editor'],
    x: 50,
    y: 88,
    color: '#2dd4bf',
    icon: 'camera',
  },
  {
    id: 'trailprints',
    stepNum: 8,
    name: 'Trailprints',
    fungsi: 'Visual',
    tagline: 'Penggambar Visual Awal hingga Akhir',
    description:
      'Menggambarkan seluruh perjalanan ISFEST 2027 mulai dari awal hingga akhir melalui desain grafis, ilustrasi, feeds media sosial, dan aset visual acara.',
    roles: ['Graphic Designer', 'Illustrator', 'Motion Designer'],
    x: 28,
    y: 81,
    color: '#c084fc',
    icon: 'palette',
  },
  {
    id: 'fundraisers',
    stepNum: 9,
    name: 'Fundraisers',
    fungsi: 'Sponsor x Funding',
    tagline: 'Pencari Sponsor & Fresh Money',
    description:
      'Divisi yang bertugas mencari sponsor dan fresh money (dana usaha) demi mendukung kelancaran dan keberlangsungan seluruh rangkaian acara ISFEST 2027.',
    roles: ['Sponsorship Executive', 'Funding & Danus', 'Partnership'],
    x: 15,
    y: 62,
    color: '#facc15',
    icon: 'coins',
  },
  {
    id: 'backpackers',
    stepNum: 10,
    name: 'Backpackers',
    fungsi: 'Perlengkapan & Dekor',
    tagline: 'Penyiap Perlengkapan & Dekorasi Pra-Acara',
    description:
      'Menjadi garda depan yang menyiapkan seluruh perlengkapan teknis, kebutuhan ruang, dan dekorasi sebelum acara ISFEST 2027 berlangsung.',
    roles: ['Master Logistik', 'Tim Dekorasi', 'Teknisi Panggung & Lab'],
    x: 15,
    y: 38,
    color: '#f5b324',
    icon: 'package',
  },
  {
    id: 'surekeepers',
    stepNum: 11,
    name: 'Surekeepers',
    fungsi: 'Keamanan',
    tagline: 'Penjaga Keamanan & Ketertiban Acara',
    description:
      'Memastikan seluruh rangkaian acara ISFEST 2027 berjalan aman, tertib, dan terkendali selama acara berlangsung.',
    roles: ['Koordinator Keamanan', 'Tim Medis', 'Pemeriksa Akses Venue'],
    x: 28,
    y: 19,
    color: '#4ade80',
    icon: 'heart',
  },
];
