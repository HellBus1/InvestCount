import { getImagePath } from '@/services/inputServices'

const HeroImage = () => {
  const GROW_MONEY_IMAGE = '/assets/images/grow_money.webp'
  const GROW_MONEY_IMAGE_BACK = '/assets/images/grow_money_back.webp'

  return (
    <div
      className='relative flex items-center justify-center w-full py-4 sm:py-6'
      data-hero-media='true'
    >
      {/* Background Rotated Card */}
      <img
        src={getImagePath(GROW_MONEY_IMAGE_BACK)}
        width={576}
        height={576}
        loading='lazy'
        decoding='async'
        fetchPriority='low'
        aria-hidden='true'
        className='w-56 sm:w-64 md:w-72 aspect-square rounded-2xl shadow-xl absolute rotate-6 opacity-75 object-cover'
        alt=''
      />
      {/* Foreground Main Card (LCP) */}
      <img
        src={getImagePath(GROW_MONEY_IMAGE)}
        width={576}
        height={576}
        loading='eager'
        decoding='sync'
        fetchPriority='high'
        data-hero-lcp='true'
        className='w-56 sm:w-64 md:w-72 aspect-square rounded-2xl shadow-2xl relative z-10 border-2 border-white/90 object-cover'
        alt='Ilustrasi pertumbuhan bunga deposito InvestCount'
      />
    </div>
  )
}

export default HeroImage
