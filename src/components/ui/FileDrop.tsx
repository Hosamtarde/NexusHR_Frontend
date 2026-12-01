import { useRef, useState } from 'react'
import { FileText, Upload } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useI18n } from '@/i18n'

interface FileDropProps {
  file: File | null
  onChange: (file: File | null) => void
  accept?: string
  maxSizeMb?: number
  hint?: string
  error?: string
  onError?: (message: string | undefined) => void
}

export function FileDrop({ file, onChange, accept = '.pdf', maxSizeMb = 5, hint, error, onError }: FileDropProps) {
  const { t } = useI18n()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const take = (candidate: File | undefined) => {
    if (!candidate) return
    if (accept === '.pdf' && !candidate.name.toLowerCase().endsWith('.pdf')) {
      onError?.(t('file.pdfOnly'))
      return
    }
    if (candidate.size > maxSizeMb * 1024 * 1024) {
      onError?.(t('file.tooLarge', { n: maxSizeMb }))
      return
    }
    onError?.(undefined)
    onChange(candidate)
  }

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-surface border border-ink-200 bg-ink-25 p-3">
        <span className="grid size-10 place-items-center rounded-control bg-danger-bg text-danger">
          <FileText className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-ink-900" dir="ltr">
            {file.name}
          </p>
          <p className="text-sm text-ink-500">{(file.size / 1024 / 1024).toFixed(2)} {t('file.mb')}</p>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded-control px-2.5 py-1.5 text-sm font-medium text-ink-600 hover:bg-ink-100"
        >
          {t('act.remove')}
        </button>
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          take(event.dataTransfer.files[0])
        }}
        className={cn(
          'flex w-full flex-col items-center gap-2 rounded-surface border-2 border-dashed px-4 py-7 text-center transition-colors',
          dragging ? 'border-brand-500 bg-brand-50' : error ? 'border-danger-border bg-danger-bg/40' : 'border-ink-200 bg-ink-25 hover:border-brand-300 hover:bg-brand-50/50',
        )}
      >
        <Upload className="size-6 text-brand-600" strokeWidth={1.5} />
        <span className="font-medium text-ink-800">{t('file.drop')}</span>
        <span className="text-sm text-ink-500">{hint ?? t('file.hint', { n: maxSizeMb })}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => take(event.target.files?.[0])}
      />
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  )
}
