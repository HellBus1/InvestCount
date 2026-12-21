export interface BlogPostMeta {
  slug: string
  title: string
  description: string
  date: string
  readTime: string
  category: string
  image?: string
  keywords?: string[]
}

export const blogPosts: BlogPostMeta[] = [
  {
    slug: 'cara-menghitung-bunga-deposito',
    title: 'Cara Hitung Bunga Deposito Setelah Pajak 20% & Rumusnya',
    description:
      'Cara hitung bunga deposito setelah pajak PPh Final 20% lengkap dengan rumus bulanan/harian, contoh saldo bebas pajak ≤ Rp7,5 juta, dan tabel simulasi.',
    date: '2026-11-23',
    readTime: '6 menit',
    category: 'Dasar Deposito',
    image: '/assets/blog/cara-menghitung-bunga-deposito.webp',
    keywords: [
      'hitung bunga deposito setelah pajak',
      'cara menghitung bunga deposito',
      'rumus bunga deposito',
      'perhitungan bunga deposito',
      'pajak deposito 20%'
    ]
  },
  {
    slug: 'bunga-deposito-bank-indonesia-2026',
    title: 'Bunga Deposito Tertinggi 2026: Bank, BPR & LPS',
    description:
      'Daftar bunga deposito tertinggi 2026: bank digital hingga 7,50%, BPR dijamin LPS 6,25%, dan bank konvensional 3,75% lengkap minimal saldo & status LPS.',
    date: '2026-11-23',
    readTime: '7 menit',
    category: 'Perbandingan Bank',
    image: '/assets/blog/bunga-deposito-bank-indonesia-2026.webp',
    keywords: [
      'bunga deposito tertinggi 2026',
      'bunga deposito tertinggi',
      'daftar suku bunga deposito bank',
      'suku bunga deposito',
      'deposito online'
    ]
  },
  {
    slug: 'deposito-bpr-vs-bank-umum',
    title: 'Deposito BPR vs Bank Umum: Bunga & Aman LPS?',
    description:
      'Bandingkan deposito BPR (dijamin LPS hingga 6,25% p.a.) vs bank umum (3,75% p.a.) periode Okt 2026–Jan 2027, lengkap simulasi bersih, OJK, dan syarat 3T.',
    date: '2026-11-23',
    readTime: '6 menit',
    category: 'Perbandingan Bank',
    image: '/assets/blog/deposito-bpr-vs-bank-umum.webp',
    keywords: [
      'kalkulator deposito bpr',
      'deposito bpr',
      'bunga deposito bpr',
      'bpr vs bank umum',
      'jaminan lps bpr'
    ]
  },
  {
    slug: 'deposito-aro-vs-non-aro',
    title: 'Deposito ARO vs Non-ARO & ARO+: Bedanya & Simulasi 2026',
    description:
      'Pahami beda deposito ARO, Non-ARO, dan ARO+ lengkap dengan simulasi bunga bersih 3 tahun (selisih Rp700 rb+ setelah pajak 20%) & cara ubah tanpa penalti.',
    date: '2026-11-25',
    readTime: '6 menit',
    category: 'Dasar Deposito',
    image: '/assets/blog/deposito-aro-vs-non-aro.webp',
    keywords: [
      'perbedaan aro dan non aro',
      'perbedaan aro dan aro plus',
      'non aro deposito adalah',
      'ARO deposito',
      'compounding deposito'
    ]
  },
  {
    slug: 'pajak-deposito-20-persen',
    title: 'Pajak Bunga Deposito 20%: Aturan PPh Final & Lapor SPT',
    description:
      'Aturan pajak bunga deposito PPh Final 20% (Pasal 4 ayat 2), batas bebas pajak Rp7,5 juta, contoh potongan bersih, dan cara lapor deposito di SPT Tahunan.',
    date: '2026-11-23',
    readTime: '5 menit',
    category: 'Regulasi & Pajak',
    image: '/assets/blog/pajak-deposito-20-persen.webp',
    keywords: [
      'pajak deposito',
      'pajak bunga deposito',
      'PPh final deposito',
      'pajak deposito 20 persen'
    ]
  },
  {
    slug: 'inflasi-dan-deposito',
    title: 'Inflasi vs Bunga Deposito: Rumus Return Riil',
    description:
      'Cara hitung return riil deposito setelah pajak 20% dan inflasi, rumus break-even bunga kotor (3,75% saat inflasi 3%), serta strategi jaga daya beli.',
    date: '2026-11-23',
    readTime: '6 menit',
    category: 'Strategi Investasi',
    image: '/assets/blog/inflasi-dan-deposito.webp',
    keywords: [
      'inflasi dan deposito',
      'return riil deposito',
      'daya beli uang',
      'investasi lawan inflasi'
    ]
  },
  {
    slug: 'simulasi-deposito-berjangka-2026',
    title: 'Simulasi Deposito Berjangka 2026: Tabel Bersih & LPS',
    description:
      'Simulasi deposito berjangka 2026 untuk modal Rp10 juta–Rp100 juta setelah pajak 20%: bandingkan bank BUMN/BCA, BPR LPS 6,25%, dan bank digital 7,50%.',
    date: '2026-12-21',
    readTime: '6 menit',
    category: 'Dasar Deposito',
    image: '/assets/blog/cara-menghitung-bunga-deposito.webp',
    keywords: [
      'simulasi deposito berjangka',
      'simulasi deposito berjangka 2026',
      'simulasi bunga deposito',
      'kalkulator deposito berjangka',
      'tabel bunga deposito bersih'
    ]
  }
]

export const getBlogPost = (slug: string): BlogPostMeta | undefined => {
  return blogPosts.find((p) => p.slug === slug)
}

export const getAllBlogPosts = (): BlogPostMeta[] => {
  return blogPosts
}
