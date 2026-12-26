import type { PageParams, Paginated } from '@/types/common'
import type { User } from '@/types/users'

export type PaymentType = 'paid' | 'half_paid' | 'unpaid'

export interface LeaveType {
  leave_type_id: number
  type_name: string
  payment_type: PaymentType
  default_days: number
  uses_service_tiers: boolean
  created_at: string
}

export interface LeaveBalance {
  balance_id: number
  user_id: number
  leave_type_id: number
  type_name: string
  payment_type: PaymentType
  year: number
  total_days: number
  carried_over: number
  used_days: number
  available_days: number
  is_manual: boolean
}

export interface EmployeeLeaveBalance extends LeaveBalance {
  user: User
}

export interface CalculateResult {
  year: number
  created: number
  updated: number
  skippedManual: number
  skippedNotHired: number
}

export type LeaveTypesList = Paginated<LeaveType>

export type LeaveBalancesList = Paginated<EmployeeLeaveBalance>

export type LeaveBalancesQuery = PageParams & { year?: number }

export interface LeaveTypeBody {
  type_name: string
  payment_type: PaymentType
  default_days: number
  uses_service_tiers?: boolean
}

export interface UpdateBalanceBody {
  total_days?: number
  carried_over?: number
  used_days?: number
}

export interface LeaveTypeForm {
  name: string
  payment: PaymentType
  days: string
  tiers: boolean
}

export interface BalanceForm {
  total: string
  carried: string
  used: string
}

export type LeaveTypeFormErrors = Partial<Record<keyof LeaveTypeForm, string>>

export type BalanceFormErrors = Partial<Record<keyof BalanceForm, string>>
