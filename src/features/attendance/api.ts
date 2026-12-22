import { http } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type { AttendanceRecord } from './types'

export const attendanceApi = {
  checkIn: () => http.post<AttendanceRecord>('/attendance/check-in'),
  checkOut: () => http.post<AttendanceRecord>('/attendance/check-out'),
  list: (params?: PageParams) => http.get<Paginated<AttendanceRecord>>('/attendance', params),
  byEmployee: (userId: number, params?: PageParams) =>
    http.get<Paginated<AttendanceRecord>>(`/attendance/employee/${userId}`, params),
}
