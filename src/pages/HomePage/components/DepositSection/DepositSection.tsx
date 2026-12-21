import { motion } from 'framer-motion'
import DepositCalculation, { CalculatorPrefill } from './DepositCalculation/DepositCalculation'
import DepositTypeSelector from './DepositTypeSelector'
import { useState } from 'react'
import { DepositType } from '@/constants/DepositType'
import { containerVariants, childVariants } from '@/constants/animations'
import { SectionGuideHeaderMeta } from '@/components/SectionGuideModal/SectionGuideModal'

interface DepositSectionProps {
  depositSectionRef: React.MutableRefObject<HTMLDivElement | null>
  calculatorPrefill?: CalculatorPrefill | null
}

const DepositSection = (props: DepositSectionProps) => {
  const { depositSectionRef, calculatorPrefill } = props
  const [selectedOption, setSelectedOption] = useState(DepositType.NONARO)

  return (
    <motion.section
      id='kalkulator-deposito'
      className='w-full py-16 md:py-24 bg-slate-50'
      ref={depositSectionRef}
      initial='hidden'
      whileInView='visible'
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
    >
      <div className='layout'>
        {/* Section Header */}
        <motion.div className='text-center max-w-2xl mx-auto mb-10' variants={childVariants}>
          <SectionGuideHeaderMeta sectionId='calculator' />
          <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold font-display text-slate-900 mb-3'>
            Kalkulator Bunga Deposito &amp; Simulasi Bersih
          </h2>
          <p className='text-slate-600 text-sm md:text-base leading-relaxed'>
            Lakukan simulasi deposito untuk skema Non-ARO, ARO, maupun ARO+—masukkan nominal
            simpanan dan tenor untuk melihat estimasi bunga bersih setelah potongan PPh Final 20%.
          </p>
        </motion.div>

        {/* Calculator Wrapper */}
        <div className='max-w-4xl mx-auto space-y-6'>
          <motion.div variants={childVariants}>
            <DepositTypeSelector
              selectedOption={selectedOption}
              setSelectedOption={(value) => setSelectedOption(value)}
            />
          </motion.div>

          <motion.div variants={childVariants}>
            <DepositCalculation selectedOption={selectedOption} prefill={calculatorPrefill} />
          </motion.div>
        </div>
      </div>
    </motion.section>
  )
}

export default DepositSection
