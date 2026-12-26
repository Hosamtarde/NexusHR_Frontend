import { http } from 'msw'
import { findPerson, mockPeople, type MockPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { getUser } from '@/mocks/users'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import { amountMin, type GenerateBody, type Payslip, type PayslipRecord, type UpdatePayslipBody } from './types'

const hr = ['hr_admin'] as const
const everyone = ['hr_admin', 'manager', 'employee'] as const

const datePattern = /^\d{4}-\d{2}-\d{2}$/

const pathOf = (request: Request) => new URL(request.url).pathname

const pad = (value: number) => String(value).padStart(2, '0')

const money = (value: number) => Math.round(value * 100) / 100

const twoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6

const seeded = (seed: number) => {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

const monthStart = (offset: number) => {
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-01`
}

const loanInstallment = (userId: number) => (userId === 5 ? 400 : 0)

const activePeople = () => mockPeople.filter((person) => person.status)

function buildSeed(): Payslip[] {
  const list: Payslip[] = []
  let id = 1
  ;[-4, -3, -2, -1].forEach((offset, index) => {
    const month = monthStart(offset)
    for (const person of activePeople()) {
      const random = seeded(person.user_id * 17 + index * 389 + 11)
      const bonuses = random() > 0.7 ? Math.round(random() * 5 + 1) * 100 : 0
      let deductions = index >= 1 ? loanInstallment(person.user_id) : 0
      if (random() > 0.92) deductions += money(person.basic_salary / 30)
      deductions = money(deductions)
      list.push({
        payroll_id: id++,
        user_id: person.user_id,
        basic_salary: person.basic_salary,
        bonuses,
        deductions,
        net_salary: money(person.basic_salary + bonuses - deductions),
        salary_month: month,
        generated_at: `${month.slice(0, 8)}28T09:00:00Z`,
      })
    }
  })
  return list
}

const payslips: Payslip[] = buildSeed()

const ordered = () =>
  [...payslips].sort((a, b) => b.salary_month.localeCompare(a.salary_month) || b.payroll_id - a.payroll_id)

const toOwn = (item: Payslip): PayslipRecord => ({
  ...item,
  basic_salary: item.basic_salary.toFixed(2),
  bonuses: item.bonuses.toFixed(2),
  deductions: item.deductions.toFixed(2),
  net_salary: item.net_salary.toFixed(2),
})

const toRecord = (item: Payslip): PayslipRecord => ({ ...toOwn(item), user: getUser(item.user_id) })

const toCreated = (item: Payslip): PayslipRecord => ({
  ...item,
  bonuses: item.bonuses.toFixed(2),
  deductions: item.deductions.toFixed(2),
})

const nextId = () => Math.max(0, ...payslips.map((item) => item.payroll_id)) + 1

const exists = (userId: number, month: string) =>
  payslips.some((item) => item.user_id === userId && item.salary_month.slice(0, 7) === month.slice(0, 7))

function issue(person: MockPerson, month: string, bonuses: number) {
  const deductions = money(loanInstallment(person.user_id))
  const record: Payslip = {
    payroll_id: nextId(),
    user_id: person.user_id,
    basic_salary: person.basic_salary,
    bonuses: money(bonuses),
    deductions,
    net_salary: money(person.basic_salary + bonuses - deductions),
    salary_month: month,
    generated_at: new Date().toISOString(),
  }
  payslips.push(record)
  return record
}

const readBody = async (request: Request) => (await request.json().catch(() => ({}))) as Record<string, unknown>

function checkAmount(name: string, value: unknown, errors: string[]) {
  if (value === undefined) return
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    errors.push(`${name} must be a number conforming to the specified constraints`)
  } else if (value < amountMin) {
    errors.push(`${name} must not be less than ${amountMin}`)
  } else if (!twoDecimals(value)) {
    errors.push(`${name} must be a number conforming to the specified constraints`)
  }
}

function generateErrors(body: Record<string, unknown>) {
  const errors: string[] = []
  if (typeof body.salary_month !== 'string' || !datePattern.test(body.salary_month)) {
    errors.push('salary_month must be a valid ISO 8601 date string')
  }
  if (body.user_id !== undefined && !Number.isInteger(body.user_id)) {
    errors.push('user_id must be an integer number')
  }
  checkAmount('bonuses', body.bonuses, errors)
  return errors
}

export const handlers = [
  http.post(api('/payroll/generate'), async ({ request }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    const path = pathOf(request)
    const body = await readBody(request)
    const errors = generateErrors(body)
    if (errors.length > 0) return fail(400, errors, path)
    const input = body as unknown as GenerateBody
    const month = `${input.salary_month.slice(0, 7)}-01`
    const bonuses = input.bonuses ?? 0
    if (input.user_id !== undefined) {
      const person = findPerson(input.user_id)
      if (!person || !person.status) return fail(404, `Employee profile #${input.user_id} not found`, path)
      if (exists(person.user_id, month)) {
        return fail(409, `Payroll for this employee already generated for ${month}`, path)
      }
      return ok(toCreated(issue(person, month, bonuses)), 201)
    }
    const created = activePeople()
      .filter((person) => !exists(person.user_id, month))
      .map((person) => issue(person, month, bonuses))
    return ok(created.map(toCreated), 201)
  }),

  http.get(api('/payroll/me'), async ({ request }) => {
    await latency()
    const session = authenticate(request, everyone)
    if (session instanceof Response) return session
    const mine = ordered().filter((item) => item.user_id === session.user_id)
    if (mine.length === 0) return fail(404, `No payroll records found for user #${session.user_id}`, pathOf(request))
    return ok(paginate(mine.map(toOwn), request))
  }),

  http.get(api('/payroll/employee/:id'), async ({ request, params }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    const userId = Number(params.id)
    const rows = ordered().filter((item) => item.user_id === userId)
    if (rows.length === 0) return fail(404, `No payroll records found for user #${userId}`, pathOf(request))
    return ok(paginate(rows.map(toOwn), request))
  }),

  http.get(api('/payroll'), async ({ request }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    return ok(paginate(ordered().map(toRecord), request))
  }),

  http.get(api('/payroll/:id'), async ({ request, params }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    const id = Number(params.id)
    const item = payslips.find((entry) => entry.payroll_id === id)
    if (!item) return fail(404, `Payroll record #${id} not found`, pathOf(request))
    return ok(toRecord(item))
  }),

  http.put(api('/payroll/:id'), async ({ request, params }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    const path = pathOf(request)
    const body = await readBody(request)
    const errors: string[] = []
    checkAmount('bonuses', body.bonuses, errors)
    checkAmount('deductions', body.deductions, errors)
    if (errors.length > 0) return fail(400, errors, path)
    const id = Number(params.id)
    const item = payslips.find((entry) => entry.payroll_id === id)
    if (!item) return fail(404, `Payroll record #${id} not found`, path)
    const input = body as UpdatePayslipBody
    if (input.bonuses !== undefined) item.bonuses = money(input.bonuses)
    if (input.deductions !== undefined) item.deductions = money(input.deductions)
    item.net_salary = money(item.basic_salary + item.bonuses - item.deductions)
    return ok(toRecord(item))
  }),

  http.delete(api('/payroll/:id'), async ({ request, params }) => {
    await latency()
    const session = authenticate(request, hr)
    if (session instanceof Response) return session
    const id = Number(params.id)
    const index = payslips.findIndex((entry) => entry.payroll_id === id)
    if (index < 0) return fail(404, `Payroll record #${id} not found`, pathOf(request))
    payslips.splice(index, 1)
    return ok({ message: `Payroll record #${id} deleted successfully` })
  }),
]
