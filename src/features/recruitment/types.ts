export const recruitmentStatuses = ['pending', 'shortlisted', 'interview_scheduled', 'accepted', 'rejected'] as const

export type RecruitmentStatus = (typeof recruitmentStatuses)[number]

export const stageStatuses: readonly RecruitmentStatus[] = ['pending', 'shortlisted', 'interview_scheduled']

export const nextStatuses: Record<RecruitmentStatus, readonly RecruitmentStatus[]> = {
  pending: ['shortlisted', 'rejected'],
  shortlisted: ['interview_scheduled', 'rejected'],
  interview_scheduled: ['accepted', 'rejected'],
  accepted: [],
  rejected: [],
}

export const applicantNameMax = 100
export const applicantPhoneMax = 20
export const appliedPositionMax = 100
export const cvMaxMb = 5
export const applyLimitPerHour = 3

export interface Application {
  application_id: number
  applicant_name: string
  email: string
  phone_number: string | null
  cv_file: string
  applied_position: string
  application_status: RecruitmentStatus
  interview_at: string | null
  meeting_url: string | null
  reminder_sent_at: string | null
  submission_date: string
}

export interface ApplyBody {
  applicant_name: string
  email: string
  phone_number?: string
  applied_position: string
  cv_file: File
}

export interface UpdateApplicationStatusBody {
  status: RecruitmentStatus
}

export interface ScheduleInterviewBody {
  interview_at: string
}

export interface ApplyForm {
  name: string
  email: string
  phone: string
  position: string
}

export interface ApplyFormErrors {
  name?: string
  email?: string
  position?: string
  cv?: string
}

export interface ScheduleForm {
  date: string
  time: string
}

export type ApplicationDialog = 'accepted' | 'rejected' | 'delete'
