import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ClipboardList, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { BackLink } from '@/components/shared'
import {
  Button,
  ButtonLink,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Panel,
  Select,
  SkeletonBlock,
  Textarea,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { useCategories, useCreatePlan, usePlan, useUpdatePlan } from '../hooks'
import { dictionary } from '../i18n'
import { usePlanScope } from '../planTools'
import {
  criteriaTextMax,
  defaultMaxScore,
  maxScoreMax,
  maxScoreMin,
  planNameMax,
  totalWeight,
  weightMax,
  weightMin,
  type Category,
  type CriterionRow,
  type Plan,
  type PlanBody,
  type PlanForm,
} from '../types'
import { totalWeightOf } from '../utils'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

const rowsOf = (plan: Plan): CriterionRow[] =>
  [...plan.criteria]
    .sort((a, b) => a.display_order - b.display_order)
    .map((item) => ({
      category: String(item.category_id),
      text: item.criteria_text,
      weight: String(item.weight),
      max: String(item.max_score),
    }))

const rowValid = (row: CriterionRow) => {
  const weight = Number(row.weight)
  const max = Number(row.max)
  return (
    row.category !== '' &&
    row.text.trim() !== '' &&
    row.text.trim().length <= criteriaTextMax &&
    row.weight.trim() !== '' &&
    weight >= weightMin &&
    weight <= weightMax &&
    row.max.trim() !== '' &&
    max >= maxScoreMin &&
    max <= maxScoreMax
  )
}

function PlanEditor({ plan, categories }: { plan: Plan | null; categories: Category[] }) {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const scope = usePlanScope()
  const create = useCreatePlan()
  const update = useUpdatePlan()
  const activeCategories = categories.filter((item) => item.is_active)

  const [form, setForm] = useState<PlanForm>(() =>
    plan
      ? {
          name: plan.plan_name,
          description: plan.description ?? '',
          department: plan.department_id === null ? '' : String(plan.department_id),
          periodStart: plan.period_start,
          periodEnd: plan.period_end,
          submissionStart: plan.submission_start,
          submissionEnd: plan.submission_end,
          criteria: rowsOf(plan),
        }
      : {
          name: '',
          description: '',
          department: '',
          periodStart: '',
          periodEnd: '',
          submissionStart: '',
          submissionEnd: '',
          criteria: [{ category: String(activeCategories[0]?.category_id ?? ''), text: '', weight: '', max: String(defaultMaxScore) }],
        },
  )
  const [submitted, setSubmitted] = useState(false)

  const patch = (changes: Partial<PlanForm>) => setForm((current) => ({ ...current, ...changes }))

  const setRow = (index: number, changes: Partial<CriterionRow>) =>
    setForm((current) => ({
      ...current,
      criteria: current.criteria.map((row, position) => (position === index ? { ...row, ...changes } : row)),
    }))

  const addRow = () =>
    setForm((current) => ({
      ...current,
      criteria: [
        ...current.criteria,
        { category: String(activeCategories[0]?.category_id ?? ''), text: '', weight: '', max: String(defaultMaxScore) },
      ],
    }))

  const removeRow = (index: number) =>
    setForm((current) => ({ ...current, criteria: current.criteria.filter((_, position) => position !== index) }))

  const usedCategories = new Set(form.criteria.map((row) => row.category))
  const planCategories = (plan?.criteria ?? []).map((item) => item.category)
  const categoryOptions = [...new Map([...planCategories, ...categories].map((item) => [item.category_id, item])).values()]
    .filter((item) => item.is_active || usedCategories.has(String(item.category_id)))
    .map((item) => ({ value: String(item.category_id), label: item.category_name }))

  const departmentOptions = [
    { value: '', label: t('k.allDepartments') },
    ...scope.options.map((item) => ({ value: String(item.value), label: item.label })),
  ]

  const total = totalWeightOf(form.criteria.map((row) => Number(row.weight) || 0))
  const weightsOk = Math.abs(total - totalWeight) <= 0.001

  const name = form.name.trim()
  const criteriaMessage =
    form.criteria.length === 0 || !form.criteria.every(rowValid)
      ? t('pf.plan.criteriaError')
      : !weightsOk
        ? t('pf.plan.weightError')
        : undefined

  const errors = {
    name: name === '' || name.length > planNameMax ? t('pf.plan.errName') : undefined,
    periodEnd:
      !form.periodStart || !form.periodEnd || form.periodEnd < form.periodStart ? t('pf.plan.errDates') : undefined,
    submissionEnd:
      !form.submissionStart || !form.submissionEnd || form.submissionEnd < form.submissionStart
        ? t('pf.plan.errWindow')
        : undefined,
    criteria: criteriaMessage,
  }
  const hasErrors = Object.values(errors).some(Boolean)
  const shown = (message: string | undefined) => (submitted ? message : undefined)
  const pending = create.isPending || update.isPending

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (hasErrors) return
    const description = form.description.trim()
    const body: PlanBody = {
      plan_name: name,
      description: description === '' ? undefined : description,
      department_id: form.department === '' ? undefined : Number(form.department),
      period_start: form.periodStart,
      period_end: form.periodEnd,
      submission_start: form.submissionStart,
      submission_end: form.submissionEnd,
      criteria: form.criteria.map((row, index) => ({
        category_id: Number(row.category),
        criteria_text: row.text.trim(),
        weight: Number(row.weight),
        max_score: Number(row.max),
        display_order: index + 1,
      })),
    }
    if (plan) {
      update.mutate(
        { id: plan.plan_id, body },
        {
          onSuccess: () => {
            toast.success(t('pf.plan.saved'))
            navigate(`/performance/plans/${plan.plan_id}`)
          },
          onError: (error) => toast.error(error.message),
        },
      )
      return
    }
    create.mutate(body, {
      onSuccess: () => {
        toast.success(t('pf.plan.created'))
        navigate('/performance/plans')
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const backTo = plan ? `/performance/plans/${plan.plan_id}` : '/performance/plans'

  return (
    <div>
      <BackLink to={backTo} label={t('pf.plan.back')} />
      <PageHeader title={plan ? t('pf.plan.edit') : t('pf.plan.add')} />
      <form noValidate onSubmit={submit} className="space-y-6">
        <Panel>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t('pf.plan.name')} required error={shown(errors.name)} className="md:col-span-2">
              <Input value={form.name} maxLength={planNameMax} onChange={(event) => patch({ name: event.target.value })} />
            </Field>
            <Field label={t('pf.plan.description')} optional className="md:col-span-2">
              <Textarea rows={3} value={form.description} onChange={(event) => patch({ description: event.target.value })} />
            </Field>
            <Field label={t('pf.plan.scope')}>
              <Select
                value={form.department}
                options={departmentOptions}
                onChange={(event) => patch({ department: event.target.value })}
              />
            </Field>
          </div>
        </Panel>
        <Panel>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t('pf.plan.periodStart')} required>
              <Input type="date" value={form.periodStart} onChange={(event) => patch({ periodStart: event.target.value })} />
            </Field>
            <Field label={t('pf.plan.periodEnd')} required error={shown(errors.periodEnd)}>
              <Input type="date" value={form.periodEnd} onChange={(event) => patch({ periodEnd: event.target.value })} />
            </Field>
            <Field label={t('pf.plan.subStart')} required>
              <Input
                type="date"
                value={form.submissionStart}
                onChange={(event) => patch({ submissionStart: event.target.value })}
              />
            </Field>
            <Field label={t('pf.plan.subEnd')} required error={shown(errors.submissionEnd)}>
              <Input
                type="date"
                value={form.submissionEnd}
                onChange={(event) => patch({ submissionEnd: event.target.value })}
              />
            </Field>
          </div>
        </Panel>
        <Panel title={t('pf.plan.criteria')} description={t('pf.plan.weightTotal', { n: total })}>
          <div className="hidden gap-3 px-1 pb-2 text-xs font-medium text-ink-500 md:grid md:grid-cols-[1.2fr_2fr_6rem_6rem_2.5rem]">
            <span>{t('pf.crit.category')}</span>
            <span>{t('pf.crit.text')}</span>
            <span>{t('pf.crit.weight')}</span>
            <span>{t('pf.crit.max')}</span>
            <span />
          </div>
          <div className="space-y-3">
            {form.criteria.map((row, index) => (
              <div key={index} className="grid gap-3 md:grid-cols-[1.2fr_2fr_6rem_6rem_2.5rem] md:items-center">
                <Select
                  aria-label={t('pf.crit.category')}
                  value={row.category}
                  options={categoryOptions}
                  onChange={(event) => setRow(index, { category: event.target.value })}
                />
                <Input
                  aria-label={t('pf.crit.text')}
                  placeholder={t('pf.crit.text')}
                  value={row.text}
                  maxLength={criteriaTextMax}
                  onChange={(event) => setRow(index, { text: event.target.value })}
                />
                <Input
                  aria-label={t('pf.crit.weight')}
                  placeholder={t('pf.crit.weight')}
                  type="number"
                  step="0.01"
                  value={row.weight}
                  onChange={(event) => setRow(index, { weight: event.target.value })}
                />
                <Input
                  aria-label={t('pf.crit.max')}
                  placeholder={t('pf.crit.max')}
                  type="number"
                  step="1"
                  value={row.max}
                  onChange={(event) => setRow(index, { max: event.target.value })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  icon={Trash2}
                  aria-label={t('act.remove')}
                  disabled={form.criteria.length === 1}
                  onClick={() => removeRow(index)}
                />
              </div>
            ))}
          </div>
          {shown(errors.criteria) && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {errors.criteria}
            </p>
          )}
          <div className="mt-4">
            <Button type="button" variant="secondary" icon={Plus} onClick={addRow}>
              {t('pf.plan.addCriterion')}
            </Button>
          </div>
        </Panel>
        <div className="flex justify-end gap-2">
          <ButtonLink to={backTo} variant="secondary">
            {t('act.cancel')}
          </ButtonLink>
          <Button type="submit" loading={pending}>
            {plan ? t('k.saveChanges') : t('k.create')}
          </Button>
        </div>
      </form>
    </div>
  )
}

export function NewPlanPage() {
  const { t } = useI18n(dictionary)
  const categories = useCategories()
  const list = categories.data?.data

  if (categories.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!list) {
    return (
      <Panel>
        <ErrorState onRetry={() => void categories.refetch()} />
      </Panel>
    )
  }

  if (!list.some((item) => item.is_active)) {
    return (
      <Panel>
        <EmptyState
          icon={ClipboardList}
          title={t('pf.plan.noCategories')}
          action={
            <ButtonLink to="/performance/categories" variant="secondary">
              {t('pf.cat.title')}
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  return <PlanEditor plan={null} categories={list} />
}

export function EditPlanPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const query = usePlan(Number(id))
  const categories = useCategories()
  const plan = query.data
  const list = categories.data?.data

  if (query.isPending || categories.isPending) {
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

  if (!list) {
    return (
      <Panel>
        <ErrorState onRetry={() => void categories.refetch()} />
      </Panel>
    )
  }

  if (plan.plan_status !== 'draft') {
    return (
      <Panel>
        <EmptyState
          icon={ClipboardList}
          title={t('pf.plan.onlyDraft')}
          action={
            <ButtonLink to={`/performance/plans/${plan.plan_id}`} variant="secondary">
              {t('pf.plan.back')}
            </ButtonLink>
          }
        />
      </Panel>
    )
  }

  return <PlanEditor key={plan.plan_id} plan={plan} categories={list} />
}
