import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { attendanceApi } from './api'
import type { AttendanceRecord } from './types'

export const attendanceKeys = {
  all: ['attendance'] as const,
  today: ['attendance', 'today'] as const,
  list: ['attendance', 'list'] as const,
  employee: (userId: number) => ['attendance', 'employee', userId] as const,
}

export function useTodayRecord() {
  return useQuery<AttendanceRecord | null>({
    queryKey: attendanceKeys.today,
    queryFn: () => Promise.resolve(null),
    initialData: null,
    staleTime: Infinity,
    gcTime: Infinity,
    enabled: false,
  })
}

function settle(queryClient: QueryClient, record: AttendanceRecord) {
  queryClient.setQueryData(attendanceKeys.today, record)
  void queryClient.invalidateQueries({ queryKey: attendanceKeys.all })
  void queryClient.invalidateQueries({
    predicate: (query) => query.queryKey[0] === 'employees' && query.queryKey[2] === 'card',
  })
}

export function useCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: attendanceApi.checkIn,
    onSuccess: (record) => settle(queryClient, record),
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: attendanceApi.checkOut,
    onSuccess: (record) => settle(queryClient, record),
  })
}
