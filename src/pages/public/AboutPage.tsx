import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  const values = [
    { icon: 'shield-check', titleKey: 'about.value1Title', descKey: 'about.value1Desc' },
    { icon: 'zap', titleKey: 'about.value2Title', descKey: 'about.value2Desc' },
    { icon: 'message-circle', titleKey: 'about.value3Title', descKey: 'about.value3Desc' },
  ]
  const stats = [
    { value: '12', key: 'about.statYears' },
    { value: '8.500+', key: 'about.statClients' },
    { value: '120k', key: 'about.statPrints' },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-theme-md">
          <IconBase name="printer" size={26} />
        </span>
        <h1 className="mt-5 text-3xl font-bold text-heading">{t('about.title')}</h1>
        <p className="mt-2 text-muted">{t('about.subtitle')}</p>
        <p className="mx-auto mt-6 max-w-2xl text-sm text-body">{t('about.intro')}</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.key} className="surface-card rounded-2xl border p-6 text-center">
            <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{t(s.key)}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-brand-50 p-8 text-center dark:bg-brand-500/10">
        <h2 className="text-xl font-bold text-heading">{t('about.missionTitle')}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-body">{t('about.missionText')}</p>
      </div>

      <div className="mt-12">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {values.map((v) => (
            <div key={v.titleKey} className="surface-card rounded-2xl border p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={22} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-heading">{t(v.titleKey)}</h3>
              <p className="mt-2 text-sm text-muted">{t(v.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
