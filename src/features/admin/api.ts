import { http } from '@/lib/http'
import type { ActivityLogsList, ActivityLogsQuery, UpdateRoleBody } from './types'

export const adminApi = {
  logs: (params: ActivityLogsQuery) => http.get<ActivityLogsList>('/activity-logs', { ...params }),
  updateRole: (id: number, body: UpdateRoleBody) => http.patch<unknown>(`/users/${id}/role`, body),
}
