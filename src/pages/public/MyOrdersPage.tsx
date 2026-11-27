import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { ordersForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import { getCategory } from '@/data/stages'
import ProductionTimeline from '@/components/print/ProductionTimeline'
import { StageStatusPill } from '@/components/print/StatusPill'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function MyOrdersPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('myOrders.title'))
  const orders = usePrintStore((s) => s.orders)
  const clients = usePrintStore((s) => s.clients)

  // Demo: view orders "as" a chosen client (the storefront has no per-user auth).
  const [clientId, setClientId] = useState(clients[0]?.id ?? 1)
  const myOrders = ordersForClient(orders, clientId)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading">{t('myOrders.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('myOrders.subtitle')}</p>
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">{t('myOrders.selectClient')}</label>
          <select
            value={clientId}
            onChange={(e) => setClientId(Number(e.target.value))}
            className="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          icon="package"
          title={t('myOrders.empty')}
          description={t('myOrders.emptyDesc')}
          action={
            <Link to="/produtos" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('quote.browseProducts')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {myOrders.map((order) => {
            const item = order.items[0]
            const cat = getCategory(item.category)
            return (
              <div key={order.id} className="surface-card rounded-2xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      <IconBase name={cat.icon} size={20} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-heading">{t('myOrders.orderCode', { code: order.code })}</p>
                      <p className="text-xs text-muted">{item.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <StageStatusPill stage={order.stage} />
                    <p className="mt-1 text-sm font-bold text-heading">{formatCurrency(order.total, i18n.language)}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
                  <span>{t('myOrders.placedOn', { date: formatDate(order.createdAt, i18n.language) })}</span>
                  <span>{t('myOrders.deliveryBy', { date: formatDate(order.deadline, i18n.language) })}</span>
                </div>

                <div className="mt-5 border-t border-themed pt-5">
                  <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-muted">{t('myOrders.trackTitle')}</p>
                  <ProductionTimeline current={order.stage} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
