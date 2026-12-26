import type { Paginated } from '@/types/common'

export type NotificationType =
  | 'request_submitted'
  | 'request_reviewed'
  | 'request_cancelled'
  | 'task_assigned'
  | 'task_status_changed'
  | 'task_completed'
  | 'task_due_soon'
  | 'review_pending'
  | 'review_submitted'
  | 'review_reopened'
  | 'payslip_generated'
  | 'loan_instalment_paid'
  | 'leave_balance_low'
  | 'application_status'
  | 'manager_changed'
  | 'interview_scheduled'

export interface AppNotification {
  notification_id: number
  user_id: number
  type: NotificationType
  title: string
  message: string
  link: string | null
  is_read: boolean
  created_at: string
}

export type NotificationsList = Paginated<AppNotification>

export interface NotificationsQuery {
  page?: number
  limit?: number
  unreadOnly?: boolean
}

export interface UnreadCount {
  unread: number
}

export type NotificationFilter = 'all' | 'unread'