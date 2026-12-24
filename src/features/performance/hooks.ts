import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { performanceApi } from './api'
import type { CategoryBody, PlanBody, SubmitReviewBody } from './types'

export const performanceKey = ['performance'] as const

const listParams = { page: 1, limit: 100 }

export function useCategories() {
  return useQuery({
    queryKey: [...performanceKey, 'categories'],
    queryFn: () => performanceApi.categories(listParams),
  })
}

export function usePlans() {
  return useQuery({
    queryKey: [...performanceKey, 'plans'],
    queryFn: () => performanceApi.plans(listParams),
  })
}

export function usePlan(id: number) {
  return useQuery({
    queryKey: [...performanceKey, 'plan', id],
    queryFn: () => performanceApi.plan(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function usePendingReviews(enabled = true) {
  return useQuery({
    queryKey: [...performanceKey, 'reviews', 'pending'],
    queryFn: () => performanceApi.pendingReviews(),
    enabled,
  })
}

export function useMyReviews() {
  return useQuery({
    queryKey: [...performanceKey, 'reviews', 'me'],
    queryFn: () => performanceApi.myReviews(),
  })
}

export function useReview(id: number) {
  return useQuery({
    queryKey: [...performanceKey, 'review', id],
    queryFn: () => performanceApi.review(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

function useRefresh() {
  const client = useQueryClient()
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: performanceKey }),
      client.invalidateQueries({ queryKey: ['notifications'] }),
    ])
  }
}

export function useCreateCategory() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (body: CategoryBody) => performanceApi.createCategory(body),
    onSuccess: refresh,
  })
}

export function useUpdateCategory() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: CategoryBody }) => performanceApi.updateCategory(id, body),
    onSuccess: refresh,
  })
}

export function useRemoveCategory() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => performanceApi.removeCategory(id),
    onSuccess: refresh,
  })
}

export function useCreatePlan() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (body: PlanBody) => performanceApi.createPlan(body),
    onSuccess: refresh,
  })
}

export function useUpdatePlan() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: PlanBody }) => performanceApi.updatePlan(id, body),
    onSuccess: refresh,
  })
}

export function useRemovePlan() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => performanceApi.removePlan(id),
    onSuccess: refresh,
  })
}

export function useActivatePlan() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => performanceApi.activatePlan(id),
    onSuccess: refresh,
  })
}

export function useClosePlan() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => performanceApi.closePlan(id),
    onSuccess: refresh,
  })
}

export function useSubmitReview() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: SubmitReviewBody }) => performanceApi.submitReview(id, body),
    onSuccess: refresh,
  })
}

export function useReopenReview() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => performanceApi.reopenReview(id),
    onSuccess: refresh,
  })
}
