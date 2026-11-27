import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePrintStore } from '@/stores/print'
import { computeMetrics, ordersByCategory, ordersSeries } from '@/data/query'
import { CATEGORIES, ACTIVE_STAGES } from '@/data/stages'
import { BEST_SELLERS } from '@/data/mock'
import { productById, clientName } from '@/data/mock'
import { formatCurrency, formatCompact, formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import { StageStatusPill } from '@/components/print/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const orders = usePrintStore((s) => s.orders)

  const m = computeMetrics(orders)
  const series = ordersSeries()
  const catCounts = useMemo(() => ordersByCategory(orders), [orders])

  const recentOrders = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)
  const inProduction = orders.filter((o) => ACTIVE_STAGES.includes(o.stage)).slice(0, 6)

  const ordersOptions: ApexOptions = {
    chart: { stacked: false },
    xaxis: { categories: series.categories },
    yaxis: [
      { labels: { formatter: (v) => String(Math.round(v)) } },
      { opposite: true, labels: { formatter: (v) => formatCompact(v, lang) } },
    ],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }

  const donutCats = CATEGORIES.filter((c) => (catCounts[c.id] ?? 0) > 0)
  const donutOptions: ApexOptions = {
    chart: { type: 'donut' },
    labels: donutCats.map((c) => t(`categories.${c.nameKey}`)),
    colors: donutCats.map((c) => c.color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '65%' } } },
    dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.orders')} value={m.totalOrders} icon="package" accent="brand" trend="up" trendValue="9%" />
        <StatsCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="success" trend="up" trendValue="14%" />
        <StatsCard title={t('dashboard.kpis.inProduction')} value={m.inProduction} icon="printer" accent="warning" />
        <StatsCard title={t('dashboard.kpis.leadTime')} value={t('dashboard.leadDays', { count: m.avgLeadDays })} icon="clock" accent="info" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.ordersChartTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={320}
              series={[
                { name: t('dashboard.ordersLegend'), data: series.orders },
                { name: t('dashboard.revenueLegend'), data: series.revenue },
              ]}
              options={ordersOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.categoryChartTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={320} series={donutCats.map((c) => catCounts[c.id] ?? 0)} options={donutOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentOrders')}</h3>
            <Link to="/app/pedidos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('orders.code')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('orders.client')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('orders.stage')}</th>
                  <th className="pb-2 text-right font-medium">{t('orders.total')}</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-themed last:border-0">
                    <td className="py-3 pr-4 font-medium text-brand-600 dark:text-brand-400">{o.code}</td>
                    <td className="py-3 pr-4 text-muted">{clientName(o.clientId)}</td>
                    <td className="py-3 pr-4"><StageStatusPill stage={o.stage} size="sm" /></td>
                    <td className="py-3 text-right font-semibold text-heading">{formatCurrency(o.total, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.bestSellersTitle')}</h3>
          <ul className="mt-4 space-y-4">
            {BEST_SELLERS.map((b, i) => {
              const p = productById(b.productId)
              return (
                <li key={b.productId} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-muted">{i + 1}</span>
                  <div className="flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-heading">{p?.name}</p>
                    <p className="text-xs text-muted">{t('dashboard.soldCount', { count: b.sold })}</p>
                  </div>
                  <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCompact(b.revenue, lang)}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="mt-5 surface-card rounded-2xl border p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.inProductionTitle')}</h3>
          <Link to="/app/producao" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('dashboard.viewBoard')}</Link>
        </div>
        {inProduction.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noInProduction')}</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inProduction.map((o) => (
              <div key={o.id} className="rounded-xl border border-themed p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">{o.code}</span>
                  <StageStatusPill stage={o.stage} size="sm" />
                </div>
                <p className="mt-1.5 line-clamp-1 text-sm font-medium text-heading">{o.items[0]?.name}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-muted">
                  <span>{clientName(o.clientId)}</span>
                  <span className="inline-flex items-center gap-1">
                    <IconBase name="calendar" size={12} /> {formatDate(o.deadline, lang)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
