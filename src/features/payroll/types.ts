export const runScopes = ['all', 'one'] as const

export type RunScope = (typeof runScopes)[number]

export const amountMin = 0

export interface Payslip {
  payroll_id: number
  user_id: number
  basic_salary: number
  bonuses: number
  deductions: number
  net_salary: number
  salary_month: string
  generated_at: string
}

export interface GenerateBody {
  salary_month: string
  user_id?: number
  bonuses?: number
}

export interface GenerateResult {
  generated: number
  skipped: number
}

export interface UpdatePayslipBody {
  bonuses?: number
  deductions?: number
}

export interface RunSummary {
  month: string
  count: number
  basic: number
  bonuses: number
  deductions: number
  net: number
  generatedAt: string
}

export interface RunForm {
  month: string
  scope: RunScope
  employee: string
  bonus: string
}

export interface PayslipForm {
  bonuses: string
  deductions: string
}
