import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Notice({ tone = 'info', title, children }: { tone?: 'info' | 'warning' | 'danger' | 'success'; title?: string; children: ReactNode }) {
  const tones = {
    info: 'border-info-border bg-info-bg text-info',
    warning: 'border-warning-border bg-warning-bg text-warning',
    danger: 'border-danger-border bg-danger-bg text-danger',
    success: 'border-success-border bg-success-bg text-success',
  }
  return (
    <div className={cn('rounded-surface border px-4 py-3', tones[tone])} role="note">
      {title && <p className="font-semibold">{title}</p>}
      <div className={cn('text-base text-ink-800', title && 'mt-0.5')}>{children}</div>
    </div>
  )
}
