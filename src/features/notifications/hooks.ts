import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from './api'
import type { NotificationsQuery } from './types'

export const notificationsKey = ['notifications'] as const

const defaultQuery: NotificationsQuery = { page: 1, limit: 100 }

export function useNotifications(query: NotificationsQuery = defaultQuery) {
  return useQuery({
    queryKey: [...notificationsKey, 'list', query],
    queryFn: () => notificationsApi.list(query),
  })
}

export function useUnreadCount() {
  return useQuery({
    queryKey: [...notificationsKey, 'count'],
    queryFn: () => notificationsApi.count(),
    select: (data) => data.unread,
    refetchInterval: 60_000,
  })
}

function useRefresh() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: notificationsKey })
}

export function useMarkRead() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => notificationsApi.markRead(id),
    onSuccess: refresh,
  })
}

export function useMarkAllRead() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: refresh,
  })
}

export function useRemoveNotification() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => notificationsApi.remove(id),
    onSuccess: refresh,
  })
}

export function useRemoveRead() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: () => notificationsApi.removeRead(),
    onSuccess: refresh,
  })
}