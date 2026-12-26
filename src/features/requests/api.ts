import { http } from '@/lib/http'
import type { Paginated } from '@/types/common'
import type {
  CreateRequestBody,
  HrRequest,
  LoanSchedule,
  RequestRecord,
  RequestsList,
  RequestsQuery,
  ReviewRequestBody,
  SavedRequest,
} from './types'

const withAmount = <T extends { loan_amount: string | number | null }>(record: T) => ({
  ...record,
  loan_amount: record.loan_amount === null ? null : Number(record.loan_amount),
})

export const requestsApi = {
  list: async (params: RequestsQuery): Promise<RequestsList> => {
    const page = await http.get<Paginated<RequestRecord<HrRequest>>>('/requests', params)
    return { ...page, data: page.data.map(withAmount) }
  },
  get: async (id: number): Promise<HrRequest> => withAmount(await http.get<RequestRecord<HrRequest>>(`/requests/${id}`)),
  create: async (body: CreateRequestBody): Promise<SavedRequest> =>
    withAmount(await http.post<RequestRecord<SavedRequest>>('/requests', body)),
  review: async (id: number, body: ReviewRequestBody): Promise<SavedRequest> =>
    withAmount(await http.put<RequestRecord<SavedRequest>>(`/requests/${id}/review`, body)),
  remove: (id: number) => http.delete<unknown>(`/requests/${id}`),
  schedule: (id: number) => http.get<LoanSchedule>(`/loan-repayments/loan/${id}`),
}
