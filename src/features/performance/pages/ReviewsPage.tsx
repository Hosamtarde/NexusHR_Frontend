import { ClipboardCheck, PenLine } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList, type FilterDef } from '@/components/shared'
import { ButtonLink, EmptyState, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate } from '@/lib/format'
import { usePendingReviews } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformancePeople } from '../people'
import type { Review } from '../types'

export function ReviewsPage() {
  const { t } = useI18n(dictionary)
  const people = usePerformancePeople()
  const query = usePendingReviews()
  const rows = query.data

  const planOptions = Array.from(new Map((rows ?? []).map((row) => [row.plan_id, row.plan.plan_name])).entries()).map(
    ([value, label]) => ({ value: String(value), label }),
  )

  const filters: FilterDef<Review>[] = [
    {
      key: 'plan',
      label: t('pf.rev.plan'),
      allLabel: t('pf.rev.allPlans'),
      options: planOptions,
      test: (row, value) => String(row.plan_id) === value,
    },
  ]

  const list = useList<Review>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => `${people.nameOf(row.reviewed_user_id)} ${row.plan.plan_name}`,
    filters,
    sorters: {
      person: (a, b) => people.nameOf(a.reviewed_user_id).localeCompare(people.nameOf(b.reviewed_user_id)),
      plan: (a, b) => a.plan.plan_name.localeCompare(b.plan.plan_name),
      deadline: (a, b) => a.plan.submission_end.localeCompare(b.plan.submission_end),
    },
    initialSort: { key: 'deadline', dir: 'asc' },
  })

  const columns: Column<Review>[] = [
    {
      key: 'person',
      header: t('pf.rev.reviewee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) =>
        people.isPending ? (
          '—'
        ) : (
          <PersonCell
            userId={row.reviewed_user_id}
            name={people.nameOf(row.reviewed_user_id)}
            subtitle={people.positionOf(row.reviewed_user_id)}
            size="sm"
          />
        ),
    },
    {
      key: 'plan',
      header: t('pf.rev.plan'),
      mobile: 'meta',
      sortable: true,
      cell: (row) => <span className="text-ink-700">{row.plan.plan_name}</span>,
    },
    {
      key: 'deadline',
      header: t('pf.plan.subEnd'),
      mobile: 'hidden',
      sortable: true,
      cell: (row) => <span className="tabular text-ink-600">{formatDate(row.plan.submission_end)}</span>,
    },
    {
      key: 'actions',
      header: t('k.actions'),
      mobile: 'aside',
      align: 'end',
      cell: (row) => (
        <ButtonLink to={`/performance/reviews/${row.review_id}/fill`} variant="secondary" icon={PenLine}>
          {t('pf.rev.fill')}
        </ButtonLink>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={t('pf.rev.title')}
        meta={rows ? <span className="text-sm text-ink-500">{t('pf.rev.pendingCount', { n: rows.length })}</span> : undefined}
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.review_id}
        rowHref={(row) => `/performance/reviews/${row.review_id}/fill`}
        rowLabel={(row) => people.nameOf(row.reviewed_user_id)}
        caption={t('pf.rev.title')}
        searchPlaceholder={t('pf.rev.search')}
        noun="review"
        empty={<EmptyState icon={ClipboardCheck} title={t('pf.rev.empty')} />}
      />
    </div>
  )
}
