import { useTranslation } from 'react-i18next'
import type { OptionType, Product } from '@/data/types'
import { computePrice, selectedQty } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  product: Product
  selected: Partial<Record<OptionType, string>>
}

/** Live price summary derived from the current option selection. */
export default function PriceCalculator({ product, selected }: Props) {
  const { t, i18n } = useTranslation()
  const total = computePrice(product, selected)
  const qty = selectedQty(product, selected)
  const unit = qty > 0 ? total / qty : total

  return (
    <div className="rounded-2xl border border-themed bg-brand-50/60 p-5 dark:bg-brand-500/10">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{t('product.estimatedTotal')}</span>
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <IconBase name="clock" size={13} />
          {t('product.leadDays', { count: product.leadDays })}
        </span>
      </div>
      <p className="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-400">
        {formatCurrency(total, i18n.language)}
      </p>
      <p className="mt-1 text-xs text-muted">
        {t('product.unitPrice', { qty: qty.toLocaleString(i18n.language), price: formatCurrency(unit, i18n.language) })}
      </p>
    </div>
  )
}
