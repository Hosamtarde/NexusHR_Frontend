import { useMemo, useState } from 'react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { Input, Select, Tabs } from '@/components/ui'
import { useOrgList } from '@/features/org-chart/hooks'
import { useI18n } from '@/i18n'
import { CheckCard } from '../components/CheckCard'
import { RecordsTable } from '../components/RecordsTable'
import { SummaryStrip } from '../components/SummaryStrip'
import { useAttendanceList, useEmployeeAttendance } from '../hooks'
import { dictionary } from '../i18n'
import type { AttendanceTab } from '../types'
import type { AttendancePerson } from '../utils'

const orgParams = { page: 1, limit: 100 }

function MineTab({ userId }: { userId: number | null }) {
  const mine = useEmployeeAttendance(userId ?? 0, userId !== null)
  const rows = mine.data?.data
  const query = { data: rows, isPending: mine.isPending, isError: mine.isError, refetch: mine.refetch }
  return (
    <>
      <SummaryStrip records={rows ?? []} />
      <RecordsTable query={query} />
    </>
  )
}

function GroupTab({ isHr }: { isHr: boolean }) {
  const { t } = useI18n(dictionary)
  const [day, setDay] = useState<string | null>(null)
  const [dept, setDept] = useState('')
  const attendance = useAttendanceList()
  const org = useOrgList(orgParams)

  const people = useMemo(
    () =>
      new Map<number, AttendancePerson>(
        (org.data?.data ?? []).map((row) => [
          row.user_id,
          { position: row.position, department: row.department_name },
        ]),
      ),
    [org.data],
  )

  const departments = useMemo(
    () =>
      [...new Set(Array.from(people.values(), (person) => person.department).filter((value): value is string => value !== null))].sort(),
    [people],
  )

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

  const activeDay = day ?? newest

  const dayRows = useMemo(
    () =>
      rows?.filter(
        (row) => row.attendance_date === activeDay && (!dept || people.get(row.user_id)?.department === dept),
      ),
    [rows, activeDay, dept, people],
  )

  const query = { data: dayRows, isPending: attendance.isPending, isError: attendance.isError, refetch: attendance.refetch }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-ink-600">
          {t('at.day')}
          <Input
            type="date"
            value={activeDay}
            min={oldest || undefined}
            max={newest || undefined}
            onChange={(event) => event.target.value && setDay(event.target.value)}
            className="w-44"
          />
        </label>
        {isHr && (
          <Select
            aria-label={t('k.department')}
            value={dept}
            onChange={(event) => setDept(event.target.value)}
            options={[
              { value: '', label: t('k.allDepartments') },
              ...departments.map((name) => ({ value: name, label: name })),
            ]}
          />
        )}
      </div>
      <SummaryStrip records={dayRows ?? []} />
      <RecordsTable query={query} people={people} />
    </>
  )
}

export default function AttendancePage() {
  const { t } = useI18n(dictionary)
  const { user, role } = useAuth()
  const [tab, setTab] = useState<AttendanceTab>('mine')
  const staff = role === 'manager' || role === 'hr_admin'

  return (
    <div>
      <PageHeader title={staff ? t('at.title') : t('at.titleMine')} />
      <CheckCard />
      {staff ? (
        <>
          <Tabs
            label={t('at.title')}
            value={tab}
            onChange={setTab}
            className="mb-6"
            items={[
              { value: 'mine', label: t('at.tab.mine') },
              { value: 'group', label: role === 'hr_admin' ? t('at.tab.all') : t('at.tab.team') },
            ]}
          />
          {tab === 'mine' ? <MineTab userId={user?.user_id ?? null} /> : <GroupTab isHr={role === 'hr_admin'} />}
        </>
      ) : (
        <MineTab userId={user?.user_id ?? null} />
      )}
    </div>
  )
}
