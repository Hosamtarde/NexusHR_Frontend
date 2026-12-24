import { http } from '@/lib/http'
import type { PageParams, Paginated } from '@/types/common'
import type { Category, CategoryBody, Plan, PlanBody, Review, SubmitReviewBody } from './types'

const base = '/performance'

export const performanceApi = {
  categories: (params: PageParams) =>
    http.get<Paginated<Category>>(`${base}/categories`, { ...params, includeInactive: 'true' }),
  createCategory: (body: CategoryBody) => http.post<Category>(`${base}/categories`, body),
  updateCategory: (id: number, body: CategoryBody) => http.put<Category>(`${base}/categories/${id}`, body),
  removeCategory: (id: number) => http.delete<unknown>(`${base}/categories/${id}`),

  plans: (params: PageParams) => http.get<Paginated<Plan>>(`${base}/plans`, params),
  plan: (id: number) => http.get<Plan>(`${base}/plans/${id}`),
  createPlan: (body: PlanBody) => http.post<Plan>(`${base}/plans`, body),
  updatePlan: (id: number, body: PlanBody) => http.put<Plan>(`${base}/plans/${id}`, body),
  removePlan: (id: number) => http.delete<unknown>(`${base}/plans/${id}`),
  activatePlan: (id: number) => http.patch<Plan>(`${base}/plans/${id}/activate`, {}),
  closePlan: (id: number) => http.patch<Plan>(`${base}/plans/${id}/close`, {}),

  pendingReviews: () => http.get<Review[]>(`${base}/reviews/pending`),
  myReviews: () => http.get<Review[]>(`${base}/reviews/me`),
  employeeReviews: (userId: number) => http.get<Review[]>(`${base}/reviews/employee/${userId}`),
  review: (id: number) => http.get<Review>(`${base}/reviews/${id}`),
  submitReview: (id: number, body: SubmitReviewBody) => http.put<Review>(`${base}/reviews/${id}/submit`, body),
  reopenReview: (id: number) => http.patch<Review>(`${base}/reviews/${id}/reopen`, {}),
}
