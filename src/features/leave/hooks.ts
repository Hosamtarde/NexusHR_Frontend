import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { leaveApi } from './api'
import type { LeaveTypeBody, UpdateBalanceBody } from './types'

export const leaveTypesKey = ['leave-types'] as const
export const leaveBalancesKey = ['leave-balances'] as const

export function useLeaveTypes() {
  return useQuery({
    queryKey: leaveTypesKey,
    queryFn: () => leaveApi.types(),
    select: (data) => data.data,
  })
}

export function useMyBalances(year?: number) {
  return useQuery({
    queryKey: year === undefined ? [...leaveBalancesKey, 'me'] : [...leaveBalancesKey, 'me', year],
    queryFn: () => leaveApi.myBalances(year),
  })
}

export function useYearBalances(year: number, enabled: boolean) {
  return useQuery({
    queryKey: [...leaveBalancesKey, 'year', year],
    queryFn: () => leaveApi.balances({ page: 1, limit: 100, year }),
    select: (data) => data.data,
    enabled,
  })
}

export function useCreateLeaveType() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: LeaveTypeBody) => leaveApi.createType(body),
    onSuccess: () => client.invalidateQueries({ queryKey: leaveTypesKey }),
  })
}

export function useUpdateLeaveType() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Partial<LeaveTypeBody> }) => leaveApi.updateType(id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: leaveTypesKey }),
  })
}

export function useRemoveLeaveType() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => leaveApi.removeType(id),
    onSuccess: () => client.invalidateQueries({ queryKey: leaveTypesKey }),
  })
}

export function useUpdateBalance() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateBalanceBody }) => leaveApi.updateBalance(id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: leaveBalancesKey }),
  })
}

export function useCalculateBalances() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (year: number) => leaveApi.calculate(year),
    onSuccess: () => client.invalidateQueries({ queryKey: leaveBalancesKey }),
  })
}
