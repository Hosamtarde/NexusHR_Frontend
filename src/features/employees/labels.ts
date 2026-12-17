import { useI18n } from '@/i18n'
import type { Label } from '@/lib/tones'
import type { Role } from '@/types/auth'
import { dictionary } from './i18n'
import type { EmploymentType } from './types'

const roleKeys = {
  hr_admin: 'role.hr_admin',
  manager: 'role.manager',
  employee: 'role.employee',
  applicant: 'role.applicant',
} as const

const typeKeys = {
  full_time: 'emp.full_time',
  part_time: 'emp.part_time',
  contract: 'emp.contract',
} as const

export const employmentTypes: EmploymentType[] = ['full_time', 'part_time', 'contract']

export function useEmployeeLabels() {
  const { t } = useI18n(dictionary)

  const roleLabel = (role: Role) => t(roleKeys[role])

  const typeLabel = (type: EmploymentType) => t(typeKeys[type])

  const statusLabel = (active: boolean): Label =>
    active ? { label: t('k.active'), tone: 'success' } : { label: t('k.inactive'), tone: 'danger' }

  return { roleLabel, typeLabel, statusLabel }
}