import { Link, useNavigate } from 'react-router'
import { Bell, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatRelative } from '@/lib/format'
import { useI18n } from '@/i18n'
import { TileButton } from '@/components/layout/TopbarParts'
import { Popover } from '@/components/ui'
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from '../hooks'

export function NotificationBell() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { data: unread = 0 } = useUnreadCount()
  const { data } = useNotifications({ page: 1, limit: 8 })
  const markRead = useMarkRead()
  const markAllRead = useMarkAllRead()
  const latest = data?.data ?? []

  return (
    <Popover
      className="w-[min(92vw,400px)]"
      trigger={({ toggle, open, id }) => (
        <TileButton
          icon={Bell}
          label={unread ? t('top.notificationsUnread', { n: unread }) : t('top.notifications')}
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
        >
          {unread > 0 && (
            <span className="absolute -top-1.5 -end-1.5 grid size-[18px] place-items-center" aria-hidden>
              <span className="absolute inset-0 animate-ping-soft rounded-full bg-accent/70" />
              <span className="tabular relative grid size-[18px] place-items-center rounded-full bg-accent text-[11px] leading-none font-bold text-side-950 ring-2 ring-white">
                {unread}
              </span>
            </span>
          )}
        </TileButton>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
            <p className="font-semibold text-ink-900">{t('top.notifications')}</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
              >
                <CheckCheck className="size-4" strokeWidth={1.75} />
                {t('top.markAllRead')}
              </button>
            )}
          </div>
          {latest.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-ink-500">{t('top.noNotifications')}</p>
          ) : (
            <ul className="scrollbar-thin max-h-[60vh] divide-y divide-ink-100 overflow-y-auto">
              {latest.map((item) => (
                <li key={item.notification_id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.is_read) markRead.mutate(item.notification_id)
                      close()
                      if (item.link) navigate(item.link)
                    }}
                    className="relative flex w-full gap-3 px-4 py-3.5 text-start transition-colors hover:bg-ink-50"
                  >
                    <span className={cn('mt-2 size-2 shrink-0 rounded-full', item.is_read ? 'bg-transparent' : 'bg-brand-600')} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm text-ink-900', !item.is_read && 'font-semibold')}>{item.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-ink-600">{item.message}</p>
                      <p className="mt-1 text-xs text-ink-500">{formatRelative(item.created_at)}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-ink-100 p-1.5">
            <Link to="/notifications" onClick={close} className="block rounded-control py-2 text-center text-sm font-medium text-brand-700 hover:bg-brand-50">
              {t('top.viewAllNotifications')}
            </Link>
          </div>
        </div>
      )}
    </Popover>
  )
}