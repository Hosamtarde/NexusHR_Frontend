import { http } from '@/lib/http'

import type {
  CreateEmployeeBody,
  Department,
  Employee,
  EmployeesList,
  EmployeesQuery,
  ResetPasswordBody,
  UpdateEmployeeBody,
} from './types'

export const employeesApi = {
  list: (params: EmployeesQuery) => http.get<EmployeesList>('/employees', { ...params }),
  get: (id: number) => http.get<Employee>(`/employees/${id}`),
  create: (body: CreateEmployeeBody) => http.post<Employee>('/employees', body),
  update: (id: number, body: UpdateEmployeeBody) => http.put<Employee>(`/employees/${id}`, body),
  remove: (id: number) => http.delete<unknown>(`/employees/${id}`),
  resetPassword: (id: number, body: ResetPasswordBody) =>
    http.patch<unknown>(`/users/${id}/password`, body),
  departments: () => http.get<Department[]>('/departments'),
}