import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { ordersForClient } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Client } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { StageStatusPill } from '@/components/print/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function ClientsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('clients.title'))
  const clients = usePrintStore((s) => s.clients)
  const orders = usePrintStore((s) => s.orders)
  const [active, setActive] = useState<Client | null>(null)

  const clientOrders = active ? ordersForClient(orders, active.id) : []
  const totalSpent = clientOrders.reduce((s, o) => s + o.total, 0)

  const orderCount = useMemo(() => {
    const map: Record<number, number> = {}
    for (const o of orders) map[o.clientId] = (map[o.clientId] ?? 0) + 1
    return map
  }, [orders])

  const columns = useMemo<ColumnDef<Client, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('clients.name'),
        cell: (c) => (
          <div className="flex items-center gap-3">
            <Avatar src={c.row.original.avatar} name={c.row.original.name} size="sm" />
            <span className="font-medium text-heading">{c.row.original.name}</span>
          </div>
        ),
      },
      {
        id: 'contact',
        header: t('clients.contact'),
        accessorFn: (c) => c.email,
        cell: (c) => (
          <div>
            <p className="text-body">{c.row.original.email}</p>
            <p className="text-xs text-muted">{c.row.original.phone}</p>
          </div>
        ),
      },
      {
        accessorKey: 'type',
        header: t('clients.type'),
        cell: (c) => (
          <Badge color={c.row.original.type === 'empresa' ? 'brand' : 'gray'}>
            {c.row.original.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson')}
          </Badge>
        ),
      },
      { accessorKey: 'city', header: t('clients.city'), cell: (c) => <span className="text-muted">{c.row.original.city}</span> },
      {
        id: 'orders',
        header: t('clients.orders'),
        accessorFn: (c) => orderCount[c.id] ?? 0,
        cell: (c) => <span className="text-muted">{orderCount[c.row.original.id] ?? 0}</span>,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: (c) => (
          <button
            type="button"
            onClick={() => setActive(c.row.original)}
            className="inline-flex items-center gap-1 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:border-brand-300 hover:text-brand-600"
          >
            <IconBase name="eye" size={14} /> {t('clients.view')}
          </button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, orderCount]
  )

  return (
    <>
      <PageHeader title={t('clients.title')} subtitle={t('clients.subtitle')} />

      <DataTable columns={columns} data={clients} pageSize={10} />

      <ModalBase open={!!active} onClose={() => setActive(null)} title={active?.name} subtitle={active?.email} size="lg">
        {active && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar src={active.avatar} name={active.name} size="lg" />
              <div className="flex-1">
                <div className="flex flex-wrap gap-2">
                  <Badge color={active.type === 'empresa' ? 'brand' : 'gray'}>
                    {active.type === 'empresa' ? t('clients.typeCompany') : t('clients.typePerson')}
                  </Badge>
                  <Badge color="gray" icon="map-pin">{active.city}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted">{active.phone} · {active.company}</p>
              </div>
              <div className="rounded-xl border border-themed px-4 py-2 text-right">
                <p className="text-xs text-muted">{t('clients.totalSpent')}</p>
                <p className="text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(totalSpent, i18n.language)}</p>
              </div>
            </div>

            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t('clients.clientOrders')}</p>
              {clientOrders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-themed py-6 text-center text-sm text-muted">
                  {t('clients.noOrders')}
                </p>
              ) : (
                <ul className="space-y-2">
                  {clientOrders.map((o) => (
                    <li key={o.id} className="flex items-center justify-between rounded-xl border border-themed p-3">
                      <div>
                        <p className="text-sm font-medium text-heading">{o.code}</p>
                        <p className="text-xs text-muted">{o.items[0]?.name} · {formatDate(o.createdAt, i18n.language)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StageStatusPill stage={o.stage} size="sm" />
                        <span className="text-sm font-semibold text-heading">{formatCurrency(o.total, i18n.language)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
