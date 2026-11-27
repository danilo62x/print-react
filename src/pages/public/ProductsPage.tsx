import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { CATEGORIES } from '@/data/stages'
import { filterProducts, paginate, type ProductFilters } from '@/data/query'
import type { CategoryId } from '@/data/types'
import ProductCard from '@/components/print/ProductCard'
import FilterBar, { FilterSelect } from '@/components/print/FilterBar'
import EmptyState from '@/components/ui/EmptyState'
import Pagination from '@/components/ui/Pagination'

const PAGE_SIZE = 8

export default function ProductsPage() {
  const { t } = useTranslation()
  usePageTitle(t('products.title'))
  const products = usePrintStore((s) => s.products)
  const [params, setParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | ''>((params.get('cat') as CategoryId) || '')
  const [lead, setLead] = useState('')
  const [sort, setSort] = useState<ProductFilters['sort']>('popular')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const cat = (params.get('cat') as CategoryId) || ''
    setCategory(cat)
    setPage(1)
  }, [params])

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        query,
        category,
        maxLead: lead ? Number(lead) : undefined,
        sort,
      }),
    [products, query, category, lead, sort]
  )

  const { items, totalPages } = paginate(filtered, page, PAGE_SIZE)

  function onCategory(v: string) {
    if (v) params.set('cat', v)
    else params.delete('cat')
    setParams(params, { replace: true })
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-heading">{t('products.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('products.subtitle')}</p>
      </div>

      <FilterBar query={query} onQuery={(v) => { setQuery(v); setPage(1) }}>
        <FilterSelect value={category} onChange={onCategory} aria-label={t('products.filtersCategory')}>
          <option value="">{t('products.filtersCategory')}: {t('common.all')}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {t(`categories.${c.nameKey}`)}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={lead} onChange={(v) => { setLead(v); setPage(1) }} aria-label={t('products.filtersLead')}>
          <option value="">{t('products.leadAny')}</option>
          <option value="2">{t('products.leadFast')}</option>
          <option value="4">{t('products.leadMedium')}</option>
        </FilterSelect>
        <FilterSelect value={sort ?? 'popular'} onChange={(v) => setSort(v as ProductFilters['sort'])} aria-label={t('products.filtersSort')}>
          <option value="popular">{t('products.sortPopular')}</option>
          <option value="price-asc">{t('products.sortPriceAsc')}</option>
          <option value="price-desc">{t('products.sortPriceDesc')}</option>
          <option value="rating">{t('products.sortRating')}</option>
        </FilterSelect>
      </FilterBar>

      <p className="mb-4 text-sm text-muted">{t('products.resultsCount', { count: filtered.length })}</p>

      {items.length === 0 ? (
        <EmptyState icon="printer" title={t('products.empty')} description={t('products.emptyDesc')} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-10">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}
