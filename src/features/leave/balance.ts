import type { LeaveBalance } from './types'

export const LOW_BALANCE_THRESHOLD = 3

export const entitled = (balance: LeaveBalance) => balance.total_days + balance.carried_over

export const remaining = (balance: LeaveBalance) => entitled(balance) - balance.used_days

export const isLow = (balance: LeaveBalance) => remaining(balance) <= LOW_BALANCE_THRESHOLD
