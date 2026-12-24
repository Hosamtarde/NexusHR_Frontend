import { useMemo } from 'react'
import { ExternalLink, Inbox } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel } from '@/components/shared/ListKit'
import { useList, type FilterDef } from '@/components/shared/useList'
import { ButtonLink, EmptyState } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useApplicationColumns } from '../components/ApplicationColumns'
import { useApplications } from '../hooks'
import { dictionary } from '../i18n'
import { useRecruitmentLabels } from '../labels'
import type { Application } from '../types'

export function ApplicationsListPage() {
  const { t } = useI18n(dictionary)
  const { statusOptions } = useRecruitmentLabels()
  const query = useApplications()
  const rows = query.data?.data
  const positions = useMemo(() => [...new Set((rows ?? []).map((row) => row.applied_position))], [rows])

  const filters: FilterDef<Application>[] = [
    {
      key: 'status',
      label: t('rc.col.status'),
      allLabel: t('rc.list.allStatuses'),
      options: statusOptions,
      test: (row, value) => row.application_status === value,
    },
    {
      key: 'job',
      label: t('rc.col.job'),
      allLabel: t('rc.list.allJobs'),
      options: positions.map((value) => ({ value, label: value })),
      test: (row, value) => row.applied_position === value,
    },
  ]

  const list = useList<Application>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => `${row.applicant_name} ${row.email}`,
    filters,
  })

  const columns = useApplicationColumns()

  return (
    <div>
      <PageHeader
        title={t('rc.list.title')}
        actions={
          <ButtonLink to="/careers" variant="secondary" iconEnd={ExternalLink}>
            {t('rc.list.openCareers')}
          </ButtonLink>
        }
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.application_id}
        rowHref={(row) => `/recruitment/${row.application_id}`}
        rowLabel={(row) => row.applicant_name}
        caption={t('rc.list.title')}
        searchPlaceholder={t('rc.list.search')}
        noun="application"
        empty={<EmptyState icon={Inbox} title={t('rc.empty.title')} />}
      />
    </div>
  )
}
