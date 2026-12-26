import { getLang } from '@/i18n/runtime'
import { mockPeople } from '@/mocks/people'
import { getUser } from '@/mocks/users'
import type { EmployeeLeaveBalance, LeaveBalance, LeaveType, PaymentType } from './types'

interface Bi {
  ar: string
  en: string
}

export interface StoredLeaveType {
  id: number
  name: Bi
  payment: PaymentType
  days: number
  tiers: boolean
}

export type StoredBalance = Omit<LeaveBalance, 'type_name' | 'payment_type' | 'available_days'>

const bi = (ar: string, en: string): Bi => ({ ar, en })

export const leaveTypes: StoredLeaveType[] = [
  { id: 1, name: bi('إجازة سنوية', 'Annual leave'), payment: 'paid', days: 14, tiers: true },
  { id: 2, name: bi('إجازة مرضية', 'Sick leave'), payment: 'paid', days: 14, tiers: false },
  { id: 3, name: bi('إجازة أمومة', 'Maternity leave'), payment: 'paid', days: 70, tiers: false },
  { id: 4, name: bi('إجازة بدون راتب', 'Unpaid leave'), payment: 'unpaid', days: 30, tiers: false },
  { id: 5, name: bi('إجازة حج', 'Hajj leave'), payment: 'paid', days: 10, tiers: false },
  { id: 6, name: bi('إجازة طارئة', 'Emergency leave'), payment: 'half_paid', days: 3, tiers: false },
]

export const toLeaveType = (item: StoredLeaveType): LeaveType => ({
  leave_type_id: item.id,
  type_name: item.name[getLang()],
  payment_type: item.payment,
  default_days: item.days,
  uses_service_tiers: item.tiers,
  created_at: '2026-01-01T08:00:00.000Z',
})

export const remaining = (balance: StoredBalance) => balance.total_days + balance.carried_over - balance.used_days

export function toBalance(item: StoredBalance): LeaveBalance {
  const type = leaveTypes.find((entry) => entry.id === item.leave_type_id)
  return {
    balance_id: item.balance_id,
    user_id: item.user_id,
    leave_type_id: item.leave_type_id,
    type_name: type ? type.name[getLang()] : '',
    payment_type: type?.payment ?? 'paid',
    year: item.year,
    total_days: item.total_days,
    carried_over: item.carried_over,
    used_days: item.used_days,
    available_days: remaining(item),
    is_manual: item.is_manual,
  }
}

export const toEmployeeBalance = (item: StoredBalance): EmployeeLeaveBalance => ({
  ...toBalance(item),
  user: getUser(item.user_id),
})

export function tierBonus(hireDate: string, year: number) {
  const years = year - Number(hireDate.slice(0, 4))
  return years >= 5 ? 7 : years >= 3 ? 4 : 0
}

function seeded(seed: number) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

function buildBalances(): StoredBalance[] {
  const list: StoredBalance[] = []
  let id = 1
  for (const person of mockPeople) {
    if (!person.status) continue
    for (const typeId of [1, 2, 6]) {
      const type = leaveTypes.find((item) => item.id === typeId)
      if (!type) continue
      const random = seeded(person.user_id * 31 + typeId * 997)
      const total = type.tiers ? type.days + tierBonus(person.hire_date, 2026) : type.days
      const carried = type.tiers ? Math.floor(random() * 5) : 0
      let used = Math.floor(random() * (total * 0.85))
      if (person.user_id === 5 && typeId === 2) used = 12
      list.push({
        balance_id: id++,
        user_id: person.user_id,
        leave_type_id: typeId,
        year: 2026,
        total_days: total,
        carried_over: carried,
        used_days: used,
        is_manual: person.user_id === 9 && typeId === 1,
      })
    }
  }
  return list
}

export const balances = buildBalances()
