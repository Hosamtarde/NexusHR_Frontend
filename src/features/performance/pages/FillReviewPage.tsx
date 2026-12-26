import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ClipboardList } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { BackLink, DetailGrid, PersonCell } from '@/components/shared'
import {
  Button,
  ButtonLink,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Panel,
  SkeletonBlock,
  Textarea,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { RatingBadge } from '../components/RatingBadge'
import { usePlan, useReview, useSubmitReview } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformancePeople } from '../people'
import { scoreNoteMax, type PlanCriterion, type Review, type ReviewForm, type SubmitReviewBody } from '../types'
import { percentOf, scoreMap } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

const initialForm = (review: Review): ReviewForm => ({
  scores: scoreMap(review.scores),
  notes: Object.fromEntries(review.scores.map((item) => [item.criteria_id, item.note ?? ''])),
  comment: review.reviewer_comment ?? '',
})

function FillForm({ review, planCriteria }: { review: Review; planCriteria: PlanCriterion[] }) {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const people = usePerformancePeople()
  const submit = useSubmitReview()
  const [form, setForm] = useState<ReviewForm>(() => initialForm(review))
  const [attempted, setAttempted] = useState(false)

  const criteria = [...planCriteria].sort((a, b) => a.display_order - b.display_order)
  const name = people.nameOf(review.reviewed_user_id, review.reviewedUser)
  const answered = criteria.filter((item) => form.scores[item.criteria_id] !== undefined).length
  const percent = Number(percentOf(criteria, form.scores))
  const totalScore = criteria.reduce((sum, item) => sum + (form.scores[item.criteria_id] ?? 0), 0)
  const maxTotal = criteria.reduce((sum, item) => sum + item.max_score, 0)

  const setScore = (criteriaId: number, score: number) =>
    setForm((current) => ({ ...current, scores: { ...current.scores, [criteriaId]: score } }))

  const setNote = (criteriaId: number, note: string) =>
    setForm((current) => ({ ...current, notes: { ...current.notes, [criteriaId]: note } }))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setAttempted(true)
    if (answered < criteria.length) {
      toast.error(t('pf.fill.missing'))
      return
    }
    const comment = form.comment.trim()
    const body: SubmitReviewBody = {
      scores: criteria.map((item) => {
        const note = (form.notes[item.criteria_id] ?? '').trim()
        return {
          criteria_id: item.criteria_id,
          score: form.scores[item.criteria_id] ?? 0,
          note: note === '' ? undefined : note,
        }
      }),
      reviewer_comment: comment === '' ? undefined : comment,
    }
    submit.mutate(
      { id: review.review_id, body },
      {
        onSuccess: () => {
          toast.success(t('pf.fill.done', { name: name || '—' }))
          navigate('/performance/reviews')
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <div>
      <BackLink to="/performance/reviews" label={t('pf.det.back')} />
      <PageHeader
        title={t('pf.fill.title', { name: name || '—' })}
        description={t('pf.fill.desc', { plan: review.plan.plan_name })}
        meta={
          <span className="tabular text-sm text-ink-500">
            {t('pf.fill.window', {
              from: formatDate(review.plan.submission_start),
              to: formatDate(review.plan.submission_end),
            })}
          </span>
        }
      />
      <form noValidate onSubmit={handleSubmit}>
        <DetailGrid
          main={
            <div className="space-y-4">
              {criteria.map((item) => {
                const selected = form.scores[item.criteria_id]
                return (
                  <Panel key={item.criteria_id}>
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-medium text-ink-900">{item.criteria_text}</p>
                      <span className="tabular shrink-0 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800">
                        {t('pf.fill.weight', { n: item.weight })}
                      </span>
                    </div>
                    <div role="radiogroup" aria-label={item.criteria_text} className="mt-3 flex flex-wrap gap-2">
                      {Array.from({ length: item.max_score }, (_, index) => index + 1).map((value) => (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={selected === value}
                          onClick={() => setScore(item.criteria_id, value)}
                          className={cn(
                            'tabular size-10 rounded-lg border text-sm font-semibold transition-colors',
                            selected === value
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-ink-200 bg-white text-ink-700 hover:bg-ink-50',
                          )}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                    {attempted && selected === undefined && (
                      <p role="alert" className="mt-2 text-xs text-danger">
                        {t('pf.fill.missing')}
                      </p>
                    )}
                    <div className="mt-3">
                      <Input
                        aria-label={t('pf.fill.note')}
                        placeholder={t('pf.fill.note')}
                        maxLength={scoreNoteMax}
                        value={form.notes[item.criteria_id] ?? ''}
                        onChange={(event) => setNote(item.criteria_id, event.target.value)}
                      />
                    </div>
                  </Panel>
                )
              })}
              <Panel>
                <Field label={t('pf.fill.comment')} optional>
                  <Textarea
                    rows={4}
                    value={form.comment}
                    onChange={(event) => setForm((current) => ({ ...current, comment: event.target.value }))}
                  />
                </Field>
              </Panel>
            </div>
          }
          side={
            <div className="space-y-4">
              <Panel title={t('pf.rev.reviewee')}>
                {people.isPending ? (
                  '—'
                ) : (
                  <PersonCell
                    userId={review.reviewed_user_id}
                    name={name}
                    subtitle={people.positionOf(review.reviewed_user_id)}
                    size="sm"
                  />
                )}
              </Panel>
              <Panel title={t('pf.fill.live')}>
                <div className="flex items-center justify-between gap-3">
                  <RatingBadge value={answered === 0 ? null : percent} />
                  <span className="tabular text-sm text-ink-600">
                    {t('pf.fill.score', { n: totalScore, max: maxTotal })}
                  </span>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <ButtonLink to="/performance/reviews" variant="secondary">
                    {t('act.cancel')}
                  </ButtonLink>
                  <Button type="submit" loading={submit.isPending}>
                    {t('pf.fill.submit')}
                  </Button>
                </div>
              </Panel>
            </div>
          }
        />
      </form>
    </div>
  )
}

export function FillReviewPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const query = useReview(Number(id))
  const review = query.data
  const plan = usePlan(review?.plan_id ?? 0)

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
            title={t('k.notFound')}
            description={t('k.notFoundDesc')}
            action={
              <ButtonLink to="/performance/reviews" variant="secondary">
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

  if (review.review_status !== 'pending' || review.plan.plan_status !== 'active') {
    return (
      <Panel>
        <EmptyState
          icon={ClipboardList}
          title={t('pf.fill.denied')}
          action={
            <ButtonLink to="/performance/reviews" variant="secondary">
              {t('pf.det.back')}
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  if (plan.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!plan.data) {
    return (
      <Panel>
        <ErrorState onRetry={() => void plan.refetch()} />
      </Panel>
    )
  }

  return <FillForm key={review.review_id} review={review} planCriteria={plan.data.criteria} />
}
