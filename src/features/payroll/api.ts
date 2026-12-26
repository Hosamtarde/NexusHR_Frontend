import { http } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type { GenerateBody, Payslip, PayslipRecord, UpdatePayslipBody } from './types'

const statusOf = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

const toPayslip = (record: PayslipRecord): Payslip => ({
  ...record,
  basic_salary: Number(record.basic_salary),
  bonuses: Number(record.bonuses),
  deductions: Number(record.deductions),
  net_salary: Number(record.net_salary),
})

async function pageOf(url: string, params: PageParams): Promise<Paginated<Payslip>> {
  const page = await http.get<Paginated<PayslipRecord>>(url, params)
  return { ...page, data: page.data.map(toPayslip) }
}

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
  list: (params: PageParams) => pageOf('/payroll', params),
  mine: (params: PageParams) => orEmpty(pageOf('/payroll/me', params), params),
  employee: (userId: number, params: PageParams) =>
    orEmpty(pageOf(`/payroll/employee/${userId}`, params), params),
  one: async (id: number) => toPayslip(await http.get<PayslipRecord>(`/payroll/${id}`)),
  generate: async (body: GenerateBody) => {
    const result = await http.post<PayslipRecord | PayslipRecord[]>('/payroll/generate', body)
    return (Array.isArray(result) ? result : [result]).map(toPayslip)
  },
  update: async (id: number, body: UpdatePayslipBody) =>
    toPayslip(await http.put<PayslipRecord>(`/payroll/${id}`, body)),
  remove: (id: number) => http.delete<unknown>(`/payroll/${id}`),
}
