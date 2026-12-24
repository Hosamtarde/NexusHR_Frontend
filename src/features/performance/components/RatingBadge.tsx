import { Badge } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import { usePerformanceLabels } from '../labels'

interface RatingBadgeProps {
  value: number | null
}

export function RatingBadge({ value }: RatingBadgeProps) {
  const { rating } = usePerformanceLabels()
  if (value === null) return <span className="text-ink-400">—</span>
  const label = rating(value)
  return (
    <span className="flex items-center gap-2">
      <span className="tabular font-medium text-ink-900">{formatNumber(value)}%</span>
      <Badge tone={label.tone}>{label.label}</Badge>
    </span>
  )
}
