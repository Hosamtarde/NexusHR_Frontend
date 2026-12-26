import type { AttendanceStatus } from '@/components/shared'
import type { User } from '@/types/users'

export type { AttendanceStatus }

export const attendanceStatuses: readonly AttendanceStatus[] = ['present', 'late', 'absent', 'on_leave']

export const workdayStart = '08:00'
export const workdayEnd = '16:00'
export const lateAfter = '08:15'

export interface AttendanceRecord {
  attendance_id: number
  user_id: number
  check_in_time: string | null
  check_out_time: string | null
  working_hours: number | null
  attendance_status: AttendanceStatus
  attendance_date: string
}

export interface AttendanceEntry extends AttendanceRecord {
  user: User
}

export interface AttendanceSummary {
  present: number
  late: number
  absent: number
  onLeave: number
  total: number
  hours: number
}

export const attendanceTabs = ['mine', 'group'] as const
export type AttendanceTab = (typeof attendanceTabs)[number]
