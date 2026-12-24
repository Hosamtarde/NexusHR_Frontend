import { PersonCell } from '@/components/shared'
import { StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatDateTime } from '@/lib/format'
import { dictionary } from '../i18n'
import { useRecruitmentLabels } from '../labels'
import type { Application } from '../types'

export function useApplicationColumns(): Column<Application>[] {
  const { t } = useI18n(dictionary)
  const { status } = useRecruitmentLabels()
  return [
    {
      key: 'applicant',
      header: t('rc.col.applicant'),
      mobile: 'primary',
      cell: (row) => <PersonCell name={row.applicant_name} subtitle={row.email} />,
    },
    { key: 'job', header: t('rc.col.job'), cell: (row) => row.applied_position },
    {
      key: 'date',
      header: t('rc.col.date'),
      cell: (row) => <span className="tabular text-ink-600">{formatDate(row.submission_date)}</span>,
    },
    {
      key: 'interview',
      header: t('rc.col.interview'),
      cell: (row) =>
        row.interview_at ? <span className="tabular text-ink-700">{formatDateTime(row.interview_at)}</span> : <span className="text-ink-400">—</span>,
    },
    {
      key: 'status',
      header: t('rc.col.status'),
      mobile: 'aside',
      cell: (row) => <StatusBadge value={status(row.application_status)} />,
    },
  ]
}
