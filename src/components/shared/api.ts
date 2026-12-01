import { http } from '@/lib/http'
import type { EmployeeCard } from './types'

export const sharedApi = {
  employeeCard: (userId: number) => http.get<EmployeeCard>(`/employees/${userId}/card`),
}
