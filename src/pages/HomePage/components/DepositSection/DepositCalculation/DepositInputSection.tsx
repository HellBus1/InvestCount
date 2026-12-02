import { useState, useEffect } from 'react'
import InputField from './InputField'
import { calculateInterest } from '@/services/depositServices'
import { motion } from 'framer-motion'
import { formatNumberWithCommas, parseAmountInputFromCommas } from '@/services/inputServices'
import { childVariants } from '@/constants/animations'

const QUICK_NOMINALS = [
  { label: 'Rp5 jt (0% PPh)', value: '5000000' },
  { label: 'Rp10 jt', value: '10000000' },
  { label: 'Rp100 jt', value: '100000000' },
  { label: 'Rp500 jt', value: '500000000' }
]

const QUICK_TENORS = ['1', '3', '6', '12']

interface DepositInputSectionProps {
  setInterest: (interest: number) => void
  taxRate: string
  setTaxRate: (taxRate: string) => void
  holdingMonths: string
  setHoldingMonths: (holdingMonths: string) => void
  amount: string
  setAmount: (amount: string) => void
  interestRate: string
  setInterestRate: (interestRate: string) => void
  onResetExternal?: () => void
}

const DepositInputSection = (props: DepositInputSectionProps) => {
  const EMPTY_STRING = ''
  const {
    setInterest,
    setTaxRate,
    holdingMonths,
    setHoldingMonths,
    amount,
    setAmount,
    interestRate,
    setInterestRate,
    onResetExternal
  } = props

  const [errors, setErrors] = useState({
    amount: EMPTY_STRING,
    interestRate: EMPTY_STRING,
    taxRate: EMPTY_STRING,
    holdingMonths: EMPTY_STRING
  })

  // Automatic Indonesian PPh Final rule (PP No. 131/2000): 0% for <= Rp7.500.000, 20% above
  const parsedNumericAmount = parseFloat(parseAmountInputFromCommas(amount)) || 0
  const effectiveTaxRate = parsedNumericAmount > 0 && parsedNumericAmount <= 7_500_000 ? '0' : '20'

  useEffect(() => {
    setTaxRate(effectiveTaxRate)
  }, [effectiveTaxRate, setTaxRate])

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setField: (value: string) => void,
    fieldName: string
  ) => {
    const value = e.target.value
    if (fieldName === 'amount') {
      const formattedValue = formatNumberWithCommas(value)
      setField(formattedValue)
    } else if (fieldName === 'interestRate') {
      setField(value.replace(',', '.'))
    } else {
      setField(value)
    }

    // Clear error
    setErrors((prev) => ({ ...prev, [fieldName]: EMPTY_STRING }))
  }

  const validateFields = () => {
    const newErrors = {
      amount: EMPTY_STRING,
      interestRate: EMPTY_STRING,
      taxRate: EMPTY_STRING,
      holdingMonths: EMPTY_STRING
    }
    let isValid = true
    const isNumberAndDecimalRegex = /^\d+(\.\d+)?$/

    if (!amount) {
      newErrors.amount = 'Nominal deposito wajib diisi'
      isValid = false
    } else if (!isNumberAndDecimalRegex.test(parseAmountInputFromCommas(amount))) {
      newErrors.amount = 'Format angka tidak valid'
      isValid = false
    } else if (parseFloat(parseAmountInputFromCommas(amount)) < 1000000) {
      newErrors.amount = 'Minimal penempatan Rp1.000.000'
      isValid = false
    }

    if (!interestRate) {
      newErrors.interestRate = 'Suku bunga wajib diisi'
      isValid = false
    } else if (!isNumberAndDecimalRegex.test(interestRate)) {
      newErrors.interestRate = 'Format suku bunga harus angka'
      isValid = false
    }

    if (!holdingMonths) {
      newErrors.holdingMonths = 'Tenor bulan wajib diisi'
      isValid = false
    } else if (parseFloat(holdingMonths) < 1) {
      newErrors.holdingMonths = 'Tenor minimal 1 bulan'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const doCalculateInterest = () => {
    if (validateFields()) {
      const stringAmount = amount.replace(/,/g, '')
      const normalizedRate = interestRate.replace(',', '.')
      const interest = calculateInterest(
        stringAmount,
        effectiveTaxRate,
        normalizedRate,
        holdingMonths
      )
      setInterest(parseFloat(interest))
    }
  }

  const isInterestRateEnabled = amount.length !== 0 && !errors.amount
  const isTaxRateEnabled = interestRate.length !== 0 && !errors.interestRate
  const isHoldingMonthsEnabled = holdingMonths.length !== 0 && !errors.holdingMonths

  useEffect(() => {
    if (isHoldingMonthsEnabled && (isInterestRateEnabled || isTaxRateEnabled)) {
      doCalculateInterest()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holdingMonths, interestRate, amount])

  const clearInput = () => {
    setAmount(EMPTY_STRING)
    setInterestRate(EMPTY_STRING)
    setTaxRate('20')
    setHoldingMonths(EMPTY_STRING)
    setInterest(0)
    setErrors({
      amount: EMPTY_STRING,
      interestRate: EMPTY_STRING,
      taxRate: EMPTY_STRING,
      holdingMonths: EMPTY_STRING
    })
    onResetExternal?.()
  }

  const applyQuickNominal = (rawNominal: string) => {
    setAmount(formatNumberWithCommas(rawNominal))
    setErrors((prev) => ({ ...prev, amount: EMPTY_STRING }))
    if (!interestRate) {
      setInterestRate('5.0')
    }
    if (!holdingMonths) {
      setHoldingMonths('12')
    }
  }

  const applyQuickTenor = (tenor: string) => {
    setHoldingMonths(tenor)
    setErrors((prev) => ({ ...prev, holdingMonths: EMPTY_STRING }))
    if (!amount) {
      setAmount(formatNumberWithCommas('100000000'))
    }
    if (!interestRate) {
      setInterestRate('5.0')
    }
  }

  return (
    <div className='space-y-4'>
      {/* 1-Click Quick Nominal & Tenor Chips */}
      <div className='p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <span className='text-[11px] font-semibold text-slate-600 mr-1'>Nominal cepat:</span>
          {QUICK_NOMINALS.map((preset) => {
            const isSelected = parseAmountInputFromCommas(amount) === preset.value
            return (
              <button
                key={preset.value}
                type='button'
                onClick={() => applyQuickNominal(preset.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:text-brand-700'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <div className='flex flex-wrap items-center gap-1.5'>
          <span className='text-[11px] font-semibold text-slate-600 mr-1'>Tenor cepat:</span>
          {QUICK_TENORS.map((tenor) => {
            const isSelected = holdingMonths === tenor
            return (
              <button
                key={tenor}
                type='button'
                onClick={() => applyQuickTenor(tenor)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:text-brand-700'
                }`}
              >
                {tenor} Bln
              </button>
            )
          })}
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        <motion.div variants={childVariants}>
          <InputField
            label='Jumlah Deposito'
            value={amount}
            onChange={(e) => handleInputChange(e, setAmount, 'amount')}
            placeholder='10.000.000'
            error={errors.amount}
            type='text'
            prefix='Rp'
            required={true}
          />
        </motion.div>

        <motion.div variants={childVariants}>
          <InputField
            label='Suku Bunga / Tahun'
            value={interestRate}
            onChange={(e) => handleInputChange(e, setInterestRate, 'interestRate')}
            placeholder='Contoh: 5.5'
            error={errors.interestRate}
            type='text'
            suffix='%'
            required={true}
          />
        </motion.div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        <motion.div variants={childVariants}>
          <InputField
            label='Lama Deposito (Tenor)'
            value={holdingMonths}
            onChange={(e) => handleInputChange(e, setHoldingMonths, 'holdingMonths')}
            placeholder='12'
            error={errors.holdingMonths}
            type='number'
            min={1}
            suffix='Bulan'
            required={true}
          />
        </motion.div>

        <motion.div variants={childVariants}>
          <InputField
            label='Pajak Bunga Deposito'
            value={effectiveTaxRate}
            onChange={(e) => handleInputChange(e, setTaxRate, 'taxRate')}
            placeholder='20%'
            error={errors.taxRate}
            helperText={
              effectiveTaxRate === '0'
                ? 'Bebas PPh Final (saldo ≤ Rp7,5 juta sesuai PP 131/2000)'
                : undefined
            }
            type='text'
            suffix='%'
            disabled={true}
            required={true}
          />
        </motion.div>
      </div>

      <div className='flex justify-end pt-1'>
        <button
          type='button'
          onClick={clearInput}
          className='text-xs font-semibold text-slate-500 hover:text-slate-800 hover:underline px-3 py-1.5 transition-colors'
        >
          Reset Perhitungan
        </button>
      </div>
    </div>
  )
}

export default DepositInputSection
