import { useState } from 'react'
import { LogIn, LogOut } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { WorkdayRibbon, useEmployeeCard } from '@/components/shared'
import { Button, Panel, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate, formatTime } from '@/lib/format'
import { toApiError } from '@/lib/http'
import { useCheckIn, useCheckOut, useTodayRecord } from '../hooks'
import { dictionary } from '../i18n'
import { statusKeys } from '../utils'

export function CheckCard() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const { user, role } = useAuth()
  const [now] = useState(() => new Date())
  const userId = user?.user_id ?? null
  const card = useEmployeeCard(userId ?? 0, userId !== null)
  const record = useTodayRecord().data
  const checkInMutation = useCheckIn()
  const checkOutMutation = useCheckOut()

  const known = card.data?.todayStatus ?? null
  const checkedIn = Boolean(record?.check_in_time) || known === 'present' || known === 'late'
  const checkedOut = Boolean(record?.check_out_time)
  const onLeave = record === null && known === 'on_leave'
  const ready = record !== null || !card.isPending
  const pending = checkInMutation.isPending || checkOutMutation.isPending
  const showState = role !== 'employee' || checkedIn || onLeave
  const showRibbon = Boolean(record?.check_in_time) || (role !== 'employee' && !checkedIn && !onLeave)

  const failed = (error: unknown) => toast.error(toApiError(error).messages.join(' '))

  const text = record?.check_out_time
    ? t('at.out', { time: formatTime(record.check_out_time) })
    : record?.check_in_time
      ? t('at.in', { time: formatTime(record.check_in_time) })
      : known
        ? t('person.today', { status: t(statusKeys[known]) })
        : t('at.notIn')

  const action =
    !ready || onLeave ? undefined : !checkedIn ? (
      <Button
        icon={LogIn}
        disabled={pending}
        onClick={() => checkInMutation.mutate(undefined, { onSuccess: () => toast.success(t('at.doneIn')), onError: failed })}
      >
        {t('at.checkIn')}
      </Button>
    ) : !checkedOut ? (
      <Button
        icon={LogOut}
        variant="secondary"
        disabled={pending}
        onClick={() => checkOutMutation.mutate(undefined, { onSuccess: () => toast.success(t('at.doneOut')), onError: failed })}
      >
        {t('at.checkOut')}
      </Button>
    ) : undefined

  return (
    <Panel className="mb-6" title={t('at.today')} description={formatDate(now)} actions={action} flush={!showState}>
      {showState && (
        <>
          {showRibbon && <WorkdayRibbon checkIn={record?.check_in_time ?? null} checkOut={record?.check_out_time ?? null} />}
          <p className={cn('text-sm text-ink-600', showRibbon && 'mt-3')}>{text}</p>
        </>
      )}
    </Panel>
  )
}
