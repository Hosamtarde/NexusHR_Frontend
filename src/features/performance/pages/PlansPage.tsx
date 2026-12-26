import { ClipboardList, Plus } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, RowActions, useList, type FilterDef } from '@/components/shared'
import { ButtonLink, EmptyState, StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate } from '@/lib/format'
import { usePlans } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformanceLabels } from '../labels'
import { usePlanScope, usePlanTransition } from '../planTools'
import type { PlanSummary } from '../types'

export function PlansPage() {
  const { t } = useI18n(dictionary)
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const labels = usePerformanceLabels()
  const { scopeOf } = usePlanScope()
  const transition = usePlanTransition()
  const query = usePlans()
  const rows = query.data?.data

  const filters: FilterDef<PlanSummary>[] = [
    {
      key: 'status',
      label: t('k.status'),
      allLabel: t('k.allStatuses'),
      options: labels.planStatusOptions,
      test: (row, value) => row.plan_status === value,
    },
  ]

  const list = useList<PlanSummary>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => row.plan_name,
    filters,
    sorters: {
      name: (a, b) => a.plan_name.localeCompare(b.plan_name),
      period: (a, b) => a.period_start.localeCompare(b.period_start),
    },
    initialSort: { key: 'period', dir: 'desc' },
  })

  const actions: Column<PlanSummary> = {
    key: 'actions',
    header: t('k.actions'),
    mobile: 'hidden',
    align: 'end',
    cell: (row) => (
      <RowActions
        actions={[
          { label: t('k.view'), to: `/performance/plans/${row.plan_id}` },
          ...(row.plan_status === 'draft'
            ? [
                { label: t('act.edit'), to: `/performance/plans/${row.plan_id}/edit` },
                { label: t('pf.plan.activate'), onSelect: () => transition.run(row, 'activate') },
              ]
            : []),
          ...(row.plan_status === 'active' ? [{ label: t('pf.plan.close'), onSelect: () => transition.run(row, 'close') }] : []),
        ]}
      />
    ),
  }

  const columns: Column<PlanSummary>[] = [
    {
      key: 'name',
      header: t('pf.plan.name'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{row.plan_name}</span>,
    },
    {
      key: 'period',
      header: t('pf.plan.period'),
      mobile: 'hidden',
      sortable: true,
      cell: (row) => (
        <span className="tabular text-ink-600">
          {formatDate(row.period_start)} – {formatDate(row.period_end)}
        </span>
      ),
    },
    {
      key: 'window',
      header: t('pf.plan.window'),
      mobile: 'hidden',
      cell: (row) => (
        <span className="tabular text-ink-600">
          {formatDate(row.submission_start)} – {formatDate(row.submission_end)}
        </span>
      ),
    },
    { key: 'scope', header: t('pf.plan.scope'), mobile: 'hidden', cell: (row) => scopeOf(row) },
    {
      key: 'status',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => <StatusBadge value={labels.planStatus(row.plan_status)} />,
    },
    ...(isHr ? [actions] : []),
  ]

  return (
    <div>
      <PageHeader
        title={t('pf.plan.title')}
        actions={
          isHr ? (
            <ButtonLink to="/performance/plans/new" icon={Plus}>
              {t('pf.plan.add')}
            </ButtonLink>
          ) : undefined
        }
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.plan_id}
        rowHref={(row) => `/performance/plans/${row.plan_id}`}
        rowLabel={(row) => row.plan_name}
        caption={t('pf.plan.title')}
        searchPlaceholder={t('pf.plan.search')}
        noun="plan"
        empty={<EmptyState icon={ClipboardList} title={t('pf.plan.empty')} />}
      />
    </div>
  )
}
