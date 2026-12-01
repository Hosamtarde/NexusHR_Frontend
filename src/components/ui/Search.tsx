import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useI18n } from '@/i18n'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  label?: string
}

export function SearchInput({ value, onChange, placeholder, className, label }: SearchInputProps) {
  const { t } = useI18n()
  const hint = placeholder ?? t('act.search')
  const [draft, setDraft] = useState(value)
  const [synced, setSynced] = useState(value)
  const timer = useRef<number | undefined>(undefined)

  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const update = (next: string, immediate = false) => {
    setDraft(next)
    window.clearTimeout(timer.current)
    if (immediate) onChange(next)
    else timer.current = window.setTimeout(() => onChange(next), 250)
  }

  return (
    <div className={cn('relative col-span-2', className)}>
      <Search
        className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-ink-400"
        strokeWidth={1.75}
        aria-hidden
      />
      <input
        type="search"
        value={draft}
        onChange={(event) => update(event.target.value)}
        placeholder={hint}
        aria-label={label ?? hint}
        className="h-10 w-full rounded-control border border-ink-200 bg-white ps-9 pe-8 text-base shadow-sm placeholder:text-ink-400 hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100 [&::-webkit-search-cancel-button]:hidden"
      />
      {draft && (
        <button
          type="button"
          onClick={() => update('', true)}
          className="absolute inset-y-0 end-2 my-auto grid size-6 place-items-center rounded text-ink-400 hover:text-ink-700"
          aria-label={t('act.clearSearch')}
        >
          <X className="size-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  )
}

export function FilterBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-2 border-b border-ink-100 p-3 sm:flex sm:flex-wrap sm:items-center sm:p-4', className)}>
      {children}
    </div>
  )
}
