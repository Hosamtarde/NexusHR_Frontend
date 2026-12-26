import type { PageParams, Paginated } from '@/types/common'
import type { User } from '@/types/users'

export type TaskPriority = 'low' | 'medium' | 'high'

export type TaskStatus = 'to-do' | 'in_progress' | 'completed' | 'cancelled'

export const taskPriorities: readonly TaskPriority[] = ['low', 'medium', 'high']

export const taskStatuses: readonly TaskStatus[] = ['to-do', 'in_progress', 'completed', 'cancelled']

export const taskTitleMax = 150

export const completionStep = 5

export interface TaskAssignment {
  user_id: number
  task_id: number
  assigned_at: string
  completion_percentage: number
}

export interface Task {
  task_id: number
  assigned_by: number
  assigner?: User
  task_title: string
  description: string | null
  deadline: string
  task_priority: TaskPriority
  task_status: TaskStatus
  created_at: string
  assignments?: TaskAssignment[]
}

export type TasksList = Paginated<Task>

export type TasksQuery = PageParams

export interface CreateTaskBody {
  task_title: string
  description: string
  deadline: string
  task_priority: TaskPriority
  assigned_user_ids: number[]
}

export interface UpdateTaskBody {
  task_title?: string
  description?: string
  deadline?: string
  task_priority?: TaskPriority
}

export interface UpdateStatusBody {
  status: TaskStatus
}

export interface UpdateCompletionBody {
  completion_percentage: number
}

export type TasksMode = 'all' | 'mine' | 'team'

export interface TaskForm {
  title: string
  description: string
  deadline: string
  priority: TaskPriority
  assignees: number[]
}

export type TaskFormErrors = Partial<Record<keyof TaskForm, string>>
