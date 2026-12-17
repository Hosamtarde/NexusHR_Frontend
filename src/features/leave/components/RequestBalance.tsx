import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { remaining } from '../balance'
import { useLeaveTypes, useYearBalances } from '../hooks'
import { dictionary } from '../i18n'

interface Props {
  userId: number
  leaveTypeId: number
  year: number
  days: number
  enabled: boolean
}

export function RequestBalance({ userId, leaveTypeId, year, days, enabled }: Props) {
  const { t } = useI18n(dictionary)
  const types = useLeaveTypes()
  const balances = useYearBalances(year, enabled)

  if (!enabled || types.isPending || balances.isPending || balances.isError) return null

  const type = (types.data ?? []).find((item) => item.leave_type_id === leaveTypeId)
  const balance = (balances.data ?? []).find((item) => item.user_id === userId && item.leave_type_id === leaveTypeId)
  const left = balance ? remaining(balance) : 0
  const after = left - days

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-ink-800">{t('lb.ds.title')}</p>
      {type?.payment_type === 'unpaid' ? (
        <p className="text-sm text-ink-500">{t('lb.ds.unpaid')}</p>
      ) : !balance ? (
        <p className="text-sm text-ink-500">{t('lb.ds.none')}</p>
      ) : (
        <div className="flex flex-col gap-1 text-sm">
          <p className="text-ink-700">{t('lb.ds.left', { n: formatNumber(left) })}</p>
          <p className={cn('font-medium', after < 0 ? 'text-danger' : 'text-ink-700')}>{t('lb.ds.after', { n: formatNumber(after) })}</p>
        </div>
      )}
    </div>
  )
}
