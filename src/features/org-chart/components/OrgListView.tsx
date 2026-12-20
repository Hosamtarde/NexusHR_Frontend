import { useState } from 'react'
import { Network } from 'lucide-react'
import { ListPanel, PersonCell, RowActions, usePagedList, type FilterDef } from '@/components/shared'
import { Badge, EmptyState, type Column } from '@/components/ui'
import { useDepartments } from '@/features/employees/hooks'
import { useI18n } from '@/i18n'
import { orgChartApi } from '../api'
import { orgKeys, useOrgCircle, useOrgList } from '../hooks'
import { dictionary } from '../i18n'
import type { OrgListRow } from '../types'
import { ChangeManagerModal } from './ChangeManagerModal'

export function OrgListView() {
  const { t } = useI18n(dictionary)
  const circle = useOrgCircle()
  const departments = useDepartments()
  const managers = useOrgList({ page: 1, limit: 100 })
  const [editing, setEditing] = useState<OrgListRow | null>(null)
  const meId = circle.data?.self.user_id
  const isHr = circle.data?.self.role === 'hr_admin'

  const filters: FilterDef<OrgListRow>[] = [
    {
      key: 'dept',
      label: t('k.department'),
      allLabel: t('k.allDepartments'),
      options: (departments.data ?? []).map((item) => ({ value: item.department_name, label: item.department_name })),
      test: (row, value) => row.department_name === value,
    },
    {
      key: 'manager',
      label: t('k.manager'),
      allLabel: t('oc.allManagers'),
      options: (managers.data?.data ?? [])
        .filter((row) => row.direct_reports > 0)
        .map((row) => ({ value: String(row.user_id), label: row.name })),
      test: (row, value) => String(row.reports_to ?? '') === value,
    },
  ]

  const sorters = {
    name: (a: OrgListRow, b: OrgListRow) => a.name.localeCompare(b.name),
    reports: (a: OrgListRow, b: OrgListRow) => a.direct_reports - b.direct_reports,
  }

  const list = usePagedList<OrgListRow>({
    queryKey: [...orgKeys.all, 'paged'],
    fetchPage: (params) => orgChartApi.list(params),
    search: (row) => `${row.name} ${row.position ?? ''}`,
    filters,
    sorters,
  })

  const columns: Column<OrgListRow>[] = [
    {
      key: 'name',
      header: t('k.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <PersonCell userId={row.user_id} name={row.name} subtitle={row.position} />
          {row.user_id === meId && <Badge tone="brand">{t('oc.you')}</Badge>}
        </div>
      ),
    },
    { key: 'dept', header: t('k.department'), mobile: 'hidden', cell: (row) => row.department_name ?? '—' },
    {
      key: 'manager',
      header: t('k.manager'),
      cell: (row) =>
        row.reports_to === null ? (
          <span className="text-ink-500">{t('k.none')}</span>
        ) : (
          <PersonCell userId={row.reports_to} name={row.manager_name} size="xs" />
        ),
    },
    {
      key: 'reports',
      header: t('oc.directReports'),
      mobile: 'aside',
      sortable: true,
      cell: (row) => <span className="tabular">{row.direct_reports}</span>,
    },
  ]

  if (isHr) {
    columns.push({
      key: 'actions',
      header: <span className="sr-only">{t('k.actions')}</span>,
      mobile: 'hidden',
      align: 'end',
      cell: (row) => (
        <RowActions
          actions={[
            { label: t('k.view'), to: `/employees/${row.user_id}` },
            { label: t('oc.change'), onSelect: () => setEditing(row) },
          ]}
        />
      ),
    })
  }

  return (
    <>
      <ListPanel
        noun="employee"
        list={list}
        columns={columns}
        rowKey={(row) => row.user_id}
        rowLabel={(row) => row.name}
        caption={t('oc.title')}
        searchPlaceholder={t('oc.search')}
        empty={<EmptyState icon={Network} title={t('k.noResults')} />}
      />
      {editing && <ChangeManagerModal key={editing.user_id} person={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
