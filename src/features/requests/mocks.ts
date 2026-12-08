import { http } from 'msw'
import { getLang } from '@/i18n/runtime'
import type { MockAccount } from '@/mocks/accounts'
import { findPerson, mockPeople } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import type {
  CreateRequestBody,
  HrRequest,
  LeaveBalance,
  LeaveType,
  LoanInstallment,
  LoanSchedule,
  PaymentType,
  RequestPerson,
  RequestStatus,
  RequestType,
  ReviewRequestBody,
} from './types'

interface Bi {
  ar: string
  en: string
}

interface StoredRequest {
  request_id: number
  user_id: number
  request_type: RequestType
  request_title: Bi | null
  leave_type_id: number | null
  start_date: string | null
  end_date: string | null
  loan_amount: number | null
  repayment_period: number | null
  reason: Bi
  attachment: string | null
  request_status: RequestStatus
  reviewed_by: number | null
  created_at: string
}

interface Entry {
  id: number
  user: number
  type: RequestType
  status: RequestStatus
  created: string
  ar: string
  en: string
  title?: Bi
  leave?: number
  start?: string
  end?: string
  amount?: number
  months?: number
  file?: string
  by?: number
}

const bi = (ar: string, en: string): Bi => ({ ar, en })

const isoDate = (value: Date) =>
  `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`

const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

const daysBetween = (from: string, to: string) =>
  Math.round((new Date(`${to}T00:00:00`).getTime() - new Date(`${from}T00:00:00`).getTime()) / 86400000) + 1

const money = (value: number) => Math.round(value * 100) / 100

const datePattern = /^\d{4}-\d{2}-\d{2}$/

function seeded(seed: number) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

interface LeaveTypeSeed {
  id: number
  name: Bi
  payment: PaymentType
  days: number
  tiers: boolean
}

const leaveTypes: LeaveTypeSeed[] = [
  { id: 1, name: bi('إجازة سنوية', 'Annual leave'), payment: 'paid', days: 14, tiers: true },
  { id: 2, name: bi('إجازة مرضية', 'Sick leave'), payment: 'paid', days: 14, tiers: false },
  { id: 3, name: bi('إجازة أمومة', 'Maternity leave'), payment: 'paid', days: 70, tiers: false },
  { id: 4, name: bi('إجازة بدون راتب', 'Unpaid leave'), payment: 'unpaid', days: 30, tiers: false },
  { id: 5, name: bi('إجازة حج', 'Hajj leave'), payment: 'paid', days: 10, tiers: false },
  { id: 6, name: bi('إجازة طارئة', 'Emergency leave'), payment: 'half_paid', days: 3, tiers: false },
]

const toLeaveType = (item: LeaveTypeSeed): LeaveType => ({
  leave_type_id: item.id,
  type_name: item.name[getLang()],
  payment_type: item.payment,
  default_days: item.days,
  uses_service_tiers: item.tiers,
})

const remaining = (balance: LeaveBalance) => balance.total_days + balance.carried_over - balance.used_days

