import { useMutation, useQueryClient } from '@tanstack/react-query'
import { employeeKeys } from '@/features/employees/hooks'
import { adminApi } from './api'
import type { UpdateRoleBody } from './types'

export const activityKey = ['activity-logs'] as const

export function useUpdateRole() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateRoleBody }) => adminApi.updateRole(id, body),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: employeeKeys.all }),
        client.invalidateQueries({ queryKey: activityKey }),
        client.invalidateQueries({ queryKey: ['auth', 'me'] }),
      ]),
  })
}
