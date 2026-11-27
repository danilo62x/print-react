import { useTranslation } from 'react-i18next'
import type { OptionType, Product } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

const TYPE_ICON: Record<OptionType, string> = {
  tamanho: 'ruler',
  papel: 'layers',
  acabamento: 'scissors',
  quantidade: 'package',
}

interface Props {
  product: Product
  /** selected value per option type */
  selected: Partial<Record<OptionType, string>>
  onChange: (type: OptionType, value: string) => void
}

/**
 * Renders one button group per option group (tamanho / papel / acabamento /
 * quantidade). Controlled — the parent owns the `selected` map and recomputes
 * price via computePrice on every change.
 */
export default function OptionPicker({ product, selected, onChange }: Props) {
  const { t } = useTranslation()

  return (
    <div className="space-y-5">
      {product.optionGroups.map((group) => {
        const current = selected[group.type] ?? group.defaultValue
        return (
          <div key={group.type}>
            <div className="mb-2 flex items-center gap-2">
              <IconBase name={TYPE_ICON[group.type]} size={15} className="text-muted" />
              <span className="text-sm font-medium text-heading">{t(`optionTypes.${group.labelKey}`)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.options.map((opt) => {
                const active = opt.value === current
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange(group.type, opt.value)}
                    className={`focus-ring rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
                        : 'border-themed text-body hover:border-brand-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
