import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employeeKeys } from '@/features/employees/hooks'
import { orgChartApi } from './api'
import type { OrgListQuery } from './types'

export const orgKeys = {
  all: ['org-chart'] as const,
  tree: ['org-chart', 'tree'] as const,
  branch: (userId: number) => ['org-chart', 'branch', userId] as const,
  me: ['org-chart', 'me'] as const,
  list: (params: OrgListQuery) => ['org-chart', 'list', params] as const,
}

export function useOrgTree() {
  return useQuery({
    queryKey: orgKeys.tree,
    queryFn: () => orgChartApi.tree(),
  })
}

export function useOrgBranch(userId: number | null) {
  return useQuery({
    queryKey: orgKeys.branch(userId ?? 0),
    queryFn: () => orgChartApi.branch(userId ?? 0),
    enabled: userId !== null,
  })
}

export function useOrgCircle() {
  return useQuery({
    queryKey: orgKeys.me,
    queryFn: () => orgChartApi.me(),
  })
}

export function useOrgList(params: OrgListQuery, enabled = true) {
  return useQuery({
    queryKey: orgKeys.list(params),
    queryFn: () => orgChartApi.list(params),
    enabled,
  })
}

export function useChangeManager() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: { userId: number; managerId: number | null }) =>
      orgChartApi.changeManager(input.userId, { managerId: input.managerId }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: orgKeys.all })
      void client.invalidateQueries({ queryKey: employeeKeys.all })
    },
  })
}
