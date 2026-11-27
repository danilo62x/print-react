import { useTranslation } from 'react-i18next'
import { PRODUCTION_STAGES, stageIndex } from '@/data/stages'
import type { ProductionStage } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  current: ProductionStage
  orientation?: 'horizontal' | 'vertical'
}

/** Stage progress timeline for an order (arte → ... → entregue). */
export default function ProductionTimeline({ current, orientation = 'horizontal' }: Props) {
  const { t } = useTranslation()
  const currentIdx = stageIndex(current)

  if (orientation === 'vertical') {
    return (
      <ol className="relative space-y-5 pl-2">
        {PRODUCTION_STAGES.map((stage, i) => {
          const done = i < currentIdx
          const active = i === currentIdx
          const color = done || active ? stage.color : undefined
          return (
            <li key={stage.id} className="relative flex items-start gap-3">
              {i < PRODUCTION_STAGES.length - 1 && (
                <span
                  className="absolute left-[15px] top-8 h-[calc(100%+4px)] w-0.5"
                  style={{ backgroundColor: done ? stage.color : 'var(--tx-border)' }}
                />
              )}
              <span
                className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                style={{
                  borderColor: color ?? 'var(--tx-border)',
                  backgroundColor: done ? stage.color : 'var(--tx-card-bg)',
                  color: done ? '#fff' : active ? stage.color : 'var(--tx-text-muted)',
                }}
              >
                <IconBase name={done ? 'check' : stage.icon} size={15} />
              </span>
              <div className="pt-1">
                <p className={`text-sm font-medium ${active ? 'text-heading' : 'text-body'}`}>
                  {t(`stages.${stage.nameKey}`)}
                </p>
                {active && <p className="text-xs text-muted">{t('production.currentStage')}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    )
  }

  return (
    <div className="flex items-center">
      {PRODUCTION_STAGES.map((stage, i) => {
        const done = i < currentIdx
        const active = i === currentIdx
        return (
          <div key={stage.id} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full border-2"
                style={{
                  borderColor: done || active ? stage.color : 'var(--tx-border)',
                  backgroundColor: done ? stage.color : 'var(--tx-card-bg)',
                  color: done ? '#fff' : active ? stage.color : 'var(--tx-text-muted)',
                }}
              >
                <IconBase name={done ? 'check' : stage.icon} size={14} />
              </span>
              <span className={`text-[11px] font-medium ${active ? 'text-heading' : 'text-muted'}`}>
                {t(`stages.${stage.nameKey}`)}
              </span>
            </div>
            {i < PRODUCTION_STAGES.length - 1 && (
              <span
                className="mx-1 mb-5 h-0.5 flex-1"
                style={{ backgroundColor: i < currentIdx ? stage.color : 'var(--tx-border)' }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
