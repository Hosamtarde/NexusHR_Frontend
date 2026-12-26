import { useMemo, useState } from 'react'
import { ListChecks, Plus } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel } from '@/components/shared/ListKit'
import { useList, type FilterDef } from '@/components/shared/useList'
import { ButtonLink, EmptyState } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useTaskColumns } from '../components/TaskColumns'
import { useTasks } from '../hooks'
import { dictionary } from '../i18n'
import { useTaskLabels } from '../labels'
import { useTaskPeople } from '../people'
import { taskPriorities, taskStatuses, type Task, type TasksMode } from '../types'
import { todayIso } from '../utils'

const titleKeys = {
  all: 'ts.all.title',
  mine: 'ts.mine.title',
  team: 'ts.team.title',
} as const satisfies Record<TasksMode, string>

function TasksListPage({ mode }: { mode: TasksMode }) {
  const { t } = useI18n(dictionary)
  const { user, role } = useAuth()
  const labels = useTaskLabels()
  const people = useTaskPeople()
  const query = useTasks()
  const [today] = useState(todayIso)
  const me = user?.user_id ?? -1
  const canCreate = role === 'hr_admin' || role === 'manager'

  const rows = useMemo(() => {
    if (!query.data) return undefined
    const source =
      mode === 'mine' && role !== 'employee'
        ? query.data.filter((task) => task.assignments?.some((item) => item.user_id === me))
        : query.data
    return source.slice().sort((a, b) => a.deadline.localeCompare(b.deadline))
  }, [query.data, mode, me, role])

  const showPeople = query.data?.some((task) => task.assignments) ?? false
  const unresolved = mode === 'mine' && role !== 'employee' && !showPeople && Boolean(query.data?.length)

  const filters: FilterDef<Task>[] = [
    {
      key: 'status',
      label: t('ts.col.status'),
      allLabel: t('ts.allStatuses'),
      options: taskStatuses.map((value) => ({ value, label: labels.statusText(value) })),
      test: (row, value) => row.task_status === value,
    },
    {
      key: 'priority',
      label: t('ts.col.priority'),
      allLabel: t('ts.allPriorities'),
      options: taskPriorities.map((value) => ({ value, label: labels.priorityText(value) })),
      test: (row, value) => row.task_priority === value,
    },
    ...(mode === 'mine'
      ? []
      : [
          {
            key: 'created',
            label: t('ts.createdBy'),
            allLabel: t('ts.createdAny'),
            options: [{ value: 'me', label: t('ts.createdMe') }],
            test: (row: Task, value: string) => value !== 'me' || row.assigned_by === me,
          },
        ]),
  ]

  const list = useList<Task>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => row.task_title,
    filters,
  })

  const columns = useTaskColumns({ refOf: people.refOf, today, showPeople })

  const newTask = (
    <ButtonLink to="/tasks/new" icon={Plus}>
      {t('ts.new')}
    </ButtonLink>
  )

  return (
    <div>
      <PageHeader title={t(titleKeys[mode])} actions={canCreate ? newTask : undefined} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.task_id}
        rowHref={(row) => `/tasks/${row.task_id}`}
        rowLabel={(row) => row.task_title}
        caption={t(titleKeys[mode])}
        searchPlaceholder={t('ts.search')}
        noun="task"
        empty={
          <EmptyState
            icon={ListChecks}
            title={t(unresolved ? 'ts.mine.unknown' : mode === 'mine' ? 'ts.empty.mine' : 'ts.empty.title')}
            description={unresolved ? t('ts.mine.unknownDesc') : undefined}
            action={canCreate ? newTask : undefined}
          />
        }
      />
    </div>
  )
}

export function AllTasksPage() {
  return <TasksListPage mode="all" />
}

export function MyTasksPage() {
  return <TasksListPage mode="mine" />
}

export function TeamTasksPage() {
  return <TasksListPage mode="team" />
}
