import { ClipboardCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList } from '@/components/shared'
import { EmptyState, Panel, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatNumber } from '@/lib/format'
import { RatingBadge } from '../components/RatingBadge'
import { useMyReviews } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformancePeople } from '../people'
import type { Review } from '../types'

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Panel>
      <p className="text-xs text-ink-500">{label}</p>
      <div className="tabular mt-1 text-2xl font-semibold text-ink-900">{children}</div>
    </Panel>
  )
}

export function MyReviewsPage() {
  const { t } = useI18n(dictionary)
  const people = usePerformancePeople()
  const query = useMyReviews()
  const rows = query.data

  const list = useList<Review>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => row.plan.plan_name,
    filters: [],
    sorters: {
      plan: (a, b) => a.plan.plan_name.localeCompare(b.plan.plan_name),
      date: (a, b) => (a.submitted_at ?? '').localeCompare(b.submitted_at ?? ''),
    },
    initialSort: { key: 'date', dir: 'desc' },
  })

  const reviews = rows ?? []
  const scored = reviews.filter((row) => row.final_percentage !== null)
  const average =
    scored.length === 0 ? null : scored.reduce((sum, row) => sum + (row.final_percentage ?? 0), 0) / scored.length
  const latest = [...reviews].sort((a, b) => (b.submitted_at ?? '').localeCompare(a.submitted_at ?? ''))[0]

  const columns: Column<Review>[] = [
    {
      key: 'plan',
      header: t('pf.rev.plan'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{row.plan.plan_name}</span>,
    },
    {
      key: 'date',
      header: t('pf.det.submittedAt'),
      mobile: 'meta',
      sortable: true,
      cell: (row) => (
        <span className="tabular text-ink-600">{row.submitted_at ? formatDate(row.submitted_at) : '—'}</span>
      ),
    },
    {
      key: 'reviewer',
      header: t('pf.rev.reviewer'),
      mobile: 'hidden',
      cell: (row) =>
        row.reviewed_by === null || people.isPending ? (
          '—'
        ) : (
          <PersonCell userId={row.reviewed_by} name={people.nameOf(row.reviewed_by)} size="sm" />
        ),
    },
    {
      key: 'score',
      header: t('pf.rev.score'),
      mobile: 'aside',
      cell: (row) => <RatingBadge value={row.final_percentage} />,
    },
  ]

  return (
    <div>
      <PageHeader title={t('pf.rev.mine')} />
      {reviews.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Figure label={t('pf.rev.latest')}>
            <RatingBadge value={latest?.final_percentage ?? null} />
          </Figure>
          <Figure label={t('pf.rev.count')}>{formatNumber(reviews.length)}</Figure>
          <Figure label={t('pf.rev.avg')}>{average === null ? '—' : `${formatNumber(average)}%`}</Figure>
        </div>
      )}
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.review_id}
        rowHref={(row) => `/performance/reviews/${row.review_id}`}
        rowLabel={(row) => row.plan.plan_name}
        caption={t('pf.rev.mine')}
        searchPlaceholder={t('pf.rev.search')}
        noun="review"
        empty={<EmptyState icon={ClipboardCheck} title={t('pf.rev.noneMine')} />}
      />
    </div>
  )
}
