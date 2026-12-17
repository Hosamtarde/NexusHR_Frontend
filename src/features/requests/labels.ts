import { useLeaveTypes } from '@/features/leave/hooks'
import { useI18n } from '@/i18n'
import { daysBetween, formatDate, formatMoney, formatShortDate } from '@/lib/format'
import type { Label } from '@/lib/tones'
import { dictionary } from './i18n'
import type { HrRequest, RepaymentStatus, RequestStatus, RequestType } from './types'

const typeKeys = {
  leave: 'rtype.leave',
  loan: 'rtype.loan',
  permission: 'rtype.permission',
  custom: 'rtype.custom',
} as const

const statusKeys = {
  pending: 'rstatus.pending',
  approved: 'rstatus.approved',
  rejected: 'rstatus.rejected',
} as const

const statusTones: Record<RequestStatus, Label['tone']> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

export function useRequestLabels() {
  const { t } = useI18n(dictionary)
  const leaveTypes = useLeaveTypes()
  const leaveNames = new Map((leaveTypes.data ?? []).map((item) => [item.leave_type_id, item.type_name]))

  const typeLabel = (type: RequestType) => t(typeKeys[type])

  const statusLabel = (status: RequestStatus): Label => ({ label: t(statusKeys[status]), tone: statusTones[status] })

  const repaymentLabel = (status: RepaymentStatus): Label =>
    status === 'paid' ? { label: t('repay.paid'), tone: 'success' } : { label: t('repay.pending'), tone: 'warning' }

  const title = (request: HrRequest) => {
    if (request.request_type === 'leave') return leaveNames.get(request.leave_type_id ?? -1) ?? typeLabel('leave')
    if (request.request_type === 'custom') return request.request_title ?? typeLabel('custom')
    return typeLabel(request.request_type)
  }

  const summary = (request: HrRequest) => {
    if (request.request_type === 'loan') {
      return t('req.loanSummary', { amount: formatMoney(request.loan_amount), n: request.repayment_period ?? 0 })
    }
    if (request.start_date && request.end_date) {
      if (request.start_date === request.end_date) return formatDate(request.start_date)
      return `${formatShortDate(request.start_date)} – ${formatShortDate(request.end_date)} (${t('req.days', { n: daysBetween(request.start_date, request.end_date) })})`
    }
    return request.reason
  }

  return { typeLabel, statusLabel, repaymentLabel, title, summary }
}
