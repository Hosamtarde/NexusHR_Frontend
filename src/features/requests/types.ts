import type { PageParams, Paginated } from '@/types/common'
import type { User } from '@/types/users'

export type RequestType = 'leave' | 'loan' | 'permission' | 'custom'

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export type RepaymentStatus = 'pending' | 'paid'

export type ReviewDecision = 'approved' | 'rejected'

export interface SavedRequest {
  request_id: number
  user_id: number
  request_type: RequestType
  request_title: string | null
  leave_type_id: number | null
  start_date: string | null
  end_date: string | null
  loan_amount: number | null
  repayment_period: number | null
  reason: string
  attachment: string | null
  request_status: RequestStatus
  reviewed_by: number | null
  created_at: string
}

export interface HrRequest extends SavedRequest {
  user: User
  reviewer: User | null
}

export type RequestRecord<T extends SavedRequest> = Omit<T, 'loan_amount'> & { loan_amount: string | number | null }

export type RequestsList = Paginated<HrRequest>

export type RequestsQuery = PageParams

export interface CreateRequestBody {
  request_type: RequestType
  request_title?: string
  leave_type_id?: number
  start_date?: string
  end_date?: string
  loan_amount?: number
  repayment_period?: number
  reason: string
  attachment?: string
}

export interface ReviewRequestBody {
  status: ReviewDecision
  review_notes?: string
}

export interface LoanInstallment {
  installment_no: number
  due_date: string
  amount: number
  repayment_status: RepaymentStatus
  paid_at: string | null
  payroll_id: number | null
}

export interface LoanSchedule {
  request_id: number
  loan_amount: number
  installments_total: number
  installments_paid: number
  paid_amount: number
  remaining_amount: number
  is_settled: boolean
  next_due_date: string | null
  installments: LoanInstallment[]
}

export type RequestsMode = 'pending' | 'mine' | 'all'

export interface RequestForm {
  type: RequestType
  leaveTypeId: string
  start: string
  end: string
  amount: string
  months: string
  title: string
  reason: string
}

export type RequestFormErrors = Partial<Record<keyof RequestForm, string>>
