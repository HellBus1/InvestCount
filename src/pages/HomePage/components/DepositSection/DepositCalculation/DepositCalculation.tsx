import { useEffect, useState } from 'react'
import DepositInputSection from './DepositInputSection'
import DepositRateResult from './DepositRateResult'
import { DepositType } from '@/constants/DepositType'
import NetWorthSimulationModal from '../NetWorthSimulationModal/NetWorthSimulationModal'
import Icon from '@/components/Icon/Icon'
import { formatNumberWithCommas, parseAmountInputFromCommas } from '@/services/inputServices'

export interface CalculatorPrefill {
  amount?: string
  interestRate: string
  holdingMonths: string
  sourceBank: string
  requestId: number
}

interface DepositCalculationProps {
  selectedOption: string
  prefill?: CalculatorPrefill | null
}

const DepositCalculation = (props: DepositCalculationProps) => {
  const EMPTY_STRING = ''
  const [interest, setInterest] = useState(0)
  const [interestRate, setInterestRate] = useState(EMPTY_STRING)
  const [taxRate, setTaxRate] = useState(EMPTY_STRING)
  const [holdingMonths, setHoldingMonths] = useState(EMPTY_STRING)
  const [showModal, setShowModal] = useState(false)
  const [amount, setAmount] = useState(EMPTY_STRING)
  const [activePrefillNote, setActivePrefillNote] = useState<string | null>(null)
  const { selectedOption, prefill } = props

  useEffect(() => {
    if (!prefill) return
    if (prefill.amount) {
      setAmount(formatNumberWithCommas(prefill.amount))
    } else if (!amount) {
      setAmount(formatNumberWithCommas('100000000'))
    }
    setInterestRate(prefill.interestRate)
    setHoldingMonths(prefill.holdingMonths)
    setActivePrefillNote(
      `Menggunakan rate ${prefill.interestRate.replace('.', ',')}% p.a. dari ${prefill.sourceBank}`
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.requestId])

  const getZeroFromEmptyNumberString = (numberString: string) => {
    const ZERO = 0
    return numberString.length <= ZERO ? ZERO : parseFloat(numberString)
  }

  const parsedPrincipal = parseFloat(parseAmountInputFromCommas(amount)) || 0

  const isAroPlusEligible =
    interest > 0 &&
    amount.length > 0 &&
    interestRate.length > 0 &&
    taxRate.length > 0 &&
    holdingMonths.length > 0 &&
    selectedOption === DepositType.AROPLUS

  return (
    <div className='w-full rounded-2xl bg-white border border-slate-200/90 shadow-card p-6 md:p-8'>
      {activePrefillNote && (
        <div className='mb-5 px-3.5 py-2.5 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-between gap-2 text-xs font-semibold text-brand-800'>
          <div className='flex items-center gap-2 min-w-0'>
            <Icon name='sparkles' className='w-4 h-4 text-brand-600 flex-shrink-0' />
            <span className='truncate'>{activePrefillNote}</span>
          </div>
          <button
            type='button'
            onClick={() => setActivePrefillNote(null)}
            aria-label='Tutup info simulasi bank'
            className='p-1 rounded-lg text-brand-700 hover:bg-brand-100 transition-colors flex-shrink-0'
          >
            <Icon name='close' className='w-3.5 h-3.5' />
          </button>
        </div>
      )}

      <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
        {/* Input Controls */}
        <div className='lg:col-span-7'>
          <DepositInputSection
            setInterest={setInterest}
            taxRate={taxRate}
            setTaxRate={setTaxRate}
            holdingMonths={holdingMonths}
            setHoldingMonths={setHoldingMonths}
            amount={amount}
            setAmount={setAmount}
            interestRate={interestRate}
            setInterestRate={setInterestRate}
            onResetExternal={() => setActivePrefillNote(null)}
          />
        </div>

        {/* Results & Action */}
        <div className='lg:col-span-5 flex flex-col gap-4'>
          <DepositRateResult
            interest={interest}
            month={getZeroFromEmptyNumberString(holdingMonths)}
            taxRate={taxRate}
            interestRate={interestRate}
            principalAmount={parsedPrincipal}
          />

          <button
            type='button'
            className={`btn w-full py-3 h-auto rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
              isAroPlusEligible
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-card border-0'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
            onClick={() => setShowModal(true)}
            disabled={!isAroPlusEligible}
          >
            <Icon name='chart-bar' className='w-4 h-4' />
            <span>Simulasi Proyeksi Kekayaan</span>
          </button>

          <p className='text-xs text-center text-slate-500'>
            {selectedOption === DepositType.AROPLUS
              ? 'Klik tombol di atas untuk melihat tabel compounding tahunan.'
              : 'Pilih tipe ARO+ untuk mengaktifkan simulasi bunga majemuk.'}
          </p>

          {selectedOption === DepositType.AROPLUS && showModal && (
            <NetWorthSimulationModal
              amount={amount}
              interestRate={interestRate}
              taxRate={taxRate}
              holdingMonths={holdingMonths}
              setShowModal={setShowModal}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default DepositCalculation
