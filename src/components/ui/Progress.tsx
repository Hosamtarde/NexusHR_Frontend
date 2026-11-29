import { cn } from '@/lib/cn'

interface ProgressProps {
  value: number
  tone?: 'brand' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
  label?: string
  showValue?: boolean
  className?: string
}

export function Progress({ value, tone = 'brand', size = 'sm', label, showValue, className }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const fill = { brand: 'bg-brand-600', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' }[tone]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn('flex-1 overflow-hidden rounded-full bg-ink-100', size === 'sm' ? 'h-1.5' : 'h-2.5')}
      >
        <div className={cn('h-full rounded-full transition-[width]', fill)} style={{ width: `${clamped}%` }} />
      </div>
      {showValue && <span className="tabular w-10 shrink-0 text-end text-sm text-ink-700">{Math.round(clamped)}%</span>}
    </div>
  )
}
