import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'

import type { Department, DepartmentBody, DepartmentMember } from './types'

export const departmentsApi = {
  list: async () => (await http.get<Paginated<Department>>('/departments', { page: 1, limit: 100 })).data,
  get: (id: number) => http.get<Department>(`/departments/${id}`),
  create: (body: DepartmentBody) => http.post<Department>('/departments', body),
  update: (id: number, body: DepartmentBody) => http.put<Department>(`/departments/${id}`, body),
  remove: (id: number) => http.delete<unknown>(`/departments/${id}`),
  members: () => http.get<Paginated<DepartmentMember>>('/employees', { page: 1, limit: 100 }),
}