import type { Tone } from '@/lib/tones'
import type { AttendanceRecord, AttendanceStatus, AttendanceSummary } from './types'

export const statusKeys = {
  present: 'status.present',
  late: 'status.late',
  absent: 'status.absent',
  on_leave: 'status.on_leave',
} as const satisfies Record<AttendanceStatus, string>

export const statusTones: Record<AttendanceStatus, Tone> = {
  present: 'success',
  late: 'warning',
  absent: 'danger',
  on_leave: 'info',
}

const pad = (value: number) => String(value).padStart(2, '0')

export function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export interface AttendancePerson {
  position: string | null
  department: string | null
}

export function summarize(records: readonly AttendanceRecord[]): AttendanceSummary {
  const count = (status: AttendanceStatus) => records.filter((record) => record.attendance_status === status).length
  const hours = records.reduce((sum, record) => sum + (record.working_hours ?? 0), 0)
  return {
    present: count('present'),
    late: count('late'),
    absent: count('absent'),
    onLeave: count('on_leave'),
    total: records.length,
    hours: Math.round(hours * 10) / 10,
  }
}
