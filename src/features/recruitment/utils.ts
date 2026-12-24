import type { Application, RecruitmentStatus, ScheduleForm } from './types'

export type StatusTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

export const statusKeys = {
  pending: 'rc.status.pending',
  shortlisted: 'rc.status.shortlisted',
  interview_scheduled: 'rc.status.interview_scheduled',
  accepted: 'rc.status.accepted',
  rejected: 'rc.status.rejected',
} as const satisfies Record<RecruitmentStatus, string>

export const statusTones: Record<RecruitmentStatus, StatusTone> = {
  pending: 'brand',
  shortlisted: 'info',
  interview_scheduled: 'warning',
  accepted: 'success',
  rejected: 'danger',
}

export const jobKeys = [
  'rc.job.frontend',
  'rc.job.backend',
  'rc.job.accountant',
  'rc.job.sales',
  'rc.job.support',
  'rc.job.sysadmin',
  'rc.job.designer',
] as const

const pad = (value: number) => String(value).padStart(2, '0')

export const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const todayIso = () => isoOf(new Date())

export const addDaysIso = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value)

export const cvName = (application: Application) => `cv-${application.application_id}.pdf`

export const isFinished = (application: Application) =>
  application.application_status === 'accepted' || application.application_status === 'rejected'

export const canSchedule = (application: Application) =>
  application.application_status === 'shortlisted' || application.application_status === 'interview_scheduled'

export const matchesSearch = (application: Application, needle: string) =>
  `${application.applicant_name} ${application.email}`.toLowerCase().includes(needle)

export const toInterviewIso = (form: ScheduleForm) => new Date(`${form.date}T${form.time}`).toISOString()

export const isPastInterview = (form: ScheduleForm, nowMs: number) => new Date(`${form.date}T${form.time}`).getTime() <= nowMs

export function splitInterview(iso: string | null | undefined, fallbackDate: string): ScheduleForm {
  if (!iso) return { date: fallbackDate, time: '10:00' }
  const date = new Date(iso)
  return { date: isoOf(date), time: `${pad(date.getHours())}:${pad(date.getMinutes())}` }
}

export function splitInterviews(applications: Application[], nowMs: number) {
  const dated = applications
    .flatMap((application) => (application.interview_at ? [{ application, time: new Date(application.interview_at).getTime() }] : []))
    .sort((a, b) => a.time - b.time)
  return {
    upcoming: dated.filter((item) => item.time >= nowMs).map((item) => item.application),
    past: dated
      .filter((item) => item.time < nowMs)
      .reverse()
      .slice(0, 5)
      .map((item) => item.application),
  }
}

export function groupByDay(applications: Application[]) {
  const days = new Map<string, Application[]>()
  for (const application of applications) {
    if (!application.interview_at) continue
    const key = isoOf(new Date(application.interview_at))
    days.set(key, [...(days.get(key) ?? []), application])
  }
  return Array.from(days.entries())
}
