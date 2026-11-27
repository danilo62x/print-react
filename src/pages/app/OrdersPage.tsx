import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { filterOrders } from '@/data/query'
import { CATEGORIES, PRODUCTION_STAGES } from '@/data/stages'
import { clientName } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { CategoryId, Order, ProductionStage } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar, { FilterSelect } from '@/components/print/FilterBar'
import { StageStatusPill } from '@/components/print/StatusPill'
import OrderDrawer from '@/components/print/OrderDrawer'
import IconBase from '@/components/ui/IconBase'

export default function OrdersPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('orders.title'))
  const orders = usePrintStore((s) => s.orders)

  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<ProductionStage | ''>('')
  const [category, setCategory] = useState<CategoryId | ''>('')
  const [days, setDays] = useState<string>('')
  const [active, setActive] = useState<Order | null>(null)

  const filtered = useMemo(
    () => filterOrders(orders, { query, stage, category, days: days ? Number(days) : null }),
    [orders, query, stage, category, days]
  )

  const columns = useMemo<ColumnDef<Order, any>[]>(
    () => [
      {
        accessorKey: 'code',
        header: t('orders.code'),
        cell: (c) => <span className="font-medium text-brand-600 dark:text-brand-400">{c.row.original.code}</span>,
      },
      {
        id: 'client',
        header: t('orders.client'),
        accessorFn: (o) => clientName(o.clientId),
      },
      {
        id: 'product',
        header: t('orders.product'),
        accessorFn: (o) => o.items[0]?.name ?? '',
        cell: (c) => <span className="line-clamp-1 text-body">{c.row.original.items[0]?.name}</span>,
      },
      {
        accessorKey: 'stage',
        header: t('orders.stage'),
        cell: (c) => <StageStatusPill stage={c.row.original.stage} size="sm" />,
      },
      {
        accessorKey: 'deadline',
        header: t('orders.deadline'),
        cell: (c) => <span className="text-muted">{formatDate(c.row.original.deadline, i18n.language)}</span>,
      },
      {
        accessorKey: 'total',
        header: t('orders.total'),
        cell: (c) => <span className="font-semibold text-heading">{formatCurrency(c.row.original.total, i18n.language)}</span>,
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
            <IconBase name="eye" size={14} /> {t('orders.view')}
          </button>
        ),
      },
    ],
    [t, i18n.language]
  )

  return (
    <>
      <PageHeader title={t('orders.title')} subtitle={t('orders.subtitle')} />

      <FilterBar query={query} onQuery={setQuery}>
        <FilterSelect value={stage} onChange={(v) => setStage(v as ProductionStage | '')} aria-label={t('orders.filterStage')}>
          <option value="">{t('orders.filterStage')}: {t('common.all')}</option>
          {PRODUCTION_STAGES.map((s) => (
            <option key={s.id} value={s.id}>{t(`stages.${s.nameKey}`)}</option>
          ))}
        </FilterSelect>
        <FilterSelect value={category} onChange={(v) => setCategory(v as CategoryId | '')} aria-label={t('orders.filterCategory')}>
          <option value="">{t('orders.filterCategory')}: {t('common.all')}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{t(`categories.${c.nameKey}`)}</option>
          ))}
        </FilterSelect>
        <FilterSelect value={days} onChange={setDays} aria-label={t('orders.filterPeriod')}>
          <option value="">{t('orders.periodAll')}</option>
          <option value="30">{t('orders.period30')}</option>
          <option value="90">{t('orders.period90')}</option>
        </FilterSelect>
      </FilterBar>

      <DataTable columns={columns} data={filtered} searchable={false} pageSize={10} />

      <OrderDrawer order={active} onClose={() => setActive(null)} />
    </>
  )
}
