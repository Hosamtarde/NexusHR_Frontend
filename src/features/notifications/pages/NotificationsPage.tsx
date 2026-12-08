import { useState } from 'react'
import { Link } from 'react-router'
import { Bell, CheckCheck, ExternalLink, Trash2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/format'
import { useI18n } from '@/i18n'
import { PageHeader } from '@/components/layout'
import { Button, EmptyState, ErrorState, IconButton, Panel, SkeletonRows, Tabs } from '@/components/ui'
import { useMarkAllRead, useMarkRead, useNotifications, useRemoveNotification, useRemoveRead } from '../hooks'
import { dictionary } from '../i18n'
import type { NotificationFilter } from '../types'

export function NotificationsPage() {
  const { t } = useI18n(dictionary)
  const [filter, setFilter] = useState<NotificationFilter>('all')
  const query = useNotifications()
  const markRead = useMarkRead()
  const markAllRead = useMarkAllRead()
  const remove = useRemoveNotification()
  const removeRead = useRemoveRead()

  const items = query.data?.data ?? []
  const unread = items.filter((item) => !item.is_read).length
  const read = items.length - unread
  const shown = filter === 'unread' ? items.filter((item) => !item.is_read) : items

  return (
    <div>
      <PageHeader
        title={t('notifications.title')}
        actions={
          <>
            {read > 0 && (
              <Button variant="ghost" icon={Trash2} loading={removeRead.isPending} onClick={() => removeRead.mutate()}>
                {t('notifications.clearRead')}
              </Button>
            )}
            <Button variant="secondary" icon={CheckCheck} loading={markAllRead.isPending} disabled={unread === 0} onClick={() => markAllRead.mutate()}>
              {t('notifications.markAll')}
            </Button>
          </>
        }
      />
      <Panel flush>
        <div className="border-b border-ink-100 px-5">
          <Tabs
            label={t('notifications.title')}
            value={filter}
            onChange={setFilter}
            items={[
              { value: 'all', label: t('notifications.all'), count: items.length },
              { value: 'unread', label: t('notifications.unread'), count: unread },
            ]}
          />
        </div>
        {query.isLoading ? (
          <SkeletonRows rows={5} />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' && items.length > 0 ? t('notifications.emptyUnreadTitle') : t('notifications.emptyTitle')}
          />
        ) : (
          <ul className="divide-y divide-ink-100">
            {shown.map((item) => (
              <li key={item.notification_id} className="flex items-start gap-3 px-5 py-4">
                <span className={cn('mt-2.5 size-2 shrink-0 rounded-full', item.is_read ? 'bg-transparent' : 'bg-brand-600')} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className={cn('text-base text-ink-900', !item.is_read && 'font-semibold')}>{item.title}</p>
                  <p className="mt-0.5 text-sm text-ink-600">{item.message}</p>
                  <p className="mt-1 text-xs text-ink-500">{formatRelative(item.created_at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {item.link && (
                    <Link
                      to={item.link}
                      onClick={() => {
                        if (!item.is_read) markRead.mutate(item.notification_id)
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-control px-2.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
                    >
                      <ExternalLink className="size-4 rtl:-scale-x-100" strokeWidth={1.75} />
                      {t('notifications.open')}
                    </Link>
                  )}
                  {!item.is_read && (
                    <IconButton icon={CheckCheck} size="sm" label={t('notifications.markRead')} onClick={() => markRead.mutate(item.notification_id)} />
                  )}
                  <IconButton icon={Trash2} size="sm" label={t('notifications.delete')} onClick={() => remove.mutate(item.notification_id)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}