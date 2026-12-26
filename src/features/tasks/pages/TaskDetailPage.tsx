import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ListChecks, Pencil, RefreshCw, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { BackLink, DetailGrid, PersonCell, PersonStack, RichTimeline, type RichStep } from '@/components/shared'
import {
  Badge,
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  MenuItem,
  Panel,
  Popover,
  Progress,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate, formatDateTime, fullName } from '@/lib/format'
import { EditTaskModal } from '../components/EditTaskModal'
import { useRemoveTask, useSetTaskCompletion, useSetTaskStatus, useTask } from '../hooks'
import { dictionary } from '../i18n'
import { useTaskLabels } from '../labels'
import { useTaskPeople } from '../people'
import { completionStep, taskStatuses, type TaskStatus } from '../types'
import { canManageTask, daysLeft, isClosed, isOverdue, progressOf, subtreeOf, todayIso } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-surface border border-ink-200/80 bg-white p-5 shadow-card">
      <p className="mb-2 text-sm text-ink-500">{label}</p>
      {children}
    </div>
  )
}

export default function TaskDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const taskId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const { user, role } = useAuth()
  const labels = useTaskLabels()
  const people = useTaskPeople()
  const query = useTask(taskId)
  const setStatus = useSetTaskStatus()
  const setCompletion = useSetTaskCompletion()
  const remove = useRemoveTask()
  const [today] = useState(todayIso)
  const [pendingStatus, setPendingStatus] = useState<TaskStatus | null>(null)
  const [removing, setRemoving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState<number | null>(null)
  const me = user?.user_id ?? -1
  const team = useMemo(() => subtreeOf(people.rows, me), [people.rows, me])
  const task = query.data

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!task) {
    const status = errorStatus(query.error)
    if (status === 404 || status === 403) {
      return (
        <Panel>
          <EmptyState
            icon={ListChecks}
            title={t(status === 403 ? 'ts.detail.noAccess' : 'ts.detail.notFound')}
            action={
              <ButtonLink to="/tasks/mine" variant="secondary">
                {t('ts.detail.back')}
              </ButtonLink>
            }
          />
        </Panel>
      )
    }
    return (
      <Panel>
        <ErrorState onRetry={() => void query.refetch()} />
      </Panel>
    )
  }

  const canManage = canManageTask(task, { role, userId: me }, team)
  const mine = task.assignments?.find((item) => item.user_id === me)
  const reports = mine !== undefined || (!task.assignments && role === 'employee')
  const saved = setCompletion.data?.task_id === task.task_id ? setCompletion.data.completion_percentage : undefined
  const current = saved ?? mine?.completion_percentage ?? null
  const overall = progressOf(task)
  const creator = people.nameOf(task.assigned_by) || fullName(task.assigner)
  const closed = isClosed(task)
  const late = isOverdue(task, today)
  const left = daysLeft(task.deadline, today)
  const shown = value ?? current
  const backTo = role === 'hr_admin' ? '/tasks' : canManage ? '/tasks/team' : '/tasks/mine'
  const afterDelete = role === 'hr_admin' ? '/tasks' : '/tasks/team'

  const applyStatus = (next: TaskStatus) => {
    setStatus.mutate(
      { id: task.task_id, body: { status: next } },
      {
        onSuccess: () => toast.success(t('ts.detail.statusSaved'), labels.statusText(next)),
        onError: (error) => toast.error(error.message),
      },
    )
  }

  const changeStatus = (next: TaskStatus) => {
    if (next === task.task_status) return
    if (next === 'completed' || next === 'cancelled' || closed) setPendingStatus(next)
    else applyStatus(next)
  }

  const confirmStatus = () => {
    if (pendingStatus) applyStatus(pendingStatus)
    setPendingStatus(null)
  }

  const saveProgress = () => {
    if (shown === null) return
    setCompletion.mutate(
      { id: task.task_id, body: { completion_percentage: shown } },
      {
        onSuccess: () => {
          toast.success(t('ts.detail.progressSaved'))
          setValue(null)
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  const confirmDelete = () => {
    remove.mutate(task.task_id, {
      onSuccess: () => {
        toast.success(t('ts.detail.deleted'))
        navigate(afterDelete)
      },
      onError: (error) => {
        toast.error(error.message)
        setRemoving(false)
      },
    })
  }

  const dueChip = closed ? null : left < 0 ? (
    <Badge tone="danger">{t('ts.due.overdue')}</Badge>
  ) : left === 0 ? (
    <Badge tone="warning">{t('ts.due.today')}</Badge>
  ) : (
    <Badge>{t('ts.due.left', { n: left })}</Badge>
  )

  const cancelled = task.task_status === 'cancelled'
  const reached = task.task_status === 'to-do' ? 0 : task.task_status === 'completed' ? 2 : 1
  const steps: RichStep[] = [
    {
      title: t('ts.step.created'),
      time: formatDateTime(task.created_at),
      userId: task.assigned_by,
      name: creator,
      state: 'done',
    },
    cancelled
      ? { title: labels.statusText('cancelled'), state: 'done', tone: 'danger' }
      : { title: labels.statusText('in_progress'), state: reached >= 2 ? 'done' : reached === 1 ? 'current' : 'next', tone: 'brand' },
    ...(cancelled
      ? []
      : [{ title: labels.statusText('completed'), state: reached === 2 ? ('done' as const) : ('next' as const), tone: 'success' as const }]),
  ]

  const pendingTitle =
    pendingStatus === 'completed' ? t('ts.confirm.completeTitle') : pendingStatus === 'cancelled' ? t('ts.confirm.cancelTitle') : t('ts.confirm.reopenTitle')
  const pendingDesc =
    pendingStatus === 'completed' ? t('ts.confirm.completeDesc') : pendingStatus === 'cancelled' ? t('ts.confirm.cancelDesc') : t('ts.confirm.reopenDesc')

  return (
    <div>
      <BackLink to={backTo} label={t(role === 'hr_admin' ? 'ts.all.title' : canManage ? 'ts.team.title' : 'ts.mine.title')} />
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="tabular text-sm text-ink-500">{t('ts.detail.title', { id: task.task_id })}</p>
          <h1 className="text-2xl font-semibold text-ink-900">{task.task_title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge value={labels.statusLabel(task.task_status)} />
            <StatusBadge value={labels.priorityLabel(task.task_priority)} />
            {dueChip}
          </div>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <Popover
              trigger={({ toggle, open, id: menuId }) => (
                <Button variant="secondary" icon={RefreshCw} onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId}>
                  {t('ts.detail.status')}
                </Button>
              )}
            >
              {(close) =>
                taskStatuses
                  .filter((status) => status !== task.task_status)
                  .map((status) => (
                    <MenuItem
                      key={status}
                      onSelect={() => {
                        close()
                        changeStatus(status)
                      }}
                    >
                      {labels.statusText(status)}
                    </MenuItem>
                  ))
              }
            </Popover>
            <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
              {t('act.edit')}
            </Button>
            <Button variant="ghost" icon={Trash2} onClick={() => setRemoving(true)}>
              {t('ts.detail.delete')}
            </Button>
          </div>
        )}
      </header>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label={t('ts.col.deadline')}>
          <p className={cn('tabular text-xl font-semibold', late ? 'text-danger' : 'text-ink-900')}>{formatDate(task.deadline)}</p>
        </Fact>
        {overall !== null && (
          <Fact label={t('ts.detail.overall')}>
            <p className="tabular text-xl font-semibold text-ink-900">{overall}%</p>
            <Progress className="mt-2" value={overall} label={t('ts.detail.overall')} tone={overall === 100 ? 'success' : 'brand'} />
          </Fact>
        )}
        {task.assignments && (
          <Fact label={t('ts.card.assignees')}>
            <div className="flex items-center gap-3">
              <PersonStack people={task.assignments.map((item) => people.refOf(item.user_id))} />
              <span className="tabular text-base text-ink-700">{task.assignments.length}</span>
            </div>
          </Fact>
        )}
        <Fact label={t('ts.detail.createdBy')}>
          <PersonCell userId={task.assigned_by} name={creator} subtitle={people.positionOf(task.assigned_by)} size="md" />
        </Fact>
      </div>
      <DetailGrid
        main={
          <>
            <Panel title={t('ts.detail.info')}>
              <DescriptionList
                columns={2}
                items={[
                  { label: t('ts.detail.created'), value: formatDateTime(task.created_at) },
                  { label: t('ts.detail.description'), value: task.description || '—', wide: true },
                ]}
              />
            </Panel>
            {task.assignments && (
              <Panel title={t('ts.detail.assigneesProgress')} flush>
                <ul className="divide-y divide-ink-100">
                  {task.assignments.map((item) => (
                    <li
                      key={item.user_id}
                      className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4', item.user_id === me && 'bg-brand-50/60')}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <PersonCell userId={item.user_id} name={people.nameOf(item.user_id)} subtitle={people.positionOf(item.user_id)} size="md" />
                        {item.user_id === me && <Badge tone="brand">{t('ts.you')}</Badge>}
                      </div>
                      <Progress
                        value={item.completion_percentage}
                        showValue
                        label={people.nameOf(item.user_id)}
                        className="w-full sm:w-44"
                        tone={item.completion_percentage === 100 ? 'success' : 'brand'}
                      />
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
          </>
        }
        side={
          <>
            {reports && (
              <Panel title={t('ts.mine.heading')}>
                <p className="tabular text-4xl font-semibold tracking-tight text-ink-900">{shown === null ? '—' : `${shown}%`}</p>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={completionStep}
                  value={shown ?? 0}
                  aria-label={t('ts.mine.heading')}
                  onChange={(event) => setValue(Number(event.target.value))}
                  className="mt-4 w-full accent-brand-600"
                />
                <Button className="mt-4 w-full" disabled={shown === null || shown === current} loading={setCompletion.isPending} onClick={saveProgress}>
                  {t('act.save')}
                </Button>
              </Panel>
            )}
            <Panel title={t('ts.log.title')}>
              <RichTimeline steps={steps} />
            </Panel>
          </>
        }
      />
      <ConfirmDialog
        open={pendingStatus !== null}
        onClose={() => setPendingStatus(null)}
        onConfirm={confirmStatus}
        title={pendingTitle}
        description={pendingDesc}
        confirmLabel={t('act.confirm')}
        tone={pendingStatus === 'cancelled' ? 'danger' : 'primary'}
      />
      <ConfirmDialog
        open={removing}
        onClose={() => setRemoving(false)}
        onConfirm={confirmDelete}
        loading={remove.isPending}
        title={t('ts.detail.deleteTitle')}
        description={t('ts.detail.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
      />
      {editing && <EditTaskModal key={task.task_id} task={task} onClose={() => setEditing(false)} />}
    </div>
  )
}
