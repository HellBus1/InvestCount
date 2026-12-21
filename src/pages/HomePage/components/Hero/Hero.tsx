import { motion } from 'framer-motion'
import HeroImage from './HeroImage'
import { containerVariants, childVariants, imageVariants } from '@/constants/animations'
import Icon, { IconName } from '@/components/Icon/Icon'

interface HeroProps {
  onScrollToDepositClick: () => void
}

interface OnboardingGoalItem {
  step: string
  badge?: string
  title: string
  desc: string
  href: string
  icon: IconName
  isPrimary?: boolean
}

const ONBOARDING_GOALS: OnboardingGoalItem[] = [
  {
    step: 'Langkah 1',
    badge: 'Mulai dari sini',
    title: 'Hitung Bunga Bersih',
    desc: 'Sudah punya bank/bunga? Cek hasil bersih setelah PPh 20% & cek batas LPS.',
    href: '#kalkulator-deposito',
    icon: 'calculator',
    isPrimary: true
  },
  {
    step: 'Langkah 2',
    title: 'Bandingkan 35 Bank & LPS',
    desc: 'Belum tahu pilih bank mana? Bandingkan rate digital, konvensional, dan BPR.',
    href: '#perbandingan-deposito',
    icon: 'chart-bar'
  },
  {
    step: 'Langkah 3',
    title: 'Rencana Anggaran Bulanan',
    desc: 'Cek berapa persen tagihan rutin Anda bisa ditutup dari bunga deposito.',
    href: '#rencana-anggaran',
    icon: 'coins'
  }
]

const Hero = (props: HeroProps) => {
  const { onScrollToDepositClick } = props

  const handleGoalClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    isPrimary?: boolean
  ) => {
    if (isPrimary) {
      e.preventDefault()
      onScrollToDepositClick()
      return
    }
    const target = document.querySelector(href)
    if (target) {
      e.preventDefault()
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <motion.section
      className='relative w-full overflow-hidden bg-gradient-to-b from-slate-50 via-brand-50/20 to-slate-50 pt-10 pb-12 md:pt-14 md:pb-16'
      initial={false}
      animate='visible'
      variants={containerVariants}
    >
      {/* Subtle Background Glow */}
      <div className='absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand-200/20 rounded-full blur-3xl pointer-events-none' />

      <div className='layout relative z-10'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center'>
          {/* Left Content */}
          <motion.div
            className='lg:col-span-7 flex flex-col items-start gap-6'
            variants={containerVariants}
          >
            {/* Concrete Data Signal */}
            <motion.div
              className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100/80 border border-brand-200 text-brand-800 text-xs md:text-sm font-semibold'
              variants={childVariants}
            >
              <Icon name='shield-check' className='w-4 h-4 text-brand-600' />
              <span>35 Produk Bank &amp; BPR • Mengacu TBP LPS 2026</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold font-display text-slate-900 tracking-tight leading-[1.15]'
              variants={childVariants}
            >
              Kalkulator Deposito: Simulasi &amp; Hitung{' '}
              <span className='text-brand-600'>Bunga Bersih</span> Semua Bank
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className='text-base md:text-lg text-slate-600 max-w-xl leading-relaxed'
              variants={childVariants}
            >
              Gunakan kalkulator bunga deposito ini untuk simulasi deposito secara akurat setelah
              PPh Final 20%, susun rencana anggaran bulanan dari bunganya, dan bandingkan suku bunga
              bank digital, konvensional, hingga BPR beserta status penjaminan LPS.
            </motion.p>

            {/* CTAs */}
            <motion.div className='flex flex-wrap items-center gap-4 pt-2' variants={childVariants}>
              <button
                type='button'
                className='btn btn-primary px-7 py-3.5 h-auto text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 border-0 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2'
                onClick={onScrollToDepositClick}
              >
                <span>Mulai Hitung</span>
                <Icon name='arrow-right' className='w-4 h-4' />
              </button>

              <a
                href='#perbandingan-deposito'
                onClick={(e) => handleGoalClick(e, '#perbandingan-deposito')}
                className='px-5 py-3.5 rounded-xl border border-slate-200 bg-white hover:border-brand-300 hover:text-brand-700 text-slate-700 text-sm sm:text-base font-semibold transition-colors'
              >
                Bandingkan Rate Bank
              </a>
            </motion.div>
          </motion.div>

          {/* Right Visual Image */}
          <motion.div
            className='lg:col-span-5 flex justify-center items-center'
            variants={imageVariants}
          >
            <div className='w-full max-w-md p-4 sm:p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-slate-200/80 shadow-elevated flex items-center justify-center overflow-hidden'>
              <HeroImage />
            </div>
          </motion.div>
        </div>

        {/* Interactive 3-Step Onboarding Goal Strip */}
        <div className='mt-8 md:mt-10 pt-6 border-t border-slate-200/80'>
          <div className='flex flex-wrap items-center justify-between gap-2 mb-4'>
            <div className='inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800'>
              <Icon name='sparkles' className='w-4 h-4 text-brand-600 flex-shrink-0' />
              <span>Baru pertama kali? Pilih fitur sesuai kebutuhan Anda:</span>
            </div>
            <span className='text-xs text-slate-500'>
              3 langkah praktis dari hitung hingga bandingkan bank
            </span>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-3.5'>
            {ONBOARDING_GOALS.map((goal) => (
              <a
                key={goal.href}
                href={goal.href}
                onClick={(e) => handleGoalClick(e, goal.href, goal.isPrimary)}
                className={`group p-4 rounded-2xl border transition-all flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  goal.isPrimary
                    ? 'bg-white border-brand-300 shadow-card hover:shadow-hover hover:border-brand-500'
                    : 'bg-white/90 border-slate-200/90 shadow-card hover:shadow-hover hover:border-brand-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-colors ${
                    goal.isPrimary
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-brand-50 text-brand-700 border-brand-100 group-hover:bg-brand-100'
                  }`}
                >
                  <Icon name={goal.icon} className='w-5 h-5' />
                </div>

                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-center gap-2 mb-1'>
                    <span className='text-[11px] font-bold uppercase tracking-wider text-brand-700'>
                      {goal.step}
                    </span>
                    {goal.badge && (
                      <span className='px-2 py-0.5 rounded-full bg-brand-100 text-brand-800 text-[10px] font-bold'>
                        {goal.badge}
                      </span>
                    )}
                  </div>
                  <div className='text-sm font-bold text-slate-900 group-hover:text-brand-700 transition-colors flex items-center justify-between gap-1'>
                    <span>{goal.title}</span>
                    <Icon
                      name='arrow-right'
                      className='w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all flex-shrink-0'
                    />
                  </div>
                  <p className='text-xs text-slate-600 mt-1 leading-relaxed'>{goal.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  )
}

export default Hero
