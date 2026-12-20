import { UsersRound } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, usePagedList } from '@/components/shared'
import { EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { orgChartApi } from '../api'
import { orgKeys, useOrgCircle } from '../hooks'
import { dictionary } from '../i18n'
import type { OrgListRow } from '../types'

export default function TeamPage() {
  const { t } = useI18n(dictionary)
  const circle = useOrgCircle()
  const meId = circle.data?.self.user_id

  const sorters = {
    name: (a: OrgListRow, b: OrgListRow) => a.name.localeCompare(b.name),
    position: (a: OrgListRow, b: OrgListRow) => (a.position ?? '').localeCompare(b.position ?? ''),
  }

  const list = usePagedList<OrgListRow>({
    queryKey: [...orgKeys.all, 'team', meId ?? 0],
    fetchPage: (params) => orgChartApi.list({ ...params, managerId: meId ?? 0 }),
    enabled: meId !== undefined,
    search: (row) => `${row.name} ${row.position ?? ''}`,
    sorters,
    initialSort: { key: 'name', dir: 'asc' },
  })

  const columns: Column<OrgListRow>[] = [
    {
      key: 'name',
      header: t('k.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <PersonCell userId={row.user_id} name={row.name} />,
    },
    {
      key: 'position',
      header: t('oc.team.position'),
      mobile: 'aside',
      sortable: true,
      cell: (row) => row.position ?? '—',
    },
    { key: 'dept', header: t('k.department'), mobile: 'hidden', cell: (row) => row.department_name ?? '—' },
  ]

  return (
    <div>
      <PageHeader title={t('oc.team.title')} />
      <ListPanel
        noun="employee"
        list={list}
        columns={columns}
        rowKey={(row) => row.user_id}
        rowHref={(row) => `/org-chart/${row.user_id}`}
        rowLabel={(row) => row.name}
        caption={t('oc.team.title')}
        searchPlaceholder={t('oc.team.search')}
        empty={<EmptyState icon={UsersRound} title={t('oc.team.empty')} />}
      />
    </div>
  )
}
