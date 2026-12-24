import { useParams } from 'react-router'
import { ClipboardList, RotateCcw } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { BackLink, DetailGrid, PersonCell } from '@/components/shared'
import {
  Button,
  ButtonLink,
  DescriptionList,
  EmptyState,
  ErrorState,
  Panel,
  Progress,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatNumber } from '@/lib/format'
import { RatingBadge } from '../components/RatingBadge'
import { useCategories, useReopenReview, useReview } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformanceLabels } from '../labels'
import { usePerformancePeople } from '../people'
import { categoryBreakdown, scoreMap } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

export function ReviewDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const reviewId = Number(id)
  const toast = useToast()
  const { role } = useAuth()
  const labels = usePerformanceLabels()
  const people = usePerformancePeople()
  const categories = useCategories()
  const reopen = useReopenReview()
  const query = useReview(reviewId)
  const review = query.data
  const backTo = role === 'employee' ? '/performance/reviews/me' : '/performance/reviews'

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!review) {
    const code = errorStatus(query.error)
    if (code === 404 || code === 403) {
      return (
        <Panel>
          <EmptyState
            icon={ClipboardList}
            title={t('pf.det.denied')}
            description={t('k.notFoundDesc')}
            action={
              <ButtonLink to={backTo} variant="secondary">
                {t('pf.det.back')}
              </ButtonLink>
            }
          />
        </Panel>
      )
    }
    return (
      <Panel>
        <ErrorState onRetry={() => void query.refetch()} />
      </Panel>
    )
  }

  const name = people.nameOf(review.reviewed_user_id)
  const submitted = review.review_status === 'submitted'
  const canFill = role === 'hr_admin' || role === 'manager'
  const criteria = [...review.plan.criteria].sort((a, b) => a.display_order - b.display_order)
  const scores = scoreMap(review.scores)
  const maxTotal = criteria.reduce((sum, item) => sum + item.max_score, 0)
  const categoryName = (categoryId: number) =>
    categories.data?.data.find((item) => item.category_id === categoryId)?.category_name ?? '—'

  const handleReopen = () => {
    reopen.mutate(review.review_id, {
      onSuccess: () => toast.success(t('pf.rev.reopened', { name: name || '—' })),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div>
      <BackLink to={backTo} label={t('pf.det.back')} />
      <PageHeader
        title={t('pf.det.title', { name: name || '—' })}
        description={review.plan.plan_name}
        meta={<StatusBadge value={labels.reviewStatus(review.review_status)} />}
        actions={
          submitted && role === 'hr_admin' ? (
            <Button variant="secondary" icon={RotateCcw} loading={reopen.isPending} onClick={handleReopen}>
              {t('pf.rev.reopen')}
            </Button>
          ) : undefined
        }
      />
      {!submitted ? (
        <Panel>
          <EmptyState
            icon={ClipboardList}
            title={t('pf.det.pending')}
            action={
              canFill ? (
                <ButtonLink to={`/performance/reviews/${review.review_id}/fill`}>{t('pf.rev.fill')}</ButtonLink>
              ) : undefined
            }
          />
        </Panel>
      ) : (
        <DetailGrid
          main={
            <div className="space-y-4">
              <Panel title={t('pf.det.criteria')}>
                <ul className="divide-y divide-ink-100">
                  {criteria.map((item) => {
                    const score = scores[item.criteria_id] ?? 0
                    const note = review.scores.find((entry) => entry.criteria_id === item.criteria_id)?.note
                    return (
                      <li key={item.criteria_id} className="py-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-ink-900">{item.criteria_text}</p>
                            <p className="text-xs text-ink-500">{categoryName(item.category_id)}</p>
                          </div>
                          <span className="tabular shrink-0 text-sm font-semibold text-ink-900">
                            {t('pf.fill.score', { n: score, max: item.max_score })}
                          </span>
                        </div>
                        <div className="mt-2">
                          <Progress value={(score / item.max_score) * 100} />
                        </div>
                        {note && <p className="mt-2 text-sm text-ink-600">{note}</p>}
                      </li>
                    )
                  })}
                </ul>
              </Panel>
              {review.reviewer_comment && (
                <Panel title={t('pf.det.comment')}>
                  <p className="whitespace-pre-line text-ink-700">{review.reviewer_comment}</p>
                </Panel>
              )}
            </div>
          }
          side={
            <div className="space-y-4">
              <Panel title={t('pf.det.result')}>
                <DescriptionList
                  columns={1}
                  items={[
                    { label: t('pf.rev.score'), value: <RatingBadge value={review.final_percentage} /> },
                    {
                      label: t('pf.fill.live'),
                      value: (
                        <span className="tabular">
                          {t('pf.fill.score', { n: formatNumber(review.total_score ?? 0), max: maxTotal })}
                        </span>
                      ),
                    },
                    {
                      label: t('pf.det.submittedAt'),
                      value: review.submitted_at ? formatDate(review.submitted_at) : '—',
                    },
                    {
                      label: t('pf.rev.reviewer'),
                      value:
                        review.reviewed_by === null || people.isPending ? (
                          '—'
                        ) : (
                          <PersonCell userId={review.reviewed_by} name={people.nameOf(review.reviewed_by)} size="sm" />
                        ),
                    },
                  ]}
                />
              </Panel>
              <Panel title={t('pf.det.byCategory')}>
                <ul className="space-y-3">
                  {categoryBreakdown(criteria, scores).map((entry) => (
                    <li key={entry.categoryId}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                        <span className="text-ink-700">{categoryName(entry.categoryId)}</span>
                        <span className="tabular font-semibold text-ink-900">{formatNumber(entry.percent)}%</span>
                      </div>
                      <Progress value={entry.percent} />
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          }
        />
      )}
    </div>
  )
}
