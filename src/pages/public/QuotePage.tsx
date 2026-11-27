import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { getCategory } from '@/data/stages'
import { computePrice, defaultSelection, selectedQty } from '@/data/query'
import { productImages } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import type { OptionType } from '@/data/types'
import { TextField, TextAreaField, SelectField } from '@/components/ui/FormikField'
import OptionPicker from '@/components/print/OptionPicker'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

const SPEC_TYPES: OptionType[] = ['tamanho', 'papel', 'acabamento', 'quantidade']

export default function QuotePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('quote.title'))
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const removeItem = useCartStore((s) => s.remove)
  const add = useCartStore((s) => s.add)
  const products = usePrintStore((s) => s.products)
  const notify = useUiStore((s) => s.notifySuccess)

  // Inline estimator
  const [productId, setProductId] = useState<number | ''>('')
  const estimator = products.find((p) => p.id === productId)
  const [selected, setSelected] = useState<Partial<Record<OptionType, string>>>({})

  const estimate = useMemo(() => (estimator ? computePrice(estimator, selected) : 0), [estimator, selected])

  function chooseProduct(id: number | '') {
    setProductId(id)
    const p = products.find((pr) => pr.id === id)
    setSelected(p ? defaultSelection(p) : {})
  }

  function addEstimate() {
    if (!estimator) return
    add({
      productId: estimator.id,
      slug: estimator.slug,
      name: estimator.name,
      category: estimator.category,
      image: productImages(estimator.imageSeed)[0],
      specs: selected,
      qty: selectedQty(estimator, selected),
      price: computePrice(estimator, selected),
    })
    notify(t('quote.estimateAdded'))
  }

  const schema = Yup.object({
    name: Yup.string().required(t('quote.errors.name')),
    email: Yup.string().email(t('quote.errors.email')).required(t('quote.errors.email')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-heading">{t('quote.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('quote.subtitle')}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: estimator + items */}
        <div className="space-y-8 lg:col-span-2">
          {/* Inline estimator */}
          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('quote.estimate')}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-heading">{t('quote.product')}</label>
                <select
                  value={productId}
                  onChange={(e) => chooseProduct(e.target.value ? Number(e.target.value) : '')}
                  className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
                >
                  <option value="">{t('quote.selectProduct')}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {estimator && (
                <>
                  <OptionPicker
                    product={estimator}
                    selected={selected}
                    onChange={(type, value) => setSelected((s) => ({ ...s, [type]: value }))}
                  />
                  <div className="flex items-center justify-between rounded-xl border border-themed bg-brand-50/60 p-4 dark:bg-brand-500/10">
                    <div>
                      <p className="text-xs text-muted">{t('product.estimatedTotal')}</p>
                      <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">
                        {formatCurrency(estimate, i18n.language)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addEstimate}
                      className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
                    >
                      <IconBase name="plus" size={16} /> {t('quote.addEstimate')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('quote.cartTitle')}</h2>
            {items.length === 0 ? (
              <EmptyState
                icon="shopping-cart"
                title={t('quote.cartEmpty')}
                description={t('quote.cartEmptyDesc')}
                action={
                  <Link to="/produtos" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                    {t('quote.browseProducts')}
                  </Link>
                }
              />
            ) : (
              <ul className="mt-4 space-y-3">
                {items.map((it) => {
                  const cat = getCategory(it.category)
                  return (
                    <li key={it.id} className="flex gap-3 rounded-xl border border-themed p-3">
                      <img src={it.image} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-heading">{it.name}</p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {SPEC_TYPES.filter((type) => it.specs[type]).map((type) => (
                            <span key={type} className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-body dark:bg-gray-800">
                              {it.specs[type]}
                            </span>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {t(`categories.${cat.nameKey}`)} · {it.qty.toLocaleString(i18n.language)} un
                        </p>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <span className="text-sm font-bold text-heading">{formatCurrency(it.price, i18n.language)}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(it.id)}
                          className="text-gray-400 transition hover:text-error-500"
                          aria-label={t('quote.removeItem')}
                        >
                          <IconBase name="trash" size={16} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right: summary + contact */}
        <div className="space-y-6">
          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('quote.summary')}</h2>
            <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
              <span className="text-sm text-muted">{t('quote.itemsTotal')}</span>
              <span className="text-xl font-bold text-brand-600 dark:text-brand-400">{formatCurrency(total, i18n.language)}</span>
            </div>
          </div>

          <div className="surface-card rounded-2xl border p-5">
            <h2 className="text-base font-semibold text-heading">{t('quote.contactData')}</h2>
            <Formik
              initialValues={{ name: '', email: '', phone: '', message: '' }}
              validationSchema={schema}
              onSubmit={(_values, { resetForm }) => {
                notify(t('quote.submitted'))
                resetForm()
              }}
            >
              <Form className="mt-4 space-y-4">
                <TextField name="name" label={t('quote.name')} />
                <TextField name="email" label={t('quote.email')} type="email" />
                <TextField name="phone" label={t('quote.phone')} />
                <TextAreaField name="message" label={t('quote.message')} rows={3} placeholder={t('quote.messagePlaceholder')} />
                <button
                  type="submit"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  <IconBase name="file-text" size={16} /> {t('quote.submit')}
                </button>
              </Form>
            </Formik>
          </div>
        </div>
      </div>
    </div>
  )
}
