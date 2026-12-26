import { PersonStack, type PersonRef } from '@/components/shared/Person'
import { Badge, Progress, StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { dictionary } from '../i18n'
import { useTaskLabels } from '../labels'
import type { Task } from '../types'
import { isOverdue, progressOf } from '../utils'

interface TaskColumnsOptions {
  refOf: (userId: number) => PersonRef
  today: string
  showPeople: boolean
}

export function useTaskColumns({ refOf, today, showPeople }: TaskColumnsOptions): Column<Task>[] {
  const { t } = useI18n(dictionary)
  const labels = useTaskLabels()

  const assignees: Column<Task> = {
    key: 'assignees',
    header: t('ts.col.assignees'),
    cell: (row) => <PersonStack people={(row.assignments ?? []).map((item) => refOf(item.user_id))} showName />,
  }

  const progress: Column<Task> = {
    key: 'progress',
    header: t('ts.col.progress'),
    cell: (row) =>
      row.task_status === 'cancelled' ? (
        <span className="tabular text-sm text-ink-500">{t('ts.cancelledAt', { n: progressOf(row) ?? 0 })}</span>
      ) : (
        <Progress value={progressOf(row) ?? 0} showValue label={row.task_title} className="w-28" />
      ),
  }

  return [
    {
      key: 'task',
      header: t('ts.col.task'),
      mobile: 'primary',
      cell: (row) => (
        <span className="block max-w-[15rem]">
          <span className="block truncate px-1 font-medium text-ink-900">{row.task_title}</span>
          <span className="tabular block truncate px-1 text-xs text-ink-500">#{row.task_id}</span>
        </span>
      ),
    },
    ...(showPeople ? [assignees] : []),
    {
      key: 'deadline',
      header: t('ts.col.deadline'),
      cell: (row) => {
        const late = isOverdue(row, today)
        return (
          <span className={cn('tabular flex items-center gap-2 whitespace-nowrap', late ? 'font-medium text-danger' : 'text-ink-700')}>
            {formatDate(row.deadline)}
            {late && <Badge tone="danger">{t('ts.overdue')}</Badge>}
          </span>
        )
      },
    },
    {
      key: 'priority',
      header: t('ts.col.priority'),
      cell: (row) => <StatusBadge value={labels.priorityLabel(row.task_priority)} />,
    },
    {
      key: 'status',
      header: t('ts.col.status'),
      mobile: 'aside',
      cell: (row) => <StatusBadge value={labels.statusLabel(row.task_status)} />,
    },
    ...(showPeople ? [progress] : []),
  ]
}
