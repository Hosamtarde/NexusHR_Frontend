import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'

import type {
  CreatedEmployee,
  CreateEmployeeBody,
  Department,
  Employee,
  EmployeeRecord,
  EmployeesList,
  EmployeesQuery,
  ResetPasswordBody,
  UpdateEmployeeBody,
} from './types'

const toEmployee = (record: EmployeeRecord): Employee => ({ ...record, basic_salary: Number(record.basic_salary) })

async function list(params: EmployeesQuery): Promise<EmployeesList> {
  const page = await http.get<Paginated<EmployeeRecord>>('/employees', { ...params })
  return { ...page, data: page.data.map(toEmployee) }
}

export const employeesApi = {
  list,
  get: async (id: number) => toEmployee(await http.get<EmployeeRecord>(`/employees/${id}`)),
  create: (body: CreateEmployeeBody) => http.post<CreatedEmployee>('/employees', body),
  update: async (id: number, body: UpdateEmployeeBody) =>
    toEmployee(await http.put<EmployeeRecord>(`/employees/${id}`, body)),
  remove: (id: number) => http.delete<unknown>(`/employees/${id}`),
  resetPassword: (id: number, body: ResetPasswordBody) =>
    http.patch<unknown>(`/users/${id}/password`, body),
  departments: async () => (await http.get<Paginated<Department>>('/departments', { page: 1, limit: 100 })).data,
}