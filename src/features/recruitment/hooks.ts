import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { recruitmentApi } from './api'
import type { ApplyBody, RecruitmentStatus } from './types'

export const recruitmentKey = ['recruitment'] as const

export function useApplications() {
  return useQuery({
    queryKey: [...recruitmentKey, 'list'],
    queryFn: () => recruitmentApi.list({ page: 1, limit: 100 }),
  })
}

export function useApplication(id: number) {
  return useQuery({
    queryKey: [...recruitmentKey, 'detail', id],
    queryFn: () => recruitmentApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useApply() {
  return useMutation({
    mutationFn: (body: ApplyBody) => recruitmentApi.apply(body),
  })
}

export function useSetApplicationStatus() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: RecruitmentStatus }) => recruitmentApi.setStatus(id, { status }),
    onSuccess: () => client.invalidateQueries({ queryKey: recruitmentKey }),
  })
}

export function useScheduleInterview() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, interviewAt }: { id: number; interviewAt: string }) => recruitmentApi.schedule(id, { interview_at: interviewAt }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: recruitmentKey })
      void client.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}

export function useRemoveApplication() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => recruitmentApi.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: recruitmentKey }),
  })
}

export function useFetchCv() {
  return useMutation({
    mutationFn: (id: number) => recruitmentApi.cv(id),
  })
}
