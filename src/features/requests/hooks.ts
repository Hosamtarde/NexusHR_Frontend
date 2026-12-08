import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { requestsApi } from './api'
import type { CreateRequestBody, ReviewRequestBody } from './types'

export const requestsKey = ['requests'] as const
export const leaveTypesKey = ['leave-types'] as const
export const leaveBalancesKey = ['leave-balances'] as const

export function useRequests() {
  return useQuery({
    queryKey: [...requestsKey, 'list'],
    queryFn: () => requestsApi.list({ page: 1, limit: 100 }),
    select: (data) => data.data,
  })
}

export function useRequest(id: number) {
  return useQuery({
    queryKey: [...requestsKey, 'detail', id],
    queryFn: () => requestsApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useLoanSchedule(id: number, enabled: boolean) {
  return useQuery({
    queryKey: [...requestsKey, 'schedule', id],
    queryFn: () => requestsApi.schedule(id),
    enabled,
    retry: false,
  })
}

export function useLeaveTypes() {
  return useQuery({
    queryKey: leaveTypesKey,
    queryFn: () => requestsApi.leaveTypes(),
    select: (data) => data.data,
  })
}

export function useMyBalances() {
  return useQuery({
    queryKey: [...leaveBalancesKey, 'me'],
    queryFn: () => requestsApi.myBalances(),
  })
}

function useRefresh() {
  const client = useQueryClient()
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: requestsKey }),
      client.invalidateQueries({ queryKey: leaveBalancesKey }),
      client.invalidateQueries({ queryKey: ['notifications'] }),
    ])
  }
}

export function useCreateRequest() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (body: CreateRequestBody) => requestsApi.create(body),
    onSuccess: refresh,
  })
}

export function useReviewRequest() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ReviewRequestBody }) => requestsApi.review(id, body),
    onSuccess: refresh,
  })
}

export function useRemoveRequest() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => requestsApi.remove(id),
    onSuccess: refresh,
  })
}