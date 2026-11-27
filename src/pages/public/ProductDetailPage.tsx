import { useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { findProduct, productImages } from '@/data/mock'
import { getCategory } from '@/data/stages'
import { computePrice, defaultSelection, selectedQty } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { OptionType } from '@/data/types'
import Breadcrumb from '@/components/ui/Breadcrumb'
import OptionPicker from '@/components/print/OptionPicker'
import PriceCalculator from '@/components/print/PriceCalculator'
import ArtUploadMock, { type MockArt } from '@/components/print/ArtUploadMock'
import ProductCard from '@/components/print/ProductCard'
import IconBase from '@/components/ui/IconBase'
import NotFoundPage from '@/pages/app/NotFoundPage'

export default function ProductDetailPage() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams()
  const navigate = useNavigate()
  const product = findProduct(slug ?? '')
  usePageTitle(product?.name)

  const products = usePrintStore((s) => s.products)
  const add = useCartStore((s) => s.add)
  const notify = useUiStore((s) => s.notifySuccess)

  const [selected, setSelected] = useState<Partial<Record<OptionType, string>>>(
    product ? defaultSelection(product) : {}
  )
  const [activeImg, setActiveImg] = useState(0)
  const [art, setArt] = useState<MockArt | null>(null)

  const images = useMemo(() => (product ? productImages(product.imageSeed, 4) : []), [product])
  const related = useMemo(
    () => (product ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4) : []),
    [products, product]
  )

  if (!product) return <NotFoundPage />

  const cat = getCategory(product.category)

  function addToOrder() {
    if (!product) return
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      image: images[0],
      specs: selected,
      qty: selectedQty(product, selected),
      price: computePrice(product, selected),
    })
    notify(t('product.added'))
    navigate('/orcamento')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('product.breadcrumbHome'), href: '/' },
          { label: t('product.breadcrumbProducts'), href: '/produtos' },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="overflow-hidden rounded-2xl border border-themed bg-gray-100 dark:bg-gray-800">
            <img src={images[activeImg]} alt={product.name} className="aspect-[4/3] w-full object-cover" />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {images.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImg(i)}
                className={`overflow-hidden rounded-xl border-2 transition ${
                  i === activeImg ? 'border-brand-500' : 'border-transparent'
                }`}
              >
                <img src={img} alt="" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Config */}
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
            style={{ backgroundColor: cat.color }}
          >
            <IconBase name={cat.icon} size={12} strokeWidth={2.2} />
            {t(`categories.${cat.nameKey}`)}
          </span>
          <h1 className="mt-3 text-2xl font-bold text-heading">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted">
            <span className="inline-flex items-center gap-1">
              <IconBase name="star" size={15} className="text-warning-500" />
              {t('product.ratingReviews', { rating: product.rating.toFixed(1), count: product.reviews })}
            </span>
          </div>
          <p className="mt-4 text-sm text-muted">{product.description}</p>

          <div className="mt-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{t('product.configure')}</h2>
            <OptionPicker
              product={product}
              selected={selected}
              onChange={(type, value) => setSelected((s) => ({ ...s, [type]: value }))}
            />
          </div>

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('product.uploadArt')}</h2>
            <ArtUploadMock value={art} onChange={setArt} />
            <p className="mt-2 text-xs text-muted">{t('product.uploadArtHint')}</p>
          </div>

          <div className="mt-6">
            <PriceCalculator product={product} selected={selected} />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={addToOrder}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-sm transition hover:bg-brand-600"
            >
              <IconBase name="shopping-cart" size={18} /> {t('product.addToOrder')}
            </button>
            <Link
              to="/orcamento"
              className="flex h-12 items-center justify-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('product.buyNow')}
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-heading">{t('product.relatedTitle')}</h2>
          <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
