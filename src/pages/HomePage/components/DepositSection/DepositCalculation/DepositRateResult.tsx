import { getRupiahFormat } from '@/services/inputServices'
import { LPS_RATES, formatPercentId } from '@/constants/lpsRates'
import Icon from '@/components/Icon/Icon'

interface DepositRateResultProps {
  interest: number
  month: number
  taxRate?: string
  interestRate?: string
  principalAmount?: number
}

const getCalculatorLpsHint = (rate: number, principal: number) => {
  if (rate <= 0) return null
  if (principal > LPS_RATES.maxGuaranteedBalance) {
    return {
      tone: 'warning' as const,
      text: `Saldo > ${getRupiahFormat(LPS_RATES.maxGuaranteedBalance)}: kelebihan saldo tidak dijamin LPS.`
    }
  }
  if (rate <= LPS_RATES.bankUmumIdr) {
    return {
      tone: 'safe' as const,
      text: `Bunga ≤ ${formatPercentId(LPS_RATES.bankUmumIdr)}% p.a. masuk batas penjaminan LPS Bank Umum & BPR.`
    }
  }
  if (rate <= LPS_RATES.bprIdr) {
    return {
      tone: 'caution' as const,
      text: `Bunga di atas TBP Bank Umum (${formatPercentId(LPS_RATES.bankUmumIdr)}%), hanya dijamin LPS jika di BPR (maks. ${formatPercentId(LPS_RATES.bprIdr)}%).`
    }
  }
  return {
    tone: 'warning' as const,
    text: `Bunga > ${formatPercentId(LPS_RATES.bprIdr)}% p.a. melebihi batas penjaminan LPS (Bank Umum & BPR).`
  }
}

const DepositRateResult = (props: DepositRateResultProps) => {
  const { interest, month, taxRate = '20', interestRate = '', principalAmount = 0 } = props
  const hasResult = interest > 0
  const isTaxExempt = taxRate === '0'
  const parsedRate = parseFloat(interestRate.replace(',', '.')) || 0
  const lpsHint = hasResult ? getCalculatorLpsHint(parsedRate, principalAmount) : null

  return (
    <div className='w-full p-6 rounded-2xl bg-gradient-to-br from-brand-50/90 via-white to-slate-50 border border-brand-200/80 shadow-card relative overflow-hidden'>
      {/* Signature Accent Line */}
      <div className='absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-brand-500 to-brand-400' />

      <div className='flex items-center gap-2 mb-2'>
        <div className='w-7 h-7 rounded-lg bg-brand-100 flex items-center justify-center text-brand-700'>
          <Icon name='coins' className='w-4 h-4' />
        </div>
        <span className='text-xs font-bold text-brand-800'>Estimasi Bunga Bersih</span>
      </div>

      <div className='my-3'>
        <div className='text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display tabular-nums text-slate-900 tracking-tight'>
          {hasResult ? getRupiahFormat(interest) : 'Rp 0'}
        </div>
        <p className='text-xs sm:text-sm font-medium text-slate-500 mt-1'>
          Untuk tenor <span className='text-brand-700 font-semibold'>{month || 0} bulan</span>
        </p>
      </div>

      <div className='pt-3 border-t border-slate-200/60 space-y-2 text-[11px] text-slate-500'>
        <div className='flex items-center gap-1.5'>
          <Icon name='shield-check' className='w-3.5 h-3.5 text-brand-600 flex-shrink-0' />
          <span>
            {isTaxExempt
              ? 'Bebas PPh Final 0% (simpanan ≤ Rp7,5 juta sesuai PP 131/2000)'
              : 'Sudah memperhitungkan potongan PPh Final 20%'}
          </span>
        </div>

        {lpsHint && (
          <div
            className={`flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg border ${
              lpsHint.tone === 'safe'
                ? 'bg-brand-50/80 border-brand-200 text-brand-800'
                : lpsHint.tone === 'caution'
                  ? 'bg-amber-50/90 border-amber-200 text-amber-800'
                  : 'bg-rose-50/90 border-rose-200 text-rose-800'
            }`}
          >
            <Icon
              name={lpsHint.tone === 'safe' ? 'shield-check' : 'alert-triangle'}
              className='w-3.5 h-3.5 flex-shrink-0 mt-0.5'
            />
            <span>{lpsHint.text}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default DepositRateResult
