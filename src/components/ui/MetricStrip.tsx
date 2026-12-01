import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { toneDot, type Tone } from '@/lib/tones'

interface Metric {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: Tone
  to?: string
}

export function MetricStrip({ items, className }: { items: Metric[]; className?: string }) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 overflow-hidden rounded-surface border border-ink-200 bg-white sm:grid-cols-3',
        items.length >= 5 ? 'lg:grid-cols-6' : 'lg:grid-cols-4',
        className,
      )}
    >
      {items.map((item) => {
        const body = (
          <>
            <span className="flex items-center gap-1.5 text-sm text-ink-600">
              {item.tone && <span className={cn('size-1.5 rounded-full', toneDot(item.tone))} aria-hidden />}
              {item.label}
            </span>
            <span className="tabular mt-1.5 block text-2xl font-semibold text-ink-900 sm:text-3xl">{item.value}</span>
            {item.hint && <span className="mt-1 block text-sm text-ink-500">{item.hint}</span>}
          </>
        )
        const classes =
          '-mb-px -ms-px block border-b border-s border-ink-100 px-4 py-4 sm:px-5 sm:py-5 transition-colors'
        return item.to ? (
          <Link key={item.label} to={item.to} className={cn(classes, 'hover:bg-brand-50/60')}>
            {body}
          </Link>
        ) : (
          <div key={item.label} className={classes}>
            {body}
          </div>
        )
      })}
    </div>
  )
}
