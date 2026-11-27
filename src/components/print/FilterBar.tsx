import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface Props {
  query: string
  onQuery: (v: string) => void
  /** select / button children rendered to the right of the search box */
  children?: ReactNode
  placeholder?: string
}

/** Search input + slot for filter selects, used above grids and tables. */
export default function FilterBar({ query, onQuery, children, placeholder }: Props) {
  const { t } = useTranslation()
  return (
    <div className="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <IconBase name="search" size={16} />
        </span>
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder ?? t('common.search')}
          className="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pl-9 pr-3 text-sm text-body"
        />
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

interface SelectProps {
  value: string
  onChange: (v: string) => void
  children: ReactNode
  'aria-label'?: string
}

/** Compact themed select used inside FilterBar. */
export function FilterSelect({ value, onChange, children, ...rest }: SelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      {...rest}
    >
      {children}
    </select>
  )
}
