import { useCallback } from 'react'
import {
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from 'recharts'
import { FilteredBank, CustomYAxisProps, CustomTooltipProps } from './depositRateComparisonProps'
import { getImagePath } from '@/services/inputServices'
import Icon from '@/components/Icon/Icon'
import {
  BANK_CATEGORY_LABELS,
  BankCategoryFilter,
  LPS_RATES,
  formatPercentId
} from '@/constants/lpsRates'

const BRAND_COLOR = '#059669'
const SOFT_DANGER_BAR = '#E06B74'
const LPS_BANK_LINE = '#64748B'
const LPS_BPR_LINE = '#334155'
const SLATE_DARK = '#1E293B'

const renderLpsLineLabel = (
  text: string,
  fill: string,
  align: 'start' | 'middle' | 'end',
  fontSize: number
) => {
  return ({ viewBox }: { viewBox?: { x?: number; y?: number } }) => {
    if (viewBox?.x === undefined || viewBox?.y === undefined) return <g />
    const dx = align === 'end' ? -4 : align === 'start' ? 4 : 0
    return (
      <text
        x={viewBox.x + dx}
        y={viewBox.y - 8}
        textAnchor={align}
        fill={fill}
        fontSize={fontSize}
        fontWeight={600}
      >
        {text}
      </text>
    )
  }
}

interface DepositRateChartProps {
  data: FilteredBank[]
  chartHeight: number
  xDomainMax: number
  isSmallScreen: boolean
  categoryFilter: BankCategoryFilter
}

const DepositRateChart = ({
  data,
  chartHeight,
  xDomainMax,
  isSmallScreen,
  categoryFilter
}: DepositRateChartProps) => {
  const renderCustomYAxisTick = useCallback(
    (props: CustomYAxisProps) => {
      const { payload, x, y } = props
      const bank = data.find((item) => item.bank === payload.value)

      if (!bank) return <></>

      const logoSize = isSmallScreen ? 22 : 30
      const logoX = isSmallScreen ? -26 : -36
      const textX = isSmallScreen ? -32 : -44
      const tickLabel =
        isSmallScreen && payload.value.length > 13
          ? `${payload.value.slice(0, 12)}…`
          : payload.value

      return (
        <g transform={`translate(${x},${y})`}>
          <a
            href={bank.website}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={`Buka RIPLAY dan halaman produk deposito resmi ${bank.displayName}`}
            className='cursor-pointer'
          >
            <title>{`Klik untuk buka RIPLAY / produk deposito resmi ${bank.displayName}`}</title>
            <image
              href={getImagePath(bank.logo)}
              x={logoX}
              y={-(logoSize / 2)}
              width={logoSize}
              height={logoSize}
              preserveAspectRatio='xMidYMid meet'
            />
            <text
              x={textX}
              y={0}
              dy={4}
              textAnchor='end'
              fill={SLATE_DARK}
              fontSize={isSmallScreen ? 11.5 : 14}
              fontWeight={600}
              className='hover:underline'
            >
              {tickLabel}
            </text>
          </a>
        </g>
      )
    },
    [data, isSmallScreen]
  )

  const renderCustomTooltip = useCallback((props: CustomTooltipProps) => {
    const { payload, active } = props

    if (!active || !payload || payload.length === 0) return <></>

    const bank = payload[0].payload

    return (
      <div className='bg-white p-3.5 rounded-xl shadow-elevated border border-slate-200 text-xs max-w-[260px]'>
        <div className='flex items-center gap-2.5 mb-2'>
          <img
            src={getImagePath(bank.logo)}
            alt={`Logo ${bank.bank}`}
            height={26}
            width={26}
            className='object-contain rounded'
          />
          <div className='min-w-0'>
            <div className='font-bold text-slate-900 truncate'>{bank.displayName}</div>
            <div className='text-[11px] text-slate-500'>{BANK_CATEGORY_LABELS[bank.category]}</div>
          </div>
        </div>
        <div className='flex items-center justify-between gap-4 py-1.5 border-y border-slate-100'>
          <span className='text-slate-600'>Suku Bunga</span>
          <strong
            className={`font-mono font-bold ${
              bank.lps.isGuaranteed ? 'text-brand-600' : 'text-rose-600'
            }`}
          >
            {formatPercentId(bank.interest)}% p.a.
          </strong>
        </div>
        <div className='mt-2'>
          {bank.lps.isGuaranteed ? (
            <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 font-semibold text-[11px]'>
              <Icon name='shield-check' className='w-3 h-3' />
              <span>Dijamin LPS (≤ {formatPercentId(bank.lps.threshold)}%)</span>
            </span>
          ) : (
            <div className='space-y-1'>
              <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-[11px]'>
                <Icon name='alert-triangle' className='w-3 h-3 text-rose-500' />
                <span>Tidak Dijamin LPS</span>
              </span>
              {bank.lps.reason && (
                <p className='text-[11px] text-rose-600 leading-snug'>{bank.lps.reason}</p>
              )}
            </div>
          )}
        </div>
        <p className='mt-2 text-[10px] text-slate-400'>
          Klik ikon atau nama bank untuk melihat RIPLAY resmi.
        </p>
      </div>
    )
  }, [])

  return (
    <ResponsiveContainer width='100%' height={chartHeight}>
      <BarChart
        data={data}
        layout='vertical'
        margin={{
          top: 26,
          right: isSmallScreen ? 44 : 52,
          left: isSmallScreen ? 0 : 20,
          bottom: 8
        }}
      >
        <XAxis
          type='number'
          domain={[0, xDomainMax]}
          tick={{ fontSize: isSmallScreen ? 11 : 13, fill: '#64748B' }}
          unit='%'
        />
        <YAxis
          type='category'
          dataKey='bank'
          tick={renderCustomYAxisTick}
          width={isSmallScreen ? 118 : 216}
        />
        {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
        {/* @ts-ignore */}
        {!isSmallScreen && <Tooltip content={renderCustomTooltip} />}

        <Bar dataKey='interest' radius={[0, 6, 6, 0]} maxBarSize={isSmallScreen ? 24 : 30}>
          {data.map((entry) => (
            <Cell
              key={entry.displayName}
              fill={entry.lps.isGuaranteed ? BRAND_COLOR : SOFT_DANGER_BAR}
            />
          ))}
          <LabelList
            dataKey='interest'
            position='right'
            formatter={(val: number) => `${formatPercentId(val)}%`}
            fontSize={isSmallScreen ? 11.5 : 13}
            fontWeight='700'
            fill='#0F172A'
          />
        </Bar>

        {categoryFilter !== 'bpr' && (
          <ReferenceLine
            x={LPS_RATES.bankUmumIdr}
            stroke={LPS_BANK_LINE}
            strokeDasharray='4 4'
            strokeWidth={isSmallScreen ? 1.75 : 1.5}
            ifOverflow='extendDomain'
            label={renderLpsLineLabel(
              isSmallScreen
                ? `Bank ${formatPercentId(LPS_RATES.bankUmumIdr)}%`
                : `LPS Bank ${formatPercentId(LPS_RATES.bankUmumIdr)}%`,
              LPS_BANK_LINE,
              isSmallScreen && categoryFilter === 'all' ? 'end' : 'middle',
              isSmallScreen ? 10.5 : 12
            )}
          />
        )}

        {(categoryFilter === 'bpr' || categoryFilter === 'all') && (
          <ReferenceLine
            x={LPS_RATES.bprIdr}
            stroke={LPS_BPR_LINE}
            strokeDasharray='2 3'
            strokeWidth={isSmallScreen ? 1.75 : 1.5}
            ifOverflow='extendDomain'
            label={renderLpsLineLabel(
              isSmallScreen
                ? `BPR ${formatPercentId(LPS_RATES.bprIdr)}%`
                : `LPS BPR ${formatPercentId(LPS_RATES.bprIdr)}%`,
              LPS_BPR_LINE,
              isSmallScreen && categoryFilter === 'all' ? 'start' : 'middle',
              isSmallScreen ? 10.5 : 12
            )}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  )
}

export default DepositRateChart
