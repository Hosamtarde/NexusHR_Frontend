import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { attendanceApi } from './api'
import { todayIso } from './utils'

export const attendanceWindow = 100

export const attendanceKeys = {
  all: ['attendance'] as const,
  list: ['attendance', 'list'] as const,
  employee: (userId: number) => ['attendance', 'employee', userId] as const,
}

export function useAttendanceList(enabled = true) {
  return useQuery({
    queryKey: [...attendanceKeys.list, attendanceWindow],
    queryFn: () => attendanceApi.list({ page: 1, limit: attendanceWindow }),
    enabled,
  })
}

export function useEmployeeAttendance(userId: number, enabled = true) {
  return useQuery({
    queryKey: [...attendanceKeys.employee(userId), attendanceWindow],
    queryFn: () => attendanceApi.byEmployee(userId, { page: 1, limit: attendanceWindow }),
    enabled,
  })
}

export function useTodayRecord(userId: number | null) {
  const mine = useEmployeeAttendance(userId ?? 0, userId !== null)
  const today = todayIso()
  return {
    record: mine.data?.data.find((item) => item.attendance_date === today) ?? null,
    isPending: mine.isPending,
  }
}

function settle(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: attendanceKeys.all }),
    queryClient.invalidateQueries({
      predicate: (query) => query.queryKey[0] === 'employees' && query.queryKey[2] === 'card',
    }),
  ])
}

export function useCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: attendanceApi.checkIn,
    onSuccess: () => settle(queryClient),
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: attendanceApi.checkOut,
    onSuccess: () => settle(queryClient),
  })
}
