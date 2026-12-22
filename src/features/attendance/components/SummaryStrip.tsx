import { useI18n } from '@/i18n'
import { formatNumber } from '@/lib/format'
import { dictionary } from '../i18n'
import type { AttendanceRecord } from '../types'
import { summarize } from '../utils'

export function SummaryStrip({ records }: { records: readonly AttendanceRecord[] }) {
  const { t } = useI18n(dictionary)
  const sum = summarize(records)
  const items = [
    { key: 'present', label: t('at.sum.present'), value: sum.present },
    { key: 'late', label: t('at.sum.late'), value: sum.late },
    { key: 'absent', label: t('at.sum.absent'), value: sum.absent },
    { key: 'leave', label: t('at.sum.leave'), value: sum.onLeave },
    { key: 'hours', label: t('at.sum.hours'), value: sum.hours },
  ]
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map((item) => (
        <div key={item.key} className="rounded-surface border border-ink-200/80 bg-white p-4 shadow-card">
          <p className="text-sm text-ink-500">{item.label}</p>
          <p className="tabular mt-1 text-2xl font-semibold text-ink-900">{formatNumber(item.value)}</p>
        </div>
      ))}
    </div>
  )
}
