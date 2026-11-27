import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'

function Field({ label, defaultValue, type = 'text' }: { label: string; defaultValue?: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-heading">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
      />
    </div>
  )
}

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)

  const [notifs, setNotifs] = useState({ newOrder: true, newQuote: true, stageChange: true, marketing: false })

  const SaveButton = (
    <div className="mt-6 flex justify-end">
      <button
        type="button"
        onClick={() => notify(t('settings.saved'))}
        className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {t('common.save')}
      </button>
    </div>
  )

  const tabs = [
    {
      label: t('settings.tabProfile'),
      icon: 'user',
      content: (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('settings.profileName')} defaultValue={user?.name} />
            <Field label={t('settings.profileEmail')} defaultValue={user?.email} type="email" />
            <Field label={t('settings.profileRole')} defaultValue={user?.role} />
          </div>
          {SaveButton}
        </div>
      ),
    },
    {
      label: t('settings.tabShop'),
      icon: 'printer',
      content: (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('settings.shopName')} defaultValue="Gráfica Express" />
            <Field label={t('settings.shopPhone')} defaultValue="(11) 4000-1000" />
            <div className="sm:col-span-2">
              <Field label={t('settings.shopAddress')} defaultValue="Av. da Impressão, 1000 — São Paulo, SP" />
            </div>
          </div>
          {SaveButton}
        </div>
      ),
    },
    {
      label: t('settings.tabPricing'),
      icon: 'dollar',
      content: (
        <div>
          <p className="mb-4 text-sm text-muted">{t('settings.pricingIntro')}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t('settings.pricingMargin')} defaultValue="35" type="number" />
            <Field label={t('settings.pricingUrgent')} defaultValue="20" type="number" />
            <Field label={t('settings.pricingMinOrder')} defaultValue="50" type="number" />
          </div>
          {SaveButton}
        </div>
      ),
    },
    {
      label: t('settings.tabNotifications'),
      icon: 'bell',
      content: (
        <div>
          <ul className="divide-y divide-themed">
            {[
              { key: 'newOrder', label: t('settings.notifNewOrder') },
              { key: 'newQuote', label: t('settings.notifNewQuote') },
              { key: 'stageChange', label: t('settings.notifStageChange') },
              { key: 'marketing', label: t('settings.notifMarketing') },
            ].map((row) => (
              <li key={row.key} className="flex items-center justify-between py-4">
                <span className="text-sm text-body">{row.label}</span>
                <SwitchToggle
                  checked={notifs[row.key as keyof typeof notifs]}
                  onChange={(v) => setNotifs((s) => ({ ...s, [row.key]: v }))}
                />
              </li>
            ))}
          </ul>
          {SaveButton}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-5">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
      </div>
    </>
  )
}
