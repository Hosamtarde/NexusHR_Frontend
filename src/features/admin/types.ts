import type { Role } from '@/types/auth'
import type { PageParams, Paginated } from '@/types/common'
import type { User } from '@/types/users'

export type ActivityAction = 'create' | 'update' | 'delete'

export interface ActivityLog {
  log_id: number
  user_id: number | null
  user: User | null
  action: ActivityAction
  entity: string
  entity_id: number | null
  method: string
  path: string
  created_at: string
}

export type ActivityLogsList = Paginated<ActivityLog>

export type ActivityLogsQuery = PageParams

export interface UpdateRoleBody {
  role: Role
}

export const assignableRoles = ['hr_admin', 'manager', 'employee'] as const

export const activityActions = ['create', 'update', 'delete'] as const
