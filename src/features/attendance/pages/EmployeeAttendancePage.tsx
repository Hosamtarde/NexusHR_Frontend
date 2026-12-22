import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { UserRoundX } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { useEmployeeCard } from '@/components/shared'
import { ButtonLink, EmptyState, Input } from '@/components/ui'
import { useI18n } from '@/i18n'
import { RecordsTable } from '../components/RecordsTable'
import { SummaryStrip } from '../components/SummaryStrip'
import { useEmployeeAttendance } from '../hooks'
import { dictionary } from '../i18n'

export default function EmployeeAttendancePage() {
  const { t } = useI18n(dictionary)
  const id = Number(useParams().id)
  const valid = Number.isInteger(id) && id > 0
  const [from, setFrom] = useState<string | null>(null)
  const [to, setTo] = useState<string | null>(null)
  const card = useEmployeeCard(id, valid)
  const attendance = useEmployeeAttendance(id, valid)
  const rows = attendance.data?.data

  const { newest, oldest } = useMemo(() => {
    let latest = ''
    let earliest = ''
    for (const row of rows ?? []) {
      if (!latest || row.attendance_date > latest) latest = row.attendance_date
      if (!earliest || row.attendance_date < earliest) earliest = row.attendance_date
    }
    return { newest: latest, oldest: earliest }
  }, [rows])

  const start = from ?? oldest
  const end = to ?? newest

  const records = useMemo(
    () => rows?.filter((row) => (!start || row.attendance_date >= start) && (!end || row.attendance_date <= end)),
    [rows, start, end],
  )

  const back = (
    <ButtonLink to="/attendance" variant="secondary">
      {t('at.emp.back')}
    </ButtonLink>
  )

  if (!valid || attendance.isError) {
    return <EmptyState icon={UserRoundX} title={t('k.notFound')} description={t('at.emp.denied')} action={back} />
  }

  const name = card.data?.fullName ?? ''
  const query = { data: records, isPending: attendance.isPending, isError: attendance.isError, refetch: attendance.refetch }

  return (
    <div>
      <PageHeader
        title={name ? t('at.emp.title', { name }) : t('at.title')}
        description={card.data?.position ?? undefined}
        actions={back}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-ink-600">
          {t('at.from')}
          <Input
            type="date"
            value={start}
            min={oldest || undefined}
            max={end || undefined}
            onChange={(event) => event.target.value && setFrom(event.target.value)}
            className="w-44"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-600">
          {t('at.to')}
          <Input
            type="date"
            value={end}
            min={start || undefined}
            max={newest || undefined}
            onChange={(event) => event.target.value && setTo(event.target.value)}
            className="w-44"
          />
        </label>
      </div>
      <SummaryStrip records={records ?? []} />
      <RecordsTable query={query} />
    </div>
  )
}
