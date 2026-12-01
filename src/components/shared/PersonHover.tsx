import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Clock, Mail, Network, UserRound, UsersRound } from 'lucide-react'
import { Avatar, Badge, ButtonLink, ErrorState, Floating, SkeletonBlock } from '@/components/ui'
import { cn } from '@/lib/cn'
import { ApiError } from '@/lib/http'
import type { Tone } from '@/lib/tones'
import { useI18n, type TKey } from '@/i18n'
import { useAuth } from '@/app/auth'
import { canAccess } from '@/app/access'
import { useEmployeeCard } from './hooks'
import type { AttendanceStatus } from './types'

const statusTone: Record<AttendanceStatus, Tone> = { present: 'success', late: 'warning', absent: 'danger', on_leave: 'info' }

interface PersonHoverProps {
  userId: number
  to?: string
  label: string
  className?: string
  children: ReactNode
}

export function PersonHover({ userId, to, label, className, children }: PersonHoverProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const touch = useRef(false)
  const close = useCallback(() => setOpen(false), [])
  const schedule = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(next), delay)
  }
  const hold = () => window.clearTimeout(timer.current)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const shared = {
    ref: anchor,
    className: cn('relative z-[2] rounded-control text-start', className),
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': open,
    'aria-label': t('person.card', { name: label }),
    onPointerDown: (event: PointerEvent) => {
      touch.current = event.pointerType !== 'mouse'
      event.stopPropagation()
    },
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') schedule(true, 250)
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') schedule(false, 150)
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(':focus-visible')) schedule(true, 0)
    },
    onBlur: () => schedule(false, 150),
  }
  return (
    <>
      {to ? (
        <Link
          {...shared}
          to={to}
          onClick={(event) => {
            event.stopPropagation()
            if (touch.current) {
              event.preventDefault()
              setOpen((value) => !value)
            }
          }}
        >
          {children}
        </Link>
      ) : (
        <button
          {...shared}
          type="button"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            hold()
            setOpen((value) => !value)
          }}
        >
          {children}
        </button>
      )}
      <Floating open={open} anchorRef={anchor} onClose={close} align="start" minWidth={288} role="dialog" focusFirst={false} className="w-72 overflow-hidden">
        <div onPointerEnter={hold} onPointerLeave={() => schedule(false, 150)} aria-label={t('person.cardTitle')}>
          <CardBody userId={userId} />
        </div>
      </Floating>
    </>
  )
}

function CardBody({ userId }: { userId: number }) {
  const { t } = useI18n()
  const { role } = useAuth()
  const card = useEmployeeCard(userId)
  if (card.isPending) return <SkeletonBlock className="p-4" />
  if (card.isError) {
    if (card.error instanceof ApiError && card.error.status === 404) return <p className="p-4 text-sm text-ink-600">{t('person.noData')}</p>
    return <ErrorState compact onRetry={() => void card.refetch()} />
  }
  const data = card.data
  const links = [
    { to: `/employees/${userId}`, label: t('person.fullProfile'), primary: true },
    { to: `/attendance/employee/${userId}`, label: t('person.attendance'), icon: Clock },
    { to: `/org-chart/${userId}`, label: t('person.inOrg'), icon: Network },
  ].filter((link) => canAccess(role, link.to))
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b border-ink-100 p-4">
        <Avatar src={data.profileImage} firstName={data.fullName.split(' ')[0]} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink-900">{data.fullName}</p>
          <p className="truncate text-sm text-ink-600">{data.position ?? '—'}</p>
          <Badge tone={data.todayStatus ? statusTone[data.todayStatus] : 'neutral'} dot className="mt-1.5">
            {t('person.today', { status: data.todayStatus ? t(`status.${data.todayStatus}` as TKey) : t('person.notCheckedIn') })}
          </Badge>
        </div>
      </div>
      <dl className="divide-y divide-ink-100 px-4">
        {[
          { icon: Mail, label: t('person.email'), value: <span dir="ltr">{data.email}</span> },
          { icon: Network, label: t('person.department'), value: data.department ?? '—' },
          { icon: UserRound, label: t('person.manager'), value: data.managerName ?? t('person.none') },
          { icon: UsersRound, label: t('person.reports'), value: data.directReports },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-2.5 py-2.5">
            <Icon className="size-4 shrink-0 text-ink-400" strokeWidth={1.75} />
            <dt className="w-24 shrink-0 text-xs text-ink-500">{label}</dt>
            <dd className="min-w-0 truncate text-sm text-ink-900">{value}</dd>
          </div>
        ))}
      </dl>
      {links.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-ink-100 p-3">
          {links.map((link) => (
            <ButtonLink key={link.to} to={link.to} size="sm" variant={link.primary ? 'primary' : 'secondary'} icon={link.icon}>
              {link.label}
            </ButtonLink>
          ))}
        </div>
      )}
    </div>
  )
}
