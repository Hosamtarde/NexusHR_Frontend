import { useMemo } from 'react'
import { useToast } from '@/components/ui'
import { useDepartments } from '@/features/departments/hooks'
import { useI18n } from '@/i18n'
import { useActivatePlan, useClosePlan } from './hooks'
import { dictionary } from './i18n'
import type { Plan } from './types'

export type PlanTransition = 'activate' | 'close'

export function usePlanScope() {
  const { t } = useI18n(dictionary)
  const query = useDepartments()
  const names = useMemo(
    () => new Map((query.data ?? []).map((item) => [item.department_id, item.department_name])),
    [query.data],
  )
  const options = useMemo(
    () => (query.data ?? []).map((item) => ({ value: item.department_id, label: item.department_name })),
    [query.data],
  )
  const scopeOf = (plan: Pick<Plan, 'department_id'>) =>
    plan.department_id === null ? t('k.allDepartments') : (names.get(plan.department_id) ?? '—')
  return { scopeOf, options, isPending: query.isPending }
}

export function usePlanTransition() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const activate = useActivatePlan()
  const close = useClosePlan()

  const run = (plan: Pick<Plan, 'plan_id'>, action: PlanTransition) => {
    const mutation = action === 'activate' ? activate : close
    mutation.mutate(plan.plan_id, {
      onSuccess: () => toast.success(action === 'activate' ? t('pf.plan.activated') : t('pf.plan.closed')),
      onError: (error) => toast.error(error.message),
    })
  }

  return { run, pending: activate.isPending || close.isPending }
}
