import { http } from '@/lib/http'
import type { NotificationsList, NotificationsQuery, UnreadCount } from './types'

export const notificationsApi = {
  list: (params: NotificationsQuery) => http.get<NotificationsList>('/notifications', { params }),
  count: () => http.get<UnreadCount>('/notifications/count'),
  markAllRead: () => http.patch<unknown>('/notifications/read-all'),
  markRead: (id: number) => http.patch<unknown>(`/notifications/${id}/read`),
  removeRead: () => http.delete<unknown>('/notifications/read'),
  remove: (id: number) => http.delete<unknown>(`/notifications/${id}`),
}