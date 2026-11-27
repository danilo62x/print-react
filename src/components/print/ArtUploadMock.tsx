import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

export interface MockArt {
  name: string
  sizeKb: number
  kind: 'image' | 'pdf'
}

interface Props {
  value?: MockArt | null
  onChange?: (art: MockArt | null) => void
}

/**
 * Fake drag-and-drop dropzone. Reads the dropped/selected file name & size but
 * never uploads — it just surfaces a realistic "art received" state.
 */
export default function ArtUploadMock({ value, onChange }: Props) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  function accept(file: File) {
    const kind: MockArt['kind'] = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image'
    onChange?.({ name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)), kind })
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) accept(file)
  }

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-themed bg-card-bg p-4 surface-card">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name={value.kind === 'pdf' ? 'file-text' : 'file-image'} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-heading">{value.name}</p>
          <p className="text-xs text-muted">{value.sizeKb.toLocaleString()} KB · {t('art.received')}</p>
        </div>
        <button
          type="button"
          onClick={() => onChange?.(null)}
          className="text-gray-400 transition hover:text-error-500"
          aria-label={t('art.remove')}
        >
          <IconBase name="trash" size={18} />
        </button>
      </div>
    )
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
        dragging ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed hover:border-brand-300'
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase name="upload-cloud" size={24} />
      </span>
      <p className="mt-4 text-sm font-medium text-heading">{t('art.dropTitle')}</p>
      <p className="mt-1 text-xs text-muted">{t('art.dropHint')}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) accept(file)
        }}
      />
    </div>
  )
}