function buildBalances(): LeaveBalance[] {
  const list: LeaveBalance[] = []
  let id = 1
  for (const person of mockPeople) {
    if (!person.status) continue
    const years = 2026 - Number(person.hire_date.slice(0, 4))
    for (const typeId of [1, 2, 6]) {
      const type = leaveTypes.find((item) => item.id === typeId)
      if (!type) continue
      const random = seeded(person.user_id * 31 + typeId * 997)
      const total = typeId === 1 ? type.days + (years >= 5 ? 7 : years >= 3 ? 4 : 0) : type.days
      const carried = typeId === 1 ? Math.floor(random() * 5) : 0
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

const balances = buildBalances()

const entries: Entry[] = [
  { id: 43, user: 11, type: 'loan', status: 'pending', created: '2026-11-12T05:10:00Z', ar: 'مصاريف علاج طارئة لأحد أفراد الأسرة.', en: 'Urgent medical expenses for a family member.', amount: 3000, months: 10 },
  { id: 42, user: 16, type: 'permission', status: 'pending', created: '2026-11-11T13:40:00Z', ar: 'مراجعة دائرة السير لتجديد رخصة القيادة، أحتاج ساعتين صباحًا.', en: 'Visiting the licensing office to renew my driving license; I need two hours in the morning.' },
  { id: 41, user: 5, type: 'leave', status: 'pending', created: '2026-11-12T08:20:00Z', ar: 'سفر عائلي إلى عمّان.', en: 'Family trip to Amman.', leave: 1, start: '2026-11-16', end: '2026-11-19' },
  { id: 40, user: 6, type: 'custom', status: 'pending', created: '2026-11-10T09:00:00Z', title: bi('شهادة خبرة لجهة خارجية', 'Experience letter for an external party'), ar: 'أحتاج شهادة خبرة باللغة الإنجليزية لتقديمها لبرنامج ماجستير.', en: 'I need an English experience letter to apply to a master’s program.' },
  { id: 39, user: 12, type: 'leave', status: 'pending', created: '2026-11-09T10:30:00Z', ar: 'التهاب حاد في الحلق، مرفق التقرير الطبي.', en: 'Severe sore throat, medical report attached.', leave: 2, start: '2026-11-09', end: '2026-11-10', file: 'medical-report.pdf' },
  { id: 38, user: 5, type: 'permission', status: 'approved', created: '2026-11-03T07:00:00Z', ar: 'موعد في السفارة.', en: 'Embassy appointment.', by: 2 },
  { id: 37, user: 8, type: 'leave', status: 'approved', created: '2026-11-01T11:00:00Z', ar: 'إجازة زواج أخي.', en: 'My brother’s wedding.', leave: 1, start: '2026-11-23', end: '2026-11-27', by: 3 },
  { id: 36, user: 10, type: 'leave', status: 'rejected', created: '2026-10-28T09:00:00Z', ar: 'راحة شخصية.', en: 'Personal rest.', leave: 1, start: '2026-11-02', end: '2026-11-06', by: 4 },
  { id: 35, user: 17, type: 'loan', status: 'approved', created: '2026-10-20T08:15:00Z', ar: 'شراء سيارة مستعملة للتنقل إلى العمل.', en: 'Buying a used car to commute to work.', amount: 2000, months: 8, by: 1 },
  { id: 34, user: 7, type: 'leave', status: 'approved', created: '2026-10-15T12:00:00Z', ar: 'ظرف عائلي طارئ.', en: 'Urgent family matter.', leave: 6, start: '2026-10-16', end: '2026-10-16', by: 2 },
  { id: 33, user: 19, type: 'custom', status: 'approved', created: '2026-10-12T10:00:00Z', title: bi('تعديل الحساب البنكي', 'Bank account change'), ar: 'نقلت حسابي إلى بنك فلسطين، أرجو تحديث بيانات تحويل الراتب.', en: 'I moved my account to Bank of Palestine; please update my salary transfer details.', by: 1 },
  { id: 32, user: 14, type: 'leave', status: 'approved', created: '2026-10-09T09:20:00Z', ar: 'عملية جراحية بسيطة.', en: 'Minor surgery.', leave: 2, start: '2026-11-12', end: '2026-11-13', by: 13 },
  { id: 31, user: 9, type: 'permission', status: 'rejected', created: '2026-10-05T08:00:00Z', ar: 'مغادرة مبكرة.', en: 'Leaving early.', by: 3 },
  { id: 30, user: 22, type: 'leave', status: 'approved', created: '2026-09-28T08:00:00Z', ar: 'امتحانات جامعية.', en: 'University exams.', leave: 1, start: '2026-10-05', end: '2026-10-07', by: 13 },
  { id: 29, user: 20, type: 'custom', status: 'approved', created: '2026-09-20T08:00:00Z', title: bi('دورة تدريبية في الضرائب', 'Tax training course'), ar: 'طلب تسجيل في دورة قانون ضريبة الدخل المعدّل على حساب الشركة.', en: 'Request to enroll in the amended income tax law course at the company’s expense.', by: 1 },
  { id: 28, user: 23, type: 'loan', status: 'rejected', created: '2026-09-14T08:00:00Z', ar: 'دفعة أولى لشقة.', en: 'Down payment on an apartment.', amount: 9000, months: 6, by: 1 },
  { id: 27, user: 2, type: 'leave', status: 'approved', created: '2026-09-02T08:00:00Z', ar: 'إجازة سنوية.', en: 'Annual leave.', leave: 1, start: '2026-09-14', end: '2026-09-18', by: 1 },
  { id: 26, user: 6, type: 'leave', status: 'approved', created: '2026-08-18T08:00:00Z', ar: 'سفر.', en: 'Travel.', leave: 1, start: '2026-08-24', end: '2026-08-27', by: 2 },
  { id: 25, user: 5, type: 'leave', status: 'approved', created: '2026-08-01T08:00:00Z', ar: 'إنفلونزا.', en: 'Flu.', leave: 2, start: '2026-08-03', end: '2026-08-05', by: 2 },
  { id: 24, user: 13, type: 'permission', status: 'approved', created: '2026-07-21T08:00:00Z', ar: 'اجتماع في مدرسة الأبناء.', en: 'Meeting at my children’s school.', by: 1 },
  { id: 12, user: 5, type: 'loan', status: 'approved', created: '2026-06-10T08:00:00Z', ar: 'شراء حاسوب محمول للعمل والدراسة.', en: 'Buying a laptop for work and study.', amount: 2400, months: 6, by: 1 },
]

const store: StoredRequest[] = entries.map((entry) => ({
  request_id: entry.id,
  user_id: entry.user,
  request_type: entry.type,
  request_title: entry.title ?? null,
  leave_type_id: entry.leave ?? null,
  start_date: entry.start ?? null,
  end_date: entry.end ?? null,
  loan_amount: entry.amount ?? null,
  repayment_period: entry.months ?? null,
  reason: bi(entry.ar, entry.en),
  attachment: entry.file ?? null,
  request_status: entry.status,
  reviewed_by: entry.by ?? null,
  created_at: entry.created,
}))

const schedules = new Map<number, LoanInstallment[]>()

function createSchedule(item: StoredRequest, firstDue: string, paidBefore: string) {
  const count = item.repayment_period ?? 1
  const amount = money((item.loan_amount ?? 0) / count)
  const list: LoanInstallment[] = []
  for (let index = 0; index < count; index++) {
    const due = addDays(firstDue, index * 30)
    const paid = due < paidBefore
    list.push({
      installment_no: index + 1,
      due_date: due,
      amount,
      repayment_status: paid ? 'paid' : 'pending',
      paid_at: paid ? `${due}T10:00:00Z` : null,
      payroll_id: null,
    })
  }
  schedules.set(item.request_id, list)
}

for (const item of store) {
  if (item.request_type === 'loan' && item.request_status === 'approved') {
    createSchedule(item, item.request_id === 12 ? '2026-07-28' : '2026-11-28', '2026-11-12')
  }
}

function subtree(userId: number) {
  const ids = new Set<number>()
  const queue = [userId]
  for (const current of queue) {
    for (const person of mockPeople) {
      if (person.reports_to === current && !ids.has(person.user_id)) {
        ids.add(person.user_id)
        queue.push(person.user_id)
      }
    }
  }
  return ids
}

function inScope(account: MockAccount, item: StoredRequest) {
  if (account.role === 'hr_admin') return true
  if (item.user_id === account.user_id) return true
  return account.role === 'manager' && subtree(account.user_id).has(item.user_id)
}

function toPerson(userId: number): RequestPerson {
  const person = findPerson(userId)
  return {
    user_id: userId,
    first_name: person?.first_name ?? '',
    last_name: person?.last_name ?? '',
    profile_image: person?.profile_image ?? null,
  }
}

function toResponse(item: StoredRequest): HrRequest {
  const lang = getLang()
  return {
    request_id: item.request_id,
    user_id: item.user_id,
    request_type: item.request_type,
    request_title: item.request_title ? item.request_title[lang] : null,
    leave_type_id: item.leave_type_id,
    start_date: item.start_date,
    end_date: item.end_date,
    loan_amount: item.loan_amount,
    repayment_period: item.repayment_period,
    reason: item.reason[lang],
    attachment: item.attachment,
    request_status: item.request_status,
    reviewed_by: item.reviewed_by,
    created_at: item.created_at,
    user: toPerson(item.user_id),
    reviewer: item.reviewed_by === null ? null : toPerson(item.reviewed_by),
  }
}

function toSchedule(item: StoredRequest, installments: LoanInstallment[]): LoanSchedule {
  const paid = installments.filter((entry) => entry.repayment_status === 'paid')
  const paidAmount = money(paid.reduce((sum, entry) => sum + entry.amount, 0))
  const next = installments.find((entry) => entry.repayment_status === 'pending')
  return {
    request_id: item.request_id,
    loan_amount: item.loan_amount ?? 0,
    installments_total: installments.length,
    installments_paid: paid.length,
    paid_amount: paidAmount,
    remaining_amount: money((item.loan_amount ?? 0) - paidAmount),
    is_settled: installments.length > 0 && paid.length === installments.length,
    next_due_date: next ? next.due_date : null,
    installments,
  }
}

async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null ? (body as Partial<T>) : {}
  } catch {
    return {}
  }
}

function validateCreate(body: Partial<CreateRequestBody>) {
  const messages: string[] = []
  const types: RequestType[] = ['leave', 'loan', 'permission', 'custom']
  if (!body.request_type || !types.includes(body.request_type)) {
    messages.push('request_type must be one of the following values: leave, loan, permission, custom')
  }
  if (typeof body.reason !== 'string' || body.reason.trim().length === 0) messages.push('reason should not be empty')
  if (body.request_type === 'custom') {
    const title = body.request_title
    if (typeof title !== 'string' || title.trim().length < 3) messages.push('request_title must be longer than or equal to 3 characters')
    else if (title.trim().length > 150) messages.push('request_title must be shorter than or equal to 150 characters')
  }
  if (body.request_type === 'leave') {
    if (typeof body.leave_type_id !== 'number' || !leaveTypes.some((item) => item.id === body.leave_type_id)) {
      messages.push('leave_type_id must reference an existing leave type')
    }
    if (typeof body.start_date !== 'string' || !datePattern.test(body.start_date)) messages.push('start_date must be a valid ISO 8601 date string')
    if (typeof body.end_date !== 'string' || !datePattern.test(body.end_date)) messages.push('end_date must be a valid ISO 8601 date string')
    if (typeof body.start_date === 'string' && typeof body.end_date === 'string' && body.end_date < body.start_date) {
      messages.push('end_date must not be before start_date')
    }
  }
  if (body.request_type === 'loan') {
    if (typeof body.loan_amount !== 'number' || !(body.loan_amount >= 1)) messages.push('loan_amount must not be less than 1')
    if (typeof body.repayment_period !== 'number' || !Number.isInteger(body.repayment_period) || body.repayment_period < 1) {
      messages.push('repayment_period must not be less than 1')
    }
  }
  return messages
}

const notFound = (id: number) => fail(404, `Request with ID ${id} not found`, `/requests/${id}`)

const forbidden = (path: string) => fail(403, 'Forbidden resource', path)

export const handlers = [
  http.get(api('/requests'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const items = store
      .filter((item) => inScope(account, item))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(toResponse)
    return ok(paginate(items, request))
  }),

  http.get(api('/requests/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = store.find((entry) => entry.request_id === id)
    if (!item) return notFound(id)
    if (!inScope(account, item)) return forbidden(`/requests/${id}`)
    return ok(toResponse(item))
  }),

  http.post(api('/requests'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const body = await readJson<CreateRequestBody>(request)
    const messages = validateCreate(body)
    if (messages.length > 0) return fail(400, messages, '/requests')
    const type = body.request_type ?? 'custom'
    if (type === 'leave') {
      const leaveType = leaveTypes.find((item) => item.id === body.leave_type_id)
      if (!leaveType) return fail(400, 'leave_type_id must reference an existing leave type', '/requests')
      if (leaveType.payment !== 'unpaid') {
        const balance = balances.find((item) => item.user_id === account.user_id && item.leave_type_id === leaveType.id)
        if (!balance) return fail(400, 'No balance calculated for this leave type', '/requests')
        const needed = daysBetween(body.start_date ?? '', body.end_date ?? '')
        if (needed > remaining(balance)) return fail(400, 'Insufficient leave balance', '/requests')
      }
    }
    const reason = (body.reason ?? '').trim()
    const created: StoredRequest = {
      request_id: Math.max(0, ...store.map((item) => item.request_id)) + 1,
      user_id: account.user_id,
      request_type: type,
      request_title: type === 'custom' ? bi((body.request_title ?? '').trim(), (body.request_title ?? '').trim()) : null,
      leave_type_id: type === 'leave' ? (body.leave_type_id ?? null) : null,
      start_date: type === 'leave' ? (body.start_date ?? null) : null,
      end_date: type === 'leave' ? (body.end_date ?? null) : null,
      loan_amount: type === 'loan' ? (body.loan_amount ?? null) : null,
      repayment_period: type === 'loan' ? (body.repayment_period ?? null) : null,
      reason: bi(reason, reason),
      attachment: typeof body.attachment === 'string' && body.attachment.length > 0 ? body.attachment : null,
      request_status: 'pending',
      reviewed_by: null,
      created_at: new Date().toISOString(),
    }
    store.push(created)
    return ok(toResponse(created), 201)
  }),

  http.put(api('/requests/:id/review'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const path = `/requests/${id}/review`
    const item = store.find((entry) => entry.request_id === id)
    if (!item) return notFound(id)
    const body = await readJson<ReviewRequestBody>(request)
    if (body.status !== 'approved' && body.status !== 'rejected') {
      return fail(400, 'status must be one of the following values: approved, rejected', path)
    }
    if (account.role === 'manager') {
      if (item.user_id === account.user_id) return fail(403, 'You cannot review your own request', path)
      if (!subtree(account.user_id).has(item.user_id)) return forbidden(path)
    }
    if (item.request_status !== 'pending') return fail(400, 'Only pending requests can be reviewed', path)
    item.request_status = body.status
    item.reviewed_by = account.user_id
    if (body.status === 'approved') {
      if (item.request_type === 'leave' && item.start_date && item.end_date) {
        const leaveType = leaveTypes.find((entry) => entry.id === item.leave_type_id)
        if (leaveType && leaveType.payment !== 'unpaid') {
          const balance = balances.find((entry) => entry.user_id === item.user_id && entry.leave_type_id === leaveType.id)
          if (balance) balance.used_days += daysBetween(item.start_date, item.end_date)
        }
      }
      if (item.request_type === 'loan') createSchedule(item, addDays(isoDate(new Date()), 30), '0000-00-00')
    }
    return ok(toResponse(item))
  }),

  http.delete(api('/requests/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const path = `/requests/${id}`
    const index = store.findIndex((entry) => entry.request_id === id)
    const item = store[index]
    if (!item) return notFound(id)
    if (!inScope(account, item)) return forbidden(path)
    if (item.request_status !== 'pending') return fail(400, 'Only pending requests can be deleted', path)
    store.splice(index, 1)
    return ok({ message: 'Request deleted successfully' })
  }),

  http.get(api('/loan-repayments/loan/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = store.find((entry) => entry.request_id === id && entry.request_type === 'loan')
    const installments = schedules.get(id)
    if (!item || !installments) return fail(404, `No repayment schedule found for request ${id}`, `/loan-repayments/loan/${id}`)
    return ok(toSchedule(item, installments))
  }),

  http.get(api('/leave-types'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(paginate(leaveTypes.map(toLeaveType), request))
  }),

  http.get(api('/leave-balances/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(balances.filter((item) => item.user_id === account.user_id))
  }),
]