import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { CATEGORIES } from '@/data/stages'
import ProductCard from '@/components/print/ProductCard'
import IconBase from '@/components/ui/IconBase'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const products = usePrintStore((s) => s.products)
  const popular = products.filter((p) => p.popular).slice(0, 8)

  const steps = [
    { icon: 'palette', titleKey: 'home.step1Title', descKey: 'home.step1Desc' },
    { icon: 'upload-cloud', titleKey: 'home.step2Title', descKey: 'home.step2Desc' },
    { icon: 'printer', titleKey: 'home.step3Title', descKey: 'home.step3Desc' },
    { icon: 'truck', titleKey: 'home.step4Title', descKey: 'home.step4Desc' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
                <IconBase name="printer" size={14} /> {t('home.heroBadge')}
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{t('home.heroTitle')}</h1>
              <p className="mt-5 max-w-lg text-base text-muted">{t('home.heroSubtitle')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/produtos"
                  className="flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white shadow-theme-md transition hover:bg-brand-600"
                >
                  <IconBase name="shopping-cart" size={18} /> {t('home.heroCtaPrimary')}
                </Link>
                <Link
                  to="/orcamento"
                  className="flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-white dark:hover:bg-gray-800"
                >
                  <IconBase name="file-text" size={18} /> {t('home.heroCtaSecondary')}
                </Link>
              </div>
              <div className="mt-10 flex gap-8">
                {[
                  { value: '16+', key: 'home.statsProducts' },
                  { value: '48k', key: 'home.statsOrders' },
                  { value: '3 dias', key: 'home.statsLead' },
                ].map((s) => (
                  <div key={s.key}>
                    <p className="text-2xl font-bold text-heading">{s.value}</p>
                    <p className="text-xs text-muted">{t(s.key)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=720&h=560&fit=crop&q=70&auto=format"
                alt=""
                className="w-full rounded-3xl border border-themed object-cover shadow-theme-xl"
              />
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-themed bg-card-bg p-4 shadow-theme-lg surface-card sm:block">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
                    <IconBase name="check-circle" size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-heading">{t('stages.pronto')}</p>
                    <p className="text-xs text-muted">PED-2042</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.categoriesTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.categoriesSubtitle')}</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/produtos?cat=${cat.id}`}
              className="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl text-white transition group-hover:scale-110"
                style={{ backgroundColor: cat.color }}
              >
                <IconBase name={cat.icon} size={22} />
              </span>
              <span className="text-sm font-medium text-heading">{t(`categories.${cat.nameKey}`)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular products */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.popularTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.popularSubtitle')}</p>
          </div>
          <Link to="/produtos" className="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
            {t('common.viewAll')}
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card-bg surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.howTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.howSubtitle')}</p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.titleKey} className="relative text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={s.icon} size={26} />
                </span>
                <span className="absolute right-1/2 top-0 -translate-y-2 translate-x-10 text-xs font-bold text-brand-300">
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-heading">{t(s.titleKey)}</h3>
                <p className="mt-2 text-sm text-muted">{t(s.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-brand-500 px-8 py-12 text-center text-white sm:px-16">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('home.ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">{t('home.ctaSubtitle')}</p>
          <Link
            to="/produtos"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            {t('home.ctaButton')} <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
