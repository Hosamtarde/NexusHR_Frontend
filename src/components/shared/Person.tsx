import { useCallback, useRef, useState } from 'react'
import { Avatar, Floating } from '@/components/ui'
import { cn } from '@/lib/cn'
import { useI18n } from '@/i18n'
import { PersonHover } from './PersonHover'

export type Presence = 'online' | 'away' | 'busy' | 'offline'

const presenceTone: Record<Presence, string> = { online: 'bg-success', away: 'bg-warning', busy: 'bg-danger', offline: 'bg-ink-300' }

export interface PersonRef {
  userId: number
  name: string
  src?: string | null
}

interface PersonAvatarProps {
  src?: string | null
  firstName?: string | null
  size?: 'xs' | 'sm' | 'md'
  presence?: Presence
  className?: string
}

export function PersonAvatar({ src, firstName, size = 'sm', presence, className }: PersonAvatarProps) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <Avatar src={src} firstName={firstName} size={size} />
      {presence && <span className={cn('absolute -bottom-0.5 -end-0.5 size-2.5 rounded-full ring-2 ring-white', presenceTone[presence])} aria-hidden />}
    </span>
  )
}

interface PersonCellProps {
  userId?: number | null
  name?: string | null
  src?: string | null
  subtitle?: string | null
  size?: 'xs' | 'sm' | 'md'
  card?: boolean
  to?: string
  compact?: boolean
  avatarOnly?: boolean
  presence?: Presence
  className?: string
}

export function PersonCell({ userId, name: nameProp, src, subtitle, size = 'md', card = true, to, compact = false, avatarOnly = false, presence, className }: PersonCellProps) {
  const { t } = useI18n()
  const name = nameProp || t('person.deleted')
  const sub = compact ? null : subtitle
  const avatar = <PersonAvatar src={src} firstName={nameProp ? name.split(' ')[0] : null} size={size} presence={presence} />
  const interactive = card && userId != null && Boolean(nameProp)
  const body = avatarOnly ? (
    avatar
  ) : (
    <>
      {avatar}
      <span className="min-w-0 text-start">
        <span className={cn('block truncate font-semibold text-ink-900', size === 'md' ? 'text-[15px]' : 'text-sm', interactive && 'group-hover:text-brand-700 group-hover:underline')}>{name}</span>
        {sub && <span className="block truncate text-xs text-ink-500">{sub}</span>}
      </span>
    </>
  )
  if (!interactive) return <span className={cn('flex min-w-0 items-center gap-2.5', className)}>{body}</span>
  return (
    <PersonHover userId={userId} to={to} label={name} className={cn('group flex min-w-0 items-center gap-2.5', className)}>
      {body}
    </PersonHover>
  )
}

interface PersonStackProps {
  people: PersonRef[]
  size?: 'xs' | 'sm' | 'md'
  max?: number
  showName?: boolean
  className?: string
}

export function PersonStack({ people, size = 'sm', max = 3, showName = false, className }: PersonStackProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])
  if (people.length === 0) return <span className="text-ink-400">—</span>
  const [first] = people
  if (people.length === 1 && first) return <PersonCell userId={first.userId} name={first.name} src={first.src} size={size} className={className} />
  const shown = people.slice(0, max)
  const rest = people.slice(shown.length)
  const chip = size === 'xs' ? 'size-6 text-[10px]' : size === 'md' ? 'size-10 text-sm' : 'size-8 text-xs'
  return (
    <span className={cn('relative inline-flex min-w-0 items-center gap-2', className)}>
      <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
        {shown.map((person) => (
          <PersonHover key={person.userId} userId={person.userId} label={person.name} className="rounded-full">
            <Avatar src={person.src} firstName={person.name.split(' ')[0]} size={size} className="ring-2 ring-white" />
          </PersonHover>
        ))}
        {rest.length > 0 && (
          <button
            ref={anchor}
            type="button"
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={t('person.everyone', { n: people.length })}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              setOpen((value) => !value)
            }}
            className={cn('tabular relative z-[2] inline-flex items-center justify-center rounded-full bg-ink-100 font-semibold text-ink-700 ring-2 ring-white hover:bg-ink-200', chip)}
          >
            +{rest.length}
          </button>
        )}
      </span>
      {showName && first && (
        <span className="min-w-0 truncate text-sm font-medium text-ink-900">
          {first.name} <span className="tabular text-ink-500">+{people.length - 1}</span>
        </span>
      )}
      <Floating open={open} anchorRef={anchor} onClose={close} align="start" minWidth={256} role="dialog" focusFirst={false} className="p-3">
        <div className="flex flex-col gap-2.5" aria-label={t('person.everyone', { n: people.length })}>
          {rest.map((person) => (
            <PersonCell key={person.userId} userId={person.userId} name={person.name} src={person.src} size="sm" />
          ))}
        </div>
      </Floating>
    </span>
  )
}
