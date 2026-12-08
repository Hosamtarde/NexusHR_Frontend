import { PersonCell } from '@/components/shared/Person'
import { Button, StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, fullName } from '@/lib/format'
import { dictionary } from '../i18n'
import { useRequestLabels } from '../labels'
import type { HrRequest, ReviewDecision } from '../types'

interface Options {
  showPerson?: boolean
  onDecide?: (request: HrRequest, decision: ReviewDecision) => void
}

export function useRequestColumns({ showPerson, onDecide }: Options): Column<HrRequest>[] {
  const { t } = useI18n(dictionary)
  const labels = useRequestLabels()

  return [
    ...(showPerson
      ? [
          {
            key: 'employee',
            header: t('rq.col.employee'),
            mobile: 'primary' as const,
            cell: (row: HrRequest) => <PersonCell userId={row.user_id} name={fullName(row.user)} src={row.user.profile_image} />,
          },
        ]
      : []),
    {
      key: 'request',
      header: t('rq.col.request'),
      mobile: showPerson ? 'meta' : 'primary',
      cell: (row) => (
        <span className="block">
          <span className="block font-medium text-ink-900">{labels.title(row)}</span>
          <span className="block text-xs text-ink-500">#{row.request_id}</span>
        </span>
      ),
    },
    {
      key: 'details',
      header: t('rq.col.details'),
      cell: (row) => <span className="line-clamp-2 max-w-xs text-ink-700">{labels.summary(row)}</span>,
    },
    {
      key: 'submitted',
      header: t('rq.col.submitted'),
      cell: (row) => <span className="tabular text-ink-600">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'status',
      header: t('rq.col.status'),
      mobile: 'aside',
      cell: (row) => <StatusBadge value={labels.statusLabel(row.request_status)} />,
    },
    ...(onDecide
      ? [
          {
            key: 'actions',
            header: t('rq.col.actions'),
            mobile: 'hidden' as const,
            align: 'end' as const,
            cell: (row: HrRequest) => (
              <span className="flex items-center justify-end gap-1.5">
                <Button size="sm" variant="dangerOutline" onClick={() => onDecide(row, 'rejected')}>
                  {t('act.reject')}
                </Button>
                <Button size="sm" onClick={() => onDecide(row, 'approved')}>
                  {t('act.approve')}
                </Button>
              </span>
            ),
          },
        ]
      : []),
  ]
}