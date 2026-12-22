import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tasksApi } from './api'
import type { CreateTaskBody, UpdateCompletionBody, UpdateStatusBody, UpdateTaskBody } from './types'

export const tasksKey = ['tasks'] as const

export function useTasks() {
  return useQuery({
    queryKey: [...tasksKey, 'list'],
    queryFn: () => tasksApi.list({ page: 1, limit: 100 }),
    select: (data) => data.data,
  })
}

export function useTask(id: number) {
  return useQuery({
    queryKey: [...tasksKey, 'detail', id],
    queryFn: () => tasksApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
  })
}

function useRefresh() {
  const client = useQueryClient()
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: tasksKey }),
      client.invalidateQueries({ queryKey: ['notifications'] }),
    ])
  }
}

export function useCreateTask() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (body: CreateTaskBody) => tasksApi.create(body),
    onSuccess: refresh,
  })
}

export function useUpdateTask() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateTaskBody }) => tasksApi.update(id, body),
    onSuccess: refresh,
  })
}

export function useSetTaskStatus() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateStatusBody }) => tasksApi.setStatus(id, body),
    onSuccess: refresh,
  })
}

export function useSetTaskCompletion() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateCompletionBody }) => tasksApi.setCompletion(id, body),
    onSuccess: refresh,
  })
}

export function useRemoveTask() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => tasksApi.remove(id),
    onSuccess: refresh,
  })
}
