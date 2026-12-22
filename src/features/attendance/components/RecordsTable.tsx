import { CalendarCheck2 } from 'lucide-react'
import { ListPanel, PersonCell, useList, type FilterDef, type QueryLike } from '@/components/shared'
import { EmptyState, StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatNumber, formatTime } from '@/lib/format'
import { dictionary } from '../i18n'
import { attendanceStatuses, type AttendanceRecord } from '../types'
import { statusKeys, statusTones, type AttendancePerson } from '../utils'

interface RecordsTableProps {
  query: QueryLike<AttendanceRecord[]>
  people?: ReadonlyMap<number, AttendancePerson>
}

export function RecordsTable({ query, people }: RecordsTableProps) {
  const { t } = useI18n(dictionary)
  const showPerson = people !== undefined
  const nameOf = (userId: number) => people?.get(userId)?.name ?? ''

  const filters: FilterDef<AttendanceRecord>[] = [
    {
      key: 'status',
      label: t('at.col.status'),
      allLabel: t('k.allStatuses'),
      options: attendanceStatuses.map((status) => ({ value: status, label: t(statusKeys[status]) })),
      test: (row, value) => row.attendance_status === value,
    },
  ]

  const list = useList<AttendanceRecord>({
    query,
    filters,
    search: showPerson ? (row) => nameOf(row.user_id) : undefined,
    sorters: {
      date: (a, b) => a.attendance_date.localeCompare(b.attendance_date),
      hours: (a, b) => (a.working_hours ?? 0) - (b.working_hours ?? 0),
      name: (a, b) => nameOf(a.user_id).localeCompare(nameOf(b.user_id)),
    },
    initialSort: { key: showPerson ? 'name' : 'date', dir: showPerson ? 'asc' : 'desc' },
  })

  const personColumn: Column<AttendanceRecord> = {
    key: 'name',
    header: t('at.col.employee'),
    mobile: 'primary',
    sortable: true,
    cell: (row) => (
      <PersonCell userId={row.user_id} name={nameOf(row.user_id)} subtitle={people?.get(row.user_id)?.position} />
    ),
  }

  const columns: Column<AttendanceRecord>[] = [
    ...(showPerson ? [personColumn] : []),
    {
      key: 'date',
      header: t('at.col.date'),
      mobile: showPerson ? 'hidden' : 'primary',
      sortable: true,
      cell: (row) => <span className="tabular">{formatDate(row.attendance_date)}</span>,
    },
    {
      key: 'in',
      header: t('at.col.in'),
      cell: (row) => <span className="tabular">{formatTime(row.check_in_time)}</span>,
    },
    {
      key: 'out',
      header: t('at.col.out'),
      cell: (row) => <span className="tabular">{formatTime(row.check_out_time)}</span>,
    },
    {
      key: 'hours',
      header: t('at.col.hours'),
      sortable: true,
      mobile: 'hidden',
      cell: (row) => <span className="tabular">{row.working_hours == null ? '—' : formatNumber(row.working_hours)}</span>,
    },
    {
      key: 'status',
      header: t('at.col.status'),
      mobile: 'aside',
      cell: (row) => (
        <StatusBadge value={{ label: t(statusKeys[row.attendance_status]), tone: statusTones[row.attendance_status] }} />
      ),
    },
  ]

  return (
    <ListPanel
      list={list}
      columns={columns}
      rowKey={(row) => row.attendance_id}
      rowHref={showPerson ? (row) => `/attendance/employee/${row.user_id}` : undefined}
      rowLabel={(row) => nameOf(row.user_id)}
      hideSearch={!showPerson}
      searchPlaceholder={t('at.search')}
      caption={t('at.title')}
      noun="record"
      empty={<EmptyState icon={CalendarCheck2} title={t('at.empty')} />}
    />
  )
}
