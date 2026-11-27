import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Product } from '@/data/types'
import { productImages } from '@/data/mock'
import { getCategory } from '@/data/stages'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const { t, i18n } = useTranslation()
  const image = productImages(product.imageSeed, 1)[0]
  const cat = getCategory(product.category)

  return (
    <Link
      to={`/produtos/${product.slug}`}
      className="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span
          className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-white"
          style={{ backgroundColor: cat.color }}
        >
          <IconBase name={cat.icon} size={12} strokeWidth={2.2} />
          {t(`categories.${cat.nameKey}`)}
        </span>
        {product.popular && (
          <span className="absolute right-3 top-3 rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white">
            {t('product.popular')}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-sm font-semibold text-heading group-hover:text-brand-600">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted">{product.description}</p>

        <div className="mt-3 flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <IconBase name="star" size={13} className="text-warning-500" />
            {product.rating.toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1">
            <IconBase name="clock" size={13} />
            {t('product.leadDays', { count: product.leadDays })}
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-themed pt-3">
          <div>
            <span className="block text-[11px] text-muted">{t('product.from')}</span>
            <span className="text-base font-bold text-brand-600 dark:text-brand-400">
              {formatCurrency(product.basePrice, i18n.language)}
            </span>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
            <IconBase name="arrow-right" size={16} />
          </span>
        </div>
      </div>
    </Link>
  )
}
