import BudgetPlannerSection from '@/pages/HomePage/components/BudgetPlannerSection/BudgetPlannerSection'
import DepositRateComparisonSection from '@/pages/HomePage/components/DepositRateComparisonSection/DepositRateComparisonSection'
import DepositSection from '@/pages/HomePage/components/DepositSection/DepositSection'
import Footer from '@/components/Footer/Footer'
import Hero from '@/pages/HomePage/components/Hero/Hero'
import LPSSection from '@/pages/HomePage/components/LPSSection/LPSSection'
import TrustBadgesSection from '@/pages/HomePage/components/TrustBadgesSection/TrustBadgesSection'
import SEOContentSection from '@/pages/HomePage/components/SEOContentSection/SEOContentSection'
import { useSEO } from '@/hooks/useSEO'
import { getHomeSeo } from '@/seo/seoContract'
import { useRef, useState } from 'react'
import { CalculatorPrefill } from '@/pages/HomePage/components/DepositSection/DepositCalculation/DepositCalculation'

const HomePage = () => {
  const depositSectionRef = useRef<HTMLDivElement | null>(null)
  const [calculatorPrefill, setCalculatorPrefill] = useState<CalculatorPrefill | null>(null)

  useSEO(getHomeSeo())

  const handleScrollToDeposit = () => {
    depositSectionRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  const handleSimulateFromComparison = (payload: {
    interestRate: string
    holdingMonths: string
    amount?: string
    sourceBank: string
  }) => {
    setCalculatorPrefill({
      ...payload,
      requestId: Date.now()
    })
    depositSectionRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <>
      <Hero onScrollToDepositClick={handleScrollToDeposit} />
      <TrustBadgesSection />
      <DepositSection depositSectionRef={depositSectionRef} calculatorPrefill={calculatorPrefill} />
      <DepositRateComparisonSection onSimulateInCalculator={handleSimulateFromComparison} />
      <BudgetPlannerSection />
      <LPSSection />
      <SEOContentSection />
      <Footer />
    </>
  )
}

export default HomePage
