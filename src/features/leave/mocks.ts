import { http } from 'msw'
import { mockPeople } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import { balances, leaveTypes, remaining, tierBonus, toBalance, toEmployeeBalance, toLeaveType } from './store'
import type { CalculateResult, LeaveTypeBody, PaymentType, UpdateBalanceBody } from './types'

const payments: PaymentType[] = ['paid', 'half_paid', 'unpaid']

const notFoundType = (id: number) => fail(404, `Leave type #${id} not found`, `/leave-types/${id}`)

const notFoundBalance = (id: number) => fail(404, `Leave balance #${id} not found`, `/leave-balances/${id}`)

async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null ? (body as Partial<T>) : {}
  } catch {
    return {}
  }
}

function validateType(body: Partial<LeaveTypeBody>, partial: boolean) {
  const messages: string[] = []
  if (!partial || body.type_name !== undefined) {
    const name = body.type_name
    if (typeof name !== 'string' || name.trim().length < 2) messages.push('type_name must be longer than or equal to 2 characters')
    else if (name.trim().length > 100) messages.push('type_name must be shorter than or equal to 100 characters')
  }
  if (!partial || body.payment_type !== undefined) {
    if (!body.payment_type || !payments.includes(body.payment_type)) {
      messages.push('payment_type must be one of the following values: paid, half_paid, unpaid')
    }
  }
  if (!partial || body.default_days !== undefined) {
    const days = body.default_days
    if (typeof days !== 'number' || !Number.isInteger(days) || days < 0 || days > 365) {
      messages.push('default_days must be an integer between 0 and 365')
    }
  }
  if (body.uses_service_tiers !== undefined && typeof body.uses_service_tiers !== 'boolean') {
    messages.push('uses_service_tiers must be a boolean value')
  }
  return messages
}

const oneDecimal = (value: unknown) =>
  typeof value === 'number' && value >= 0 && value <= 365 && Math.abs(value * 10 - Math.round(value * 10)) < 1e-9

function validateBalance(body: Partial<UpdateBalanceBody>) {
  const messages: string[] = []
  for (const key of ['total_days', 'carried_over', 'used_days'] as const) {
    if (body[key] !== undefined && !oneDecimal(body[key])) messages.push(`${key} must be a number between 0 and 365 with at most one decimal place`)
  }
  return messages
}

function readYear(request: Request): number | null | undefined {
  const raw = new URL(request.url).searchParams.get('year')
  if (raw === null || raw === '') return undefined
  const year = Number(raw)
  return Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : null
}

const nextBalanceId = () => Math.max(0, ...balances.map((item) => item.balance_id)) + 1

export const handlers = [
  http.get(api('/leave-types'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(paginate(leaveTypes.map(toLeaveType), request))
  }),

  http.post(api('/leave-types'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const body = await readJson<LeaveTypeBody>(request)
    const messages = validateType(body, false)
    if (messages.length > 0) return fail(400, messages, '/leave-types')
    const name = (body.type_name ?? '').trim()
    const created = {
      id: Math.max(0, ...leaveTypes.map((item) => item.id)) + 1,
      name: { ar: name, en: name },
      payment: body.payment_type ?? 'paid',
      days: body.default_days ?? 0,
      tiers: body.uses_service_tiers ?? false,
    }
    leaveTypes.push(created)
    return ok(toLeaveType(created), 201)
  }),

  http.put(api('/leave-types/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = leaveTypes.find((entry) => entry.id === id)
    if (!item) return notFoundType(id)
    const body = await readJson<LeaveTypeBody>(request)
    const messages = validateType(body, true)
    if (messages.length > 0) return fail(400, messages, `/leave-types/${id}`)
    if (body.type_name !== undefined) {
      const name = body.type_name.trim()
      item.name = { ar: name, en: name }
    }
    if (body.payment_type !== undefined) item.payment = body.payment_type
    if (body.default_days !== undefined) item.days = body.default_days
    if (body.uses_service_tiers !== undefined) item.tiers = body.uses_service_tiers
    return ok(toLeaveType(item))
  }),

  http.delete(api('/leave-types/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const index = leaveTypes.findIndex((entry) => entry.id === id)
    if (index < 0) return notFoundType(id)
    leaveTypes.splice(index, 1)
    return ok({ message: `Leave type #${id} deleted successfully` })
  }),

  http.get(api('/leave-balances/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const year = readYear(request)
    if (year === null) return fail(400, 'year must be between 2000 and 2100', '/leave-balances/me')
    const wanted = year ?? new Date().getFullYear()
    return ok(balances.filter((item) => item.user_id === account.user_id && item.year === wanted).map(toBalance))
  }),

  http.get(api('/leave-balances'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const year = readYear(request)
    if (year === null) return fail(400, 'year must be between 2000 and 2100', '/leave-balances')
    const wanted = year ?? new Date().getFullYear()
    const items = balances.filter((item) => item.year === wanted).sort((a, b) => a.balance_id - b.balance_id).map(toEmployeeBalance)
    return ok(paginate(items, request))
  }),

  http.put(api('/leave-balances/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = balances.find((entry) => entry.balance_id === id)
    if (!item) return notFoundBalance(id)
    const body = await readJson<UpdateBalanceBody>(request)
    const messages = validateBalance(body)
    if (messages.length > 0) return fail(400, messages, `/leave-balances/${id}`)
    if (body.total_days !== undefined) item.total_days = body.total_days
    if (body.carried_over !== undefined) item.carried_over = body.carried_over
    if (body.used_days !== undefined) item.used_days = body.used_days
    item.is_manual = true
    return ok(toEmployeeBalance(item))
  }),

  http.post(api('/leave-balances/calculate'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const year = readYear(request)
    if (year === null) return fail(400, 'year must be between 2000 and 2100', '/leave-balances/calculate')
    const target = year ?? new Date().getFullYear()
    const result: CalculateResult = { year: target, created: 0, updated: 0, skippedManual: 0, skippedNotHired: 0 }
    for (const person of mockPeople) {
      if (!person.status) continue
      if (Number(person.hire_date.slice(0, 4)) > target) {
        result.skippedNotHired++
        continue
      }
      for (const type of leaveTypes) {
        if (type.payment === 'unpaid') continue
        const total = type.tiers ? type.days + tierBonus(person.hire_date, target) : type.days
        const current = balances.find((item) => item.user_id === person.user_id && item.leave_type_id === type.id && item.year === target)
        if (current) {
          if (current.is_manual) {
            result.skippedManual++
            continue
          }
          current.total_days = total
          result.updated++
          continue
        }
        const previous = balances.find((item) => item.user_id === person.user_id && item.leave_type_id === type.id && item.year === target - 1)
        balances.push({
          balance_id: nextBalanceId(),
          user_id: person.user_id,
          leave_type_id: type.id,
          year: target,
          total_days: total,
          carried_over: type.tiers && previous ? Math.max(0, remaining(previous)) : 0,
          used_days: 0,
          is_manual: false,
        })
        result.created++
      }
    }
    return ok(result, 201)
  }),
]
