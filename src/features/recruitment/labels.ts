import { useI18n } from '@/i18n'
import { dictionary } from './i18n'
import { recruitmentStatuses, type RecruitmentStatus } from './types'
import { jobKeys, statusKeys, statusTones } from './utils'

export function useRecruitmentLabels() {
  const { t } = useI18n(dictionary)
  const status = (value: RecruitmentStatus) => ({ label: t(statusKeys[value]), tone: statusTones[value] })
  const statusOptions = recruitmentStatuses.map((value) => ({ value, label: t(statusKeys[value]) }))
  const jobs = jobKeys.map((key) => t(key))
  return { status, statusOptions, jobs }
}
