import { useTranslation } from 'react-i18next'
import { getStage } from '@/data/stages'
import { getQuoteStatus } from '@/data/stages'
import type { ProductionStage, QuoteStatus } from '@/data/types'

interface StageProps {
  stage: ProductionStage
  size?: 'sm' | 'md'
}

/** Colored pill for an order's production stage. */
export function StageStatusPill({ stage, size = 'md' }: StageProps) {
  const { t } = useTranslation()
  const s = getStage(stage)
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${s.color}1f`, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
      {t(`stages.${s.nameKey}`)}
    </span>
  )
}

interface QuoteProps {
  status: QuoteStatus
  size?: 'sm' | 'md'
}

/** Colored pill for a quote status. */
export function QuoteStatusPill({ status, size = 'md' }: QuoteProps) {
  const { t } = useTranslation()
  const s = getQuoteStatus(status)
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${s.color}1f`, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
      {t(`quoteStatus.${s.nameKey}`)}
    </span>
  )
}
