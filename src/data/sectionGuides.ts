export type SectionGuideId = 'calculator' | 'comparison' | 'budget-planner'

export interface SectionGuideConfig {
  id: SectionGuideId
  stepLabel: string
  isStartHere?: boolean
  title: string
  subtitle: string
  gifPath: string
  gifAlt: string
  gifWidth: number
  gifHeight: number
  steps: string[]
  ctaLabel: string
  focusSelector?: string
}

export const SECTION_GUIDES: Record<SectionGuideId, SectionGuideConfig> = {
  calculator: {
    id: 'calculator',
    stepLabel: 'Langkah 1 dari 3',
    isStartHere: true,
    title: 'Cara Pakai Kalkulator Deposito',
    subtitle: 'Hitung bunga bersih setelah potongan PPh Final 20% dalam hitungan detik.',
    gifPath: '/assets/guides/kalkulator-deposito.gif',
    gifAlt:
      'Animasi panduan penggunaan Kalkulator Simulasi Deposito InvestCount: memilih tipe ARO, mengisi nominal dan suku bunga, lalu melihat hasil bunga bersih.',
    gifWidth: 960,
    gifHeight: 540,
    steps: [
      'Pilih skema jatuh tempo: Non-ARO (cair langsung), ARO (perpanjang pokok), atau ARO+ (bunga berbunga).',
      'Ketik atau klik chip cepat nominal simpanan (misal Rp100 jt), suku bunga (% p.a.), dan tenor bulan.',
      'Lihat hasil bunga bersih otomatis (PPh 0% ≤ Rp7,5 jt, 20% di atasnya) beserta cek batas LPS dan tabel proyeksi ARO+.'
    ],
    ctaLabel: 'Mulai Hitung Sekarang',
    focusSelector: '#kalkulator-deposito input'
  },
  comparison: {
    id: 'comparison',
    stepLabel: 'Langkah 2 dari 3',
    title: 'Cara Pakai Perbandingan Bank & LPS',
    subtitle:
      'Bandingkan suku bunga 35 produk bank digital, konvensional, dan BPR beserta status LPS.',
    gifPath: '/assets/guides/bandingkan-deposito.gif',
    gifAlt:
      'Animasi panduan penggunaan Perbandingan Bunga Deposito InvestCount: memfilter kategori bank/BPR, mengecek garis batas LPS, dan menekan tombol Simulasikan.',
    gifWidth: 960,
    gifHeight: 540,
    steps: [
      'Pilih tab kategori (Semua, Bank Digital, Bank Konvensional, atau BPR) lalu atur tenor dan nominal saldo.',
      'Perhatikan warna batang & garis batas LPS: hijau berarti dijamin LPS (≤ 3,75% Bank Umum / ≤ 6,25% BPR), merah muda berarti di atas TBP LPS.',
      'Buka "Rincian Rate & Status LPS", klik tombol Simulasikan untuk mengisi kalkulator otomatis, atau klik logo bank menuju RIPLAY resmi.'
    ],
    ctaLabel: 'Bandingkan Bank Sekarang',
    focusSelector: '#bankSearch'
  },
  'budget-planner': {
    id: 'budget-planner',
    stepLabel: 'Langkah 3 dari 3',
    title: 'Cara Pakai Rencana Anggaran Bulanan',
    subtitle:
      'Ukur berapa persen tagihan rutin bulanan Anda yang bisa dibayar oleh bunga deposito.',
    gifPath: '/assets/guides/rencana-anggaran.gif',
    gifAlt:
      'Animasi panduan penggunaan Rencana Anggaran Bulanan InvestCount: memilih preset skenario, menambahkan tagihan rutin, dan melihat persentase cakupan bunga deposito.',
    gifWidth: 960,
    gifHeight: 540,
    steps: [
      'Klik salah satu preset skenario (Anak Kos, Keluarga Muda, Dana Pensiun) atau tambahkan pos pengeluaran Anda sendiri.',
      'Masukkan modal deposito yang direncanakan untuk melihat bunga bersih bulanan setelah pajak.',
      'Pilih bank atau BPR di dropdown untuk mengecek apakah bunga bersihnya menutup 100% tagihan serta tetap dijamin LPS.'
    ],
    ctaLabel: 'Atur Anggaran Sekarang',
    focusSelector: '#rencana-anggaran input'
  }
}
