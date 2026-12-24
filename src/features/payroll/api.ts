import { http } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type { GenerateBody, GenerateResult, Payslip, UpdatePayslipBody } from './types'

const statusOf = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

const empty = (params: PageParams): Paginated<Payslip> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  limit: params.limit ?? 100,
  totalPages: 0,
})

async function orEmpty(request: Promise<Paginated<Payslip>>, params: PageParams) {
  try {
    return await request
  } catch (error) {
    if (statusOf(error) === 404) return empty(params)
    throw error
  }
}

export const payrollApi = {
  list: (params: PageParams) => http.get<Paginated<Payslip>>('/payroll', params),
  mine: (params: PageParams) => orEmpty(http.get<Paginated<Payslip>>('/payroll/me', params), params),
  employee: (userId: number, params: PageParams) =>
    orEmpty(http.get<Paginated<Payslip>>(`/payroll/employee/${userId}`, params), params),
  one: (id: number) => http.get<Payslip>(`/payroll/${id}`),
  generate: (body: GenerateBody) => http.post<GenerateResult>('/payroll/generate', body),
  update: (id: number, body: UpdatePayslipBody) => http.put<Payslip>(`/payroll/${id}`, body),
  remove: (id: number) => http.delete(`/payroll/${id}`),
}
