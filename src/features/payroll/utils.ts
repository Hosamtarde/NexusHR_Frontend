import type { Payslip, RunSummary } from './types'

const pad = (value: number) => String(value).padStart(2, '0')

const amountPattern = /^\d+(\.\d{1,2})?$/

export const round = (value: number) => Math.round(value * 100) / 100

export const monthKey = (value: string) => value.slice(0, 7)

export const monthDate = (key: string) => `${key}-01`

export const isMonthKey = (value: string | undefined): value is string =>
  value !== undefined && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)

export function currentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

export function nextMonthKey(key: string) {
  const [year = 0, month = 1] = key.split('-').map(Number)
  const date = new Date(year, month, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

export function nextRunKey(rows: readonly Payslip[]) {
  const latest = rows.reduce((max, row) => (monthKey(row.salary_month) > max ? monthKey(row.salary_month) : max), '')
  return latest ? nextMonthKey(latest) : currentMonthKey()
}

export const payslipsInMonth = (rows: readonly Payslip[], key: string) =>
  rows.filter((row) => monthKey(row.salary_month) === key)

export const grossOf = (row: Pick<Payslip, 'basic_salary' | 'bonuses'>) => round(row.basic_salary + row.bonuses)

export function runSummaries(rows: readonly Payslip[]): RunSummary[] {
  const groups = new Map<string, RunSummary>()
  for (const row of rows) {
    const key = monthKey(row.salary_month)
    const group: RunSummary = groups.get(key) ?? {
      month: monthDate(key),
      count: 0,
      basic: 0,
      bonuses: 0,
      deductions: 0,
      net: 0,
      generatedAt: row.generated_at,
    }
    group.count += 1
    group.basic += row.basic_salary
    group.bonuses += row.bonuses
    group.deductions += row.deductions
    group.net += row.net_salary
    if (row.generated_at > group.generatedAt) group.generatedAt = row.generated_at
    groups.set(key, group)
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      basic: round(group.basic),
      bonuses: round(group.bonuses),
      deductions: round(group.deductions),
      net: round(group.net),
    }))
    .sort((a, b) => b.month.localeCompare(a.month))
}

export function netThisYear(rows: readonly Payslip[], year = new Date().getFullYear()) {
  return round(rows.filter((row) => row.salary_month.startsWith(`${year}-`)).reduce((sum, row) => sum + row.net_salary, 0))
}

export function parseAmount(value: string) {
  const text = value.trim()
  if (text === '') return 0
  return amountPattern.test(text) ? Number(text) : null
}
