import { useQuery } from '@tanstack/react-query'
import { sharedApi } from './api'

export const employeeCardKey = (userId: number) => ['employees', userId, 'card'] as const

export function useEmployeeCard(userId: number, enabled = true) {
  return useQuery({
    queryKey: employeeCardKey(userId),
    queryFn: () => sharedApi.employeeCard(userId),
    enabled,
    staleTime: 60_000,
  })
}
