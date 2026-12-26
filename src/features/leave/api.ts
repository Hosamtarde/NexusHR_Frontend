import { http } from '@/lib/http'
import type {
  CalculateResult,
  EmployeeLeaveBalance,
  LeaveBalance,
  LeaveBalancesList,
  LeaveBalancesQuery,
  LeaveType,
  LeaveTypeBody,
  LeaveTypesList,
  UpdateBalanceBody,
} from './types'

export const leaveApi = {
  types: () => http.get<LeaveTypesList>('/leave-types', { limit: 100 }),
  createType: (body: LeaveTypeBody) => http.post<LeaveType>('/leave-types', body),
  updateType: (id: number, body: Partial<LeaveTypeBody>) => http.put<LeaveType>(`/leave-types/${id}`, body),
  removeType: (id: number) => http.delete<unknown>(`/leave-types/${id}`),
  balances: (params: LeaveBalancesQuery) => http.get<LeaveBalancesList>('/leave-balances', params),
  myBalances: (year?: number) => http.get<LeaveBalance[]>('/leave-balances/me', year === undefined ? undefined : { year }),
  updateBalance: (id: number, body: UpdateBalanceBody) => http.put<EmployeeLeaveBalance>(`/leave-balances/${id}`, body),
  calculate: (year: number) => http.post<CalculateResult>(`/leave-balances/calculate?year=${year}`, {}),
}
