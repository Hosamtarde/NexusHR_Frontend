import { useI18n } from '@/i18n'
import type { Label } from '@/lib/tones'
import { dictionary } from './i18n'
import { planStatuses, reviewStatuses, type PlanStatus, type ReviewStatus } from './types'
import { planStatusKeys, planStatusTones, ratingKeys, ratingOf, ratingTones, reviewStatusKeys, reviewStatusTones } from './utils'

export function usePerformanceLabels() {
  const { t } = useI18n(dictionary)

  const planStatus = (value: PlanStatus): Label => ({ label: t(planStatusKeys[value]), tone: planStatusTones[value] })

  const planStatusOptions = planStatuses.map((value) => ({ value, label: t(planStatusKeys[value]) }))

  const reviewStatus = (value: ReviewStatus): Label => ({ label: t(reviewStatusKeys[value]), tone: reviewStatusTones[value] })

  const reviewStatusOptions = reviewStatuses.map((value) => ({ value, label: t(reviewStatusKeys[value]) }))

  const rating = (percentage: number): Label => {
    const key = ratingOf(percentage)
    return { label: t(ratingKeys[key]), tone: ratingTones[key] }
  }

  return { planStatus, planStatusOptions, reviewStatus, reviewStatusOptions, rating }
}
