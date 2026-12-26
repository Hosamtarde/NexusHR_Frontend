import { http } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type {
  Category,
  CategoryBody,
  CriterionRecord,
  Plan,
  PlanBody,
  PlanCriterion,
  PlanRecord,
  PlanSummary,
  Review,
  ReviewRecord,
  ReviewSummary,
  ReviewSummaryRecord,
  SubmitReviewBody,
} from './types'

const base = '/performance'

const numberOrNull = (value: string | null) => (value === null ? null : Number(value))

const toCriterion = (record: CriterionRecord): PlanCriterion => ({ ...record, weight: Number(record.weight) })

const toPlan = (record: PlanRecord): Plan => ({ ...record, criteria: record.criteria.map(toCriterion) })

const toSummary = (record: ReviewSummaryRecord): ReviewSummary => ({
  ...record,
  total_score: numberOrNull(record.total_score),
  final_percentage: numberOrNull(record.final_percentage),
})

const toReview = (record: ReviewRecord): Review => ({
  ...toSummary(record),
  scores: record.scores.map((item) => ({ ...item, criterion: toCriterion(item.criterion) })),
})

export const performanceApi = {
  categories: (params: PageParams) => http.get<Paginated<Category>>(`${base}/categories`, params),
  createCategory: (body: CategoryBody) => http.post<Category>(`${base}/categories`, body),
  updateCategory: (id: number, body: CategoryBody) => http.put<Category>(`${base}/categories/${id}`, body),
  removeCategory: (id: number) => http.delete<unknown>(`${base}/categories/${id}`),

  plans: (params: PageParams) => http.get<Paginated<PlanSummary>>(`${base}/plans`, params),
  plan: async (id: number) => toPlan(await http.get<PlanRecord>(`${base}/plans/${id}`)),
  createPlan: async (body: PlanBody) => toPlan(await http.post<PlanRecord>(`${base}/plans`, body)),
  updatePlan: async (id: number, body: PlanBody) => toPlan(await http.put<PlanRecord>(`${base}/plans/${id}`, body)),
  removePlan: (id: number) => http.delete<unknown>(`${base}/plans/${id}`),
  activatePlan: async (id: number) => toPlan(await http.patch<PlanRecord>(`${base}/plans/${id}/activate`, {})),
  closePlan: async (id: number) => toPlan(await http.patch<PlanRecord>(`${base}/plans/${id}/close`, {})),

  pendingReviews: async () => (await http.get<ReviewSummaryRecord[]>(`${base}/reviews/pending`)).map(toSummary),
  myReviews: async () => (await http.get<ReviewRecord[]>(`${base}/reviews/me`)).map(toReview),
  employeeReviews: async (userId: number) =>
    (await http.get<ReviewSummaryRecord[]>(`${base}/reviews/employee/${userId}`)).map(toSummary),
  review: async (id: number) => toReview(await http.get<ReviewRecord>(`${base}/reviews/${id}`)),
  submitReview: async (id: number, body: SubmitReviewBody) =>
    toReview(await http.put<ReviewRecord>(`${base}/reviews/${id}/submit`, body)),
  reopenReview: async (id: number) => toReview(await http.patch<ReviewRecord>(`${base}/reviews/${id}/reopen`, {})),
}
