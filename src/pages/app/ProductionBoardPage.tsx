import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { PRODUCTION_STAGES, nextStage } from '@/data/stages'
import { ordersByStage } from '@/data/query'
import type { Order } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import ProductionCard from '@/components/print/ProductionCard'
import OrderDrawer from '@/components/print/OrderDrawer'
import IconBase from '@/components/ui/IconBase'

export default function ProductionBoardPage() {
  const { t } = useTranslation()
  usePageTitle(t('production.title'))
  const orders = usePrintStore((s) => s.orders)
  const advance = usePrintStore((s) => s.advanceProductionStatus)
  const notify = useUiStore((s) => s.notifySuccess)
  const [active, setActive] = useState<Order | null>(null)

  const grouped = useMemo(() => ordersByStage(orders), [orders])

  function handleAdvance(id: number) {
    const order = orders.find((o) => o.id === id)
    const next = order ? nextStage(order.stage) : null
    advance(id)
    if (next) notify(t('production.advancedTo', { stage: t(`stages.${next}`) }))
  }

  return (
    <>
      <PageHeader title={t('production.title')} subtitle={t('production.subtitle')} />

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PRODUCTION_STAGES.map((stage) => {
          const list = grouped[stage.id] ?? []
          return (
            <div
              key={stage.id}
              className="flex w-72 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg p-3 surface-card"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: stage.color }}
                  >
                    <IconBase name={stage.icon} size={15} />
                  </span>
                  <span className="text-sm font-semibold text-heading">{t(`stages.${stage.nameKey}`)}</span>
                </div>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
                  {list.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style={{ minHeight: 100 }}>
                {list.map((order) => (
                  <ProductionCard key={order.id} order={order} onAdvance={handleAdvance} onOpen={setActive} />
                ))}
                {list.length === 0 && (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-center text-xs text-muted">
                    {t('production.emptyColumn')}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <OrderDrawer order={active} onClose={() => setActive(null)} />
    </>
  )
}
