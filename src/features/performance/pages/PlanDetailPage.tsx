import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ClipboardList, Pencil, Play, Square, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { BackLink, DetailGrid } from '@/components/shared'
import {
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  Panel,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate } from '@/lib/format'
import { useCategories, usePlan, useRemovePlan } from '../hooks'
import { dictionary } from '../i18n'
import { usePerformanceLabels } from '../labels'
import { usePlanScope, usePlanTransition } from '../planTools'
import { totalWeightOf } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

export function PlanDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const planId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const labels = usePerformanceLabels()
  const { scopeOf } = usePlanScope()
  const transition = usePlanTransition()
  const query = usePlan(planId)
  const categories = useCategories()
  const remove = useRemovePlan()
  const [deleting, setDeleting] = useState(false)
  const plan = query.data

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!plan) {
    const code = errorStatus(query.error)
    if (code === 404 || code === 403) {
      return (
        <Panel>
          <EmptyState
            icon={ClipboardList}
            title={t('k.notFound')}
            description={t('k.notFoundDesc')}
            action={
              <ButtonLink to="/performance/plans" variant="secondary">
                {t('pf.plan.back')}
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

  const categoryName = (categoryId: number) =>
    categories.data?.data.find((item) => item.category_id === categoryId)?.category_name ?? '—'

  const criteria = [...plan.criteria].sort((a, b) => a.display_order - b.display_order)

  const confirmDelete = () => {
    remove.mutate(plan.plan_id, {
      onSuccess: () => {
        toast.success(t('pf.plan.deleted'))
        navigate('/performance/plans')
      },
      onError: (error) => {
        toast.error(error.message)
        setDeleting(false)
      },
    })
  }

  return (
    <div>
      <BackLink to="/performance/plans" label={t('pf.plan.back')} />
      <PageHeader
        title={plan.plan_name}
        description={plan.description ?? undefined}
        meta={<StatusBadge value={labels.planStatus(plan.plan_status)} />}
        actions={
          isHr ? (
            <>
              {plan.plan_status === 'draft' && (
                <>
                  <Button
                    variant="ghost"
                    icon={Trash2}
                    className="text-danger hover:bg-danger-bg hover:text-danger"
                    onClick={() => setDeleting(true)}
                  >
                    {t('act.delete')}
                  </Button>
                  <ButtonLink to={`/performance/plans/${plan.plan_id}/edit`} variant="secondary" icon={Pencil}>
                    {t('act.edit')}
                  </ButtonLink>
                  <Button icon={Play} loading={transition.pending} onClick={() => transition.run(plan, 'activate')}>
                    {t('pf.plan.activate')}
                  </Button>
                </>
              )}
              {plan.plan_status === 'active' && (
                <Button variant="secondary" icon={Square} loading={transition.pending} onClick={() => transition.run(plan, 'close')}>
                  {t('pf.plan.close')}
                </Button>
              )}
            </>
          ) : undefined
        }
      />
      <DetailGrid
        main={
          <Panel
            title={t('pf.plan.criteria')}
            description={t('pf.plan.weightTotal', { n: totalWeightOf(criteria.map((item) => item.weight)) })}
          >
            <ul className="divide-y divide-ink-100">
              {criteria.map((item) => (
                <li key={item.criteria_id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-ink-900">{item.criteria_text}</p>
                    <p className="text-xs text-ink-500">
                      {categoryName(item.category_id)} · {t('pf.crit.max')}: {item.max_score}
                    </p>
                  </div>
                  <span className="tabular shrink-0 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand-800">
                    {item.weight}%
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        }
        side={
          <Panel title={t('k.details')}>
            <DescriptionList
              columns={1}
              items={[
                {
                  label: t('pf.plan.period'),
                  value: (
                    <span className="tabular">
                      {formatDate(plan.period_start)} – {formatDate(plan.period_end)}
                    </span>
                  ),
                },
                {
                  label: t('pf.plan.window'),
                  value: (
                    <span className="tabular">
                      {formatDate(plan.submission_start)} – {formatDate(plan.submission_end)}
                    </span>
                  ),
                },
                { label: t('pf.plan.scope'), value: scopeOf(plan) },
              ]}
            />
          </Panel>
        }
      />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={confirmDelete}
        loading={remove.isPending}
        title={t('pf.plan.deleteTitle')}
        description={t('pf.plan.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
      />
    </div>
  )
}
