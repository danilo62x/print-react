import { useTranslation } from 'react-i18next'
import type { Order, OptionType } from '@/data/types'
import { clientById } from '@/data/mock'
import { nextStage } from '@/data/stages'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import Drawer from '@/components/ui/Drawer'
import ProductionTimeline from './ProductionTimeline'
import { StageStatusPill } from './StatusPill'
import ArtUploadMock from './ArtUploadMock'
import IconBase from '@/components/ui/IconBase'

interface Props {
  order: Order | null
  onClose: () => void
}

const SPEC_ORDER: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade']

export default function OrderDrawer({ order, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const advance = usePrintStore((s) => s.advanceProductionStatus)
  const attachArt = usePrintStore((s) => s.attachArt)
  const notify = useUiStore((s) => s.notifySuccess)

  // Always read the live order from the store so stage advances re-render.
  const live = usePrintStore((s) => (order ? s.orders.find((o) => o.id === order.id) : undefined)) ?? order
  if (!live) return <Drawer open={false} onClose={onClose} />

  const client = clientById(live.clientId)
  const next = nextStage(live.stage)

  return (
    <Drawer
      open={!!order}
      onClose={onClose}
      width="lg"
      title={live.code}
      subtitle={client?.name}
      footer={
        next && (
          <button
            type="button"
            onClick={() => {
              advance(live.id)
              notify(t('production.advancedTo', { stage: t(`stages.${next}`) }))
            }}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="arrow-right" size={16} />
            {t('production.advanceTo', { stage: t(`stages.${next}`) })}
          </button>
        )
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <StageStatusPill stage={live.stage} />
          <span className="text-sm text-muted">
            {t('orders.placedOn', { date: formatDate(live.createdAt, i18n.language) })}
          </span>
        </div>

        <div className="rounded-xl border border-themed p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t('orders.progress')}</p>
          <ProductionTimeline current={live.stage} orientation="vertical" />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t('orders.items')}</p>
          <ul className="space-y-3">
            {live.items.map((it, idx) => (
              <li key={idx} className="rounded-xl border border-themed p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-heading">{it.name}</p>
                  <p className="text-sm font-semibold text-heading">{formatCurrency(it.unitPrice * it.qty, i18n.language)}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SPEC_ORDER.filter((type) => it.specs[type]).map((type) => (
                    <span key={type} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800">
                      {t(`optionTypes.${type}`)}: {it.specs[type]}
                    </span>
                  ))}
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-body dark:bg-gray-800">
                    {t('orders.qty')}: {it.qty.toLocaleString(i18n.language)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t('orders.art')}</p>
          <ArtUploadMock
            value={live.art ? { name: live.art.name, sizeKb: live.art.sizeKb, kind: live.art.kind } : null}
            onChange={(art) => {
              if (art) {
                attachArt(live.id, art.name, art.kind, art.sizeKb)
                notify(t('art.attached'))
              }
            }}
          />
        </div>

        {live.notes && (
          <div className="rounded-xl border border-warning-200 bg-warning-50 p-4 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-500">
            <p className="font-medium">{t('orders.notes')}</p>
            <p className="mt-1">{live.notes}</p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-themed pt-4">
          <span className="text-sm text-muted">{t('orders.total')}</span>
          <span className="text-xl font-bold text-brand-600 dark:text-brand-400">{formatCurrency(live.total, i18n.language)}</span>
        </div>
      </div>
    </Drawer>
  )
}
