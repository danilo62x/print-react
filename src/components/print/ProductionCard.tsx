import { useTranslation } from 'react-i18next'
import type { Order } from '@/data/types'
import { clientName } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { formatCurrency, formatDate, daysUntil } from '@/lib/format'
import { isOverdue } from '@/data/query'
import IconBase from '@/components/ui/IconBase'

interface Props {
  order: Order
  onAdvance: (id: number) => void
  onOpen: (order: Order) => void
}

/** A single order card inside a production board column. */
export default function ProductionCard({ order, onAdvance, onOpen }: Props) {
  const { t, i18n } = useTranslation()
  const item = order.items[0]
  const overdue = isOverdue(order)
  const next = nextStage(order.stage)
  const remaining = daysUntil(order.deadline)

  return (
    <div className="surface-card rounded-xl border p-3 shadow-theme-xs transition hover:shadow-theme-md">
      <button type="button" onClick={() => onOpen(order)} className="block w-full text-left">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">{order.code}</span>
          {order.art ? (
            <IconBase name="file-image" size={14} className="text-success-500" />
          ) : (
            <IconBase name="image" size={14} className="text-gray-400" />
          )}
        </div>
        <p className="mt-1 line-clamp-1 text-sm font-medium text-heading">{item?.name}</p>
        <p className="mt-0.5 text-xs text-muted">{clientName(order.clientId)}</p>

        <div className="mt-2.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-heading">{formatCurrency(order.total, i18n.language)}</span>
          <span className={`inline-flex items-center gap-1 ${overdue ? 'text-error-500' : 'text-muted'}`}>
            <IconBase name="calendar" size={12} />
            {overdue ? t('orders.overdue') : t('orders.dueIn', { count: Math.max(0, remaining) })}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted">{formatDate(order.deadline, i18n.language)}</p>
      </button>

      {next && (
        <button
          type="button"
          onClick={() => onAdvance(order.id)}
          className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-themed text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
        >
          {t('production.advanceTo', { stage: t(`stages.${next}`) })}
          <IconBase name="arrow-right" size={13} />
        </button>
      )}
    </div>
  )
}
