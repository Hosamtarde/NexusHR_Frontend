import { Activity } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, usePagedList, type FilterDef } from '@/components/shared'
import { Badge, EmptyState, type Column } from '@/components/ui'
import { useEmployees } from '@/features/employees/hooks'
import { useI18n } from '@/i18n'
import { formatDateTime, fullName } from '@/lib/format'
import type { Tone } from '@/lib/tones'
import { adminApi } from '../api'
import { activityKey } from '../hooks'
import { dictionary } from '../i18n'
import { activityActions, type ActivityAction, type ActivityLog } from '../types'

const actionKeys = { create: 'st.act.create', update: 'st.act.update', delete: 'st.act.delete' } as const

const actionTones: Record<ActivityAction, Tone> = { create: 'success', update: 'brand', delete: 'danger' }

const entityKeys = {
  requests: 'st.ent.requests',
  tasks: 'st.ent.tasks',
  recruitment: 'st.ent.recruitment',
  users: 'st.ent.users',
  performance: 'st.ent.performance',
  attendance: 'st.ent.attendance',
  notifications: 'st.ent.notifications',
  'org-chart': 'st.ent.org-chart',
  payroll: 'st.ent.payroll',
  'leave-balances': 'st.ent.leave-balances',
  employees: 'st.ent.employees',
  departments: 'st.ent.departments',
  'leave-types': 'st.ent.leave-types',
} as const

type EntityKey = keyof typeof entityKeys

const entityNames = Object.keys(entityKeys) as EntityKey[]

export default function ActivityLogPage() {
  const { t } = useI18n(dictionary)
  const employees = useEmployees({ page: 1, limit: 100 })

  const names = new Map((employees.data?.data ?? []).map((item) => [item.user_id, fullName(item.user)]))
  const nameOf = (id: number | null) => (id === null ? t('st.log.system') : (names.get(id) ?? ''))
  const entityLabel = (entity: string) => (entity in entityKeys ? t(entityKeys[entity as EntityKey]) : entity)

  const filters: FilterDef<ActivityLog>[] = [
    {
      key: 'action',
      label: t('st.log.action'),
      allLabel: t('st.log.allActions'),
      options: activityActions.map((value) => ({ value, label: t(actionKeys[value]) })),
      test: (row, value) => row.action === value,
    },
    {
      key: 'entity',
      label: t('st.log.entity'),
      allLabel: t('st.log.allEntities'),
      options: entityNames.map((value) => ({ value, label: t(entityKeys[value]) })),
      test: (row, value) => row.entity === value,
    },
  ]

  const sorters = {
    when: (a: ActivityLog, b: ActivityLog) => a.created_at.localeCompare(b.created_at),
    user: (a: ActivityLog, b: ActivityLog) => nameOf(a.user_id).localeCompare(nameOf(b.user_id)),
  }

  const list = usePagedList<ActivityLog>({
    queryKey: [...activityKey, 'paged'],
    fetchPage: (params) => adminApi.logs(params),
    search: (row) => `${nameOf(row.user_id)} ${row.path}`,
    filters,
    sorters,
    initialSort: { key: 'when', dir: 'desc' },
  })

  const columns: Column<ActivityLog>[] = [
    {
      key: 'user',
      header: t('st.log.user'),
      mobile: 'primary',
      sortable: true,
      cell: (row) =>
        row.user_id === null ? (
          <span className="text-ink-500">{t('st.log.system')}</span>
        ) : (
          <PersonCell userId={row.user_id} name={nameOf(row.user_id)} />
        ),
    },
    {
      key: 'action',
      header: t('st.log.action'),
      mobile: 'aside',
      cell: (row) => (
        <Badge tone={actionTones[row.action]} dot>
          {t(actionKeys[row.action])}
        </Badge>
      ),
    },
    { key: 'entity', header: t('st.log.entity'), cell: (row) => entityLabel(row.entity) },
    {
      key: 'entityId',
      header: t('st.log.entityId'),
      mobile: 'hidden',
      cell: (row) => <span className="tabular text-ink-600">{row.entity_id ?? '—'}</span>,
    },
    {
      key: 'path',
      header: t('st.log.path'),
      mobile: 'hidden',
      cell: (row) => (
        <span dir="ltr" className="text-ink-600">
          <span className="font-medium text-ink-800">{row.method}</span> {row.path}
        </span>
      ),
    },
    {
      key: 'when',
      header: t('st.log.when'),
      sortable: true,
      cell: (row) => <span className="tabular text-ink-600">{formatDateTime(row.created_at)}</span>,
    },
  ]

  return (
    <div>
      <PageHeader title={t('st.log.title')} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.log_id}
        rowLabel={(row) => row.path}
        caption={t('st.log.title')}
        searchPlaceholder={t('st.log.search')}
        noun="log"
        empty={<EmptyState icon={Activity} title={t('st.log.empty')} />}
      />
    </div>
  )
}
