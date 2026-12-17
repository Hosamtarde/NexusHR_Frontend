import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { departmentsApi } from './api'
import type { DepartmentBody } from './types'

export const departmentKeys = {
  all: ['departments'] as const,
  detail: (id: number) => ['departments', 'detail', id] as const,
  members: ['employees', 'department-members'] as const,
}

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.all,
    queryFn: () => departmentsApi.list(),
  })
}

export function useDepartment(id: number) {
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: () => departmentsApi.get(id),
    enabled: Number.isFinite(id),
  })
}

export function useDepartmentMembers(enabled: boolean) {
  return useQuery({
    queryKey: departmentKeys.members,
    queryFn: () => departmentsApi.members(),
    enabled,
  })
}

export function useCreateDepartment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: DepartmentBody) => departmentsApi.create(body),
    onSuccess: () => client.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}

export function useUpdateDepartment(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: DepartmentBody) => departmentsApi.update(id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: departmentKeys.all }),
  })
}

export function useRemoveDepartment() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => departmentsApi.remove(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: departmentKeys.all })
      await client.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}