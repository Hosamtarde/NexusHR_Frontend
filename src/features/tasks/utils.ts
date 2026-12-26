import type { Tone } from '@/lib/tones'
import type { Role } from '@/types/auth'
import type { Task, TaskPriority, TaskStatus } from './types'

export const statusKeys = {
  'to-do': 'tstatus.to-do',
  in_progress: 'tstatus.in_progress',
  completed: 'tstatus.completed',
  cancelled: 'tstatus.cancelled',
} as const satisfies Record<TaskStatus, string>

export const statusTones: Record<TaskStatus, Tone> = {
  'to-do': 'neutral',
  in_progress: 'brand',
  completed: 'success',
  cancelled: 'danger',
}

export const priorityKeys = {
  low: 'ts.priority.low',
  medium: 'ts.priority.medium',
  high: 'ts.priority.high',
} as const satisfies Record<TaskPriority, string>

export const priorityTones: Record<TaskPriority, Tone> = {
  low: 'neutral',
  medium: 'warning',
  high: 'danger',
}

const pad = (value: number) => String(value).padStart(2, '0')

export const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const todayIso = () => isoOf(new Date())

export function addDaysIso(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

export function daysLeft(deadline: string, today: string) {
  const from = new Date(`${today}T00:00:00`).getTime()
  const to = new Date(`${deadline}T00:00:00`).getTime()
  return Math.round((to - from) / 86400000)
}

export const isClosed = (task: Pick<Task, 'task_status'>) => task.task_status === 'completed' || task.task_status === 'cancelled'

export const isOverdue = (task: Pick<Task, 'deadline' | 'task_status'>, today: string) => task.deadline < today && !isClosed(task)

export function progressOf(task: Pick<Task, 'assignments'>) {
  if (!task.assignments) return null
  if (task.assignments.length === 0) return 0
  const total = task.assignments.reduce((sum, item) => sum + item.completion_percentage, 0)
  return Math.round(total / task.assignments.length)
}

export function subtreeOf(rows: readonly { user_id: number; reports_to: number | null }[], rootId: number) {
  const ids = new Set<number>([rootId])
  let grew = true
  while (grew) {
    grew = false
    for (const row of rows) {
      if (row.reports_to !== null && ids.has(row.reports_to) && !ids.has(row.user_id)) {
        ids.add(row.user_id)
        grew = true
      }
    }
  }
  return ids
}

interface Viewer {
  role: Role | null
  userId: number
}

export function canManageTask(task: Pick<Task, 'assigned_by' | 'assignments'>, viewer: Viewer, team: ReadonlySet<number>) {
  if (viewer.role === 'hr_admin') return true
  if (viewer.role !== 'manager') return false
  if (task.assigned_by === viewer.userId) return true
  if (!task.assignments) return true
  return task.assignments.some((item) => team.has(item.user_id))
}
