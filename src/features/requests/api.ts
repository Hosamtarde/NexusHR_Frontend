import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'
import type {
  CreateRequestBody,
  HrRequest,
  LeaveBalance,
  LeaveType,
  LoanSchedule,
  RequestsList,
  RequestsQuery,
  ReviewRequestBody,
} from './types'

export const requestsApi = {
  list: (params: RequestsQuery) => http.get<RequestsList>('/requests', params),
  get: (id: number) => http.get<HrRequest>(`/requests/${id}`),
  create: (body: CreateRequestBody) => http.post<HrRequest>('/requests', body),
  review: (id: number, body: ReviewRequestBody) => http.put<HrRequest>(`/requests/${id}/review`, body),
  remove: (id: number) => http.delete<unknown>(`/requests/${id}`),
  schedule: (id: number) => http.get<LoanSchedule>(`/loan-repayments/loan/${id}`),
  leaveTypes: () => http.get<Paginated<LeaveType>>('/leave-types', { limit: 100 }),
  myBalances: () => http.get<LeaveBalance[]>('/leave-balances/me'),
}