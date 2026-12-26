import { http } from '@/lib/http'
import type { AppNotification, NotificationsList, NotificationsQuery, UnreadCount } from './types'

const toRoute = (link: string | null) =>
  link === null
    ? null
    : link.replace(/^\/payroll\/(\d+)$/, '/payroll/payslips/$1').replace(/^\/performance\/reviews\/pending$/, '/performance/reviews')

const toNotification = (item: AppNotification): AppNotification => ({ ...item, link: toRoute(item.link) })

async function list(params: NotificationsQuery): Promise<NotificationsList> {
  const page = await http.get<NotificationsList>('/notifications', params)
  return { ...page, data: page.data.map(toNotification) }
}

export const notificationsApi = {
  list,
  count: () => http.get<UnreadCount>('/notifications/count'),
  markAllRead: () => http.patch<unknown>('/notifications/read-all'),
  markRead: (id: number) => http.patch<unknown>(`/notifications/${id}/read`),
  removeRead: () => http.delete<unknown>('/notifications/read'),
  remove: (id: number) => http.delete<unknown>(`/notifications/${id}`),
}