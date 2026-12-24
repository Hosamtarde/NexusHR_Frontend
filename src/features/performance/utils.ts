import type { Tone } from '@/lib/tones'
import type { CriterionRow, Plan, PlanCriterion, PlanStatus, ReviewScore, ReviewStatus } from './types'
import { defaultMaxScore } from './types'

export const planStatusKeys = {
  draft: 'plan.draft',
  active: 'plan.active',
  closed: 'plan.closed',
} as const satisfies Record<PlanStatus, string>

export const planStatusTones: Record<PlanStatus, Tone> = {
  draft: 'neutral',
  active: 'success',
  closed: 'info',
}

export const reviewStatusKeys = {
  pending: 'pf.status.pending',
  submitted: 'pf.status.submitted',
} as const satisfies Record<ReviewStatus, string>

export const reviewStatusTones: Record<ReviewStatus, Tone> = {
  pending: 'warning',
  submitted: 'success',
}

export type Rating = 'excellent' | 'veryGood' | 'good' | 'needs'

export const ratingKeys = {
  excellent: 'pf.rating.excellent',
  veryGood: 'pf.rating.veryGood',
  good: 'pf.rating.good',
  needs: 'pf.rating.needs',
} as const satisfies Record<Rating, string>

export const ratingTones: Record<Rating, Tone> = {
  excellent: 'success',
  veryGood: 'brand',
  good: 'info',
  needs: 'warning',
}

export function ratingOf(percentage: number): Rating {
  if (percentage >= 90) return 'excellent'
  if (percentage >= 75) return 'veryGood'
  if (percentage >= 60) return 'good'
  return 'needs'
}

type Weighted = Pick<PlanCriterion, 'criteria_id' | 'category_id' | 'weight' | 'max_score'>

export function scoreMap(scores: readonly ReviewScore[]) {
  const map: Record<number, number> = {}
  for (const item of scores) map[item.criteria_id] = item.score
  return map
}

export function percentOf(criteria: readonly Weighted[], scores: Readonly<Record<number, number>>) {
  const sum = criteria.reduce((total, item) => total + ((scores[item.criteria_id] ?? 0) / item.max_score) * item.weight, 0)
  return Math.round(sum * 10) / 10
}

export function categoryBreakdown(criteria: readonly Weighted[], scores: Readonly<Record<number, number>>) {
  const groups = new Map<number, { got: number; weight: number }>()
  for (const item of criteria) {
    const group = groups.get(item.category_id) ?? { got: 0, weight: 0 }
    group.got += ((scores[item.criteria_id] ?? 0) / item.max_score) * item.weight
    group.weight += item.weight
    groups.set(item.category_id, group)
  }
  return [...groups].map(([categoryId, group]) => ({
    categoryId,
    percent: group.weight > 0 ? (group.got / group.weight) * 100 : 0,
  }))
}

export function totalWeightOf(weights: readonly number[]) {
  return Math.round(weights.reduce((sum, value) => sum + value, 0) * 100) / 100
}

export function isWindowOpen(plan: Pick<Plan, 'plan_status' | 'submission_start' | 'submission_end'>, today: string) {
  return plan.plan_status === 'active' && plan.submission_start <= today && today <= plan.submission_end
}

export const emptyCriterion = (category: string): CriterionRow => ({
  category,
  text: '',
  weight: '',
  max: String(defaultMaxScore),
})

const pad = (value: number) => String(value).padStart(2, '0')

export const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const todayIso = () => isoOf(new Date())

export function addDaysIso(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}
