import { Badge, Panel, Progress } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatNumber } from '@/lib/format'
import { entitled, isLow, remaining } from '../balance'
import { dictionary } from '../i18n'
import type { LeaveBalance } from '../types'

interface Props {
  balance: LeaveBalance
  name: string
}

export function BalanceCard({ balance, name }: Props) {
  const { t } = useI18n(dictionary)
  const total = entitled(balance)
  const low = isLow(balance)
  const stats = [
    { label: t('lb.total'), value: balance.total_days },
    { label: t('lb.carried'), value: balance.carried_over },
    { label: t('lb.used'), value: balance.used_days },
  ]

  return (
    <Panel
      title={name}
      actions={
        low ? (
          <Badge tone="warning" dot>
            {t('lb.low')}
          </Badge>
        ) : undefined
      }
    >
      <p className="tabular text-3xl font-bold tracking-tight text-ink-900">
        {formatNumber(remaining(balance))}
        <span className="ms-2 text-sm font-medium text-ink-500">{t('lb.of', { n: formatNumber(total) })}</span>
      </p>
      <Progress className="mt-4" value={total ? (balance.used_days / total) * 100 : 0} tone={low ? 'warning' : 'brand'} label={name} />
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        {stats.map((item) => (
          <div key={item.label}>
            <dt className="text-ink-500">{item.label}</dt>
            <dd className="tabular mt-0.5 font-semibold text-ink-900">{formatNumber(item.value)}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}
