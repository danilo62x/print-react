import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { filterQuotes } from '@/data/query'
import { QUOTE_STATUSES } from '@/data/stages'
import { clientName, productById } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Quote, QuoteStatus } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import FilterBar, { FilterSelect } from '@/components/print/FilterBar'
import { QuoteStatusPill } from '@/components/print/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function QuotesPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('quotes.title'))
  const quotes = usePrintStore((s) => s.quotes)
  const convert = usePrintStore((s) => s.convertQuoteToOrder)
  const notify = useUiStore((s) => s.notifySuccess)

  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<QuoteStatus | ''>('')

  const filtered = useMemo(() => filterQuotes(quotes, { query, status }), [quotes, query, status])

  function handleConvert(id: number) {
    const order = convert(id)
    if (order) notify(t('quotes.converted', { code: order.code }))
  }

  const columns = useMemo<ColumnDef<Quote, any>[]>(
    () => [
      {
        accessorKey: 'code',
        header: t('quotes.code'),
        cell: (c) => <span className="font-medium text-brand-600 dark:text-brand-400">{c.row.original.code}</span>,
      },
      { id: 'client', header: t('quotes.client'), accessorFn: (q) => clientName(q.clientId) },
      {
        id: 'product',
        header: t('quotes.product'),
        accessorFn: (q) => productById(q.productId)?.name ?? '',
        cell: (c) => <span className="line-clamp-1 text-body">{productById(c.row.original.productId)?.name}</span>,
      },
      {
        accessorKey: 'qty',
        header: t('quotes.qty'),
        cell: (c) => <span className="text-muted">{c.row.original.qty.toLocaleString(i18n.language)}</span>,
      },
      {
        accessorKey: 'estimate',
        header: t('quotes.estimate'),
        cell: (c) => <span className="font-semibold text-heading">{formatCurrency(c.row.original.estimate, i18n.language)}</span>,
      },
      {
        accessorKey: 'status',
        header: t('quotes.status'),
        cell: (c) => <QuoteStatusPill status={c.row.original.status} size="sm" />,
      },
      {
        accessorKey: 'createdAt',
        header: t('quotes.created'),
        cell: (c) => <span className="text-muted">{formatDate(c.row.original.createdAt, i18n.language)}</span>,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: (c) => {
          const q = c.row.original
          if (q.orderId) {
            return <span className="text-xs text-muted">{t('quotes.alreadyOrder')}</span>
          }
          return (
            <button
              type="button"
              onClick={() => handleConvert(q.id)}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-600"
            >
              <IconBase name="arrow-right" size={14} /> {t('quotes.convert')}
            </button>
          )
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language]
  )

  return (
    <>
      <PageHeader title={t('quotes.title')} subtitle={t('quotes.subtitle')} />

      <FilterBar query={query} onQuery={setQuery}>
        <FilterSelect value={status} onChange={(v) => setStatus(v as QuoteStatus | '')} aria-label={t('quotes.filterStatus')}>
          <option value="">{t('quotes.filterStatus')}: {t('common.all')}</option>
          {QUOTE_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>{t(`quoteStatus.${s.nameKey}`)}</option>
          ))}
        </FilterSelect>
      </FilterBar>

      <DataTable columns={columns} data={filtered} searchable={false} pageSize={10} />
    </>
  )
}
