import { http } from 'msw'
import { getLang } from '@/i18n/runtime'
import type { MockAccount } from '@/mocks/accounts'
import { findPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import type { AppNotification, NotificationType } from './types'

interface Bi {
  ar: string
  en: string
}

interface Params {
  actor?: Bi
  subject?: Bi
  kind?: Bi
  decision?: Bi
  status?: Bi
  title?: Bi
  n?: number
  when?: Bi
}

interface StoredNotification {
  notification_id: number
  type: NotificationType
  title: Bi
  message: Bi
  link: string | null
  is_read: boolean
  created_at: string
}

type Seed = [type: NotificationType, params: Params, link: string | null, hoursAgo: number, read: boolean]

const bi = (ar: string, en: string): Bi => ({ ar, en })

const person = (userId: number): Bi => {
  const found = findPerson(userId)
  const name = found ? `${found.first_name} ${found.last_name}` : ''
  return { ar: name, en: name }
}

const whenFormat: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }

const when = (iso: string): Bi => ({
  ar: new Intl.DateTimeFormat('ar-u-nu-latn', whenFormat).format(new Date(iso)),
  en: new Intl.DateTimeFormat('en-US', whenFormat).format(new Date(iso)),
})

const leave = bi('إجازة', 'leave')
const loan = bi('قرض', 'loan')
const permission = bi('استئذان', 'permission')
const approved = bi('موافق عليه', 'approved')
const inProgress = bi('قيد التنفيذ', 'in progress')

type Filled = Required<Params>

const fill = (params: Params): Filled => ({
  actor: params.actor ?? bi('', ''),
  subject: params.subject ?? bi('', ''),
  kind: params.kind ?? bi('', ''),
  decision: params.decision ?? bi('', ''),
  status: params.status ?? bi('', ''),
  title: params.title ?? bi('', ''),
  n: params.n ?? 0,
  when: params.when ?? bi('', ''),
})

const copy: Record<NotificationType, (p: Filled) => { title: Bi; message: Bi }> = {
  request_submitted: (p) => ({
    title: bi('طلب جديد', 'New request'),
    message: bi(`قدّم ${p.actor.ar} طلب ${p.kind.ar}.`, `${p.actor.en} submitted a ${p.kind.en} request.`),
  }),
  request_reviewed: (p) => ({
    title: bi('تمت مراجعة طلبك', 'Your request was reviewed'),
    message: bi(`حالة طلبك (${p.kind.ar}): ${p.decision.ar}، بواسطة ${p.actor.ar}.`, `Your ${p.kind.en} request was ${p.decision.en} by ${p.actor.en}.`),
  }),
  request_cancelled: (p) => ({
    title: bi('أُلغي طلب', 'Request cancelled'),
    message: bi(`ألغى ${p.actor.ar} طلب ${p.kind.ar}.`, `${p.actor.en} cancelled a ${p.kind.en} request.`),
  }),
  task_assigned: (p) => ({
    title: bi('مهمة جديدة', 'New task'),
    message: bi(`كلّفك ${p.actor.ar} بمهمة: ${p.title.ar}.`, `${p.actor.en} assigned you a task: ${p.title.en}.`),
  }),
  task_status_changed: (p) => ({
    title: bi('تحديث على مهمة', 'Task updated'),
    message: bi(`غيّر ${p.actor.ar} حالة «${p.title.ar}» إلى ${p.status.ar}.`, `${p.actor.en} changed “${p.title.en}” to ${p.status.en}.`),
  }),
  task_completed: (p) => ({
    title: bi('اكتملت مهمة', 'Task completed'),
    message: bi(`أكمل ${p.actor.ar} مهمة «${p.title.ar}».`, `${p.actor.en} completed “${p.title.en}”.`),
  }),
  task_due_soon: (p) => ({
    title: bi('موعد مهمة قريب', 'Task due soon'),
    message: bi(`تنتهي مهمة «${p.title.ar}» بعد ${p.n} أيام.`, `“${p.title.en}” is due in ${p.n} days.`),
  }),
  review_pending: (p) => ({
    title: bi('تقييمات بانتظارك', 'Reviews waiting for you'),
    message: bi(`لديك ${p.n} تقييمات مطلوبة في «${p.title.ar}».`, `You have ${p.n} reviews to complete in “${p.title.en}”.`),
  }),
  review_submitted: (p) => ({
    title: bi('تقييم مُرسل', 'Review submitted'),
    message: bi(`أرسل ${p.actor.ar} تقييم ${p.subject.ar}.`, `${p.actor.en} submitted the review for ${p.subject.en}.`),
  }),
  review_reopened: (p) => ({
    title: bi('أُعيد فتح تقييمك', 'Your review was reopened'),
    message: bi(`أعاد ${p.actor.ar} فتح تقييمك لتعديله.`, `${p.actor.en} reopened your review for changes.`),
  }),
  payslip_generated: (p) => ({
    title: bi('قسيمة الراتب جاهزة', 'Payslip ready'),
    message: bi(`صدرت قسيمة راتب ${p.title.ar}.`, `Your ${p.title.en} payslip is ready.`),
  }),
  loan_instalment_paid: (p) => ({
    title: bi('خصم قسط القرض', 'Loan installment deducted'),
    message: bi(`خُصم القسط رقم ${p.n} من راتب ${p.title.ar}.`, `Installment ${p.n} was deducted from your ${p.title.en} salary.`),
  }),
  leave_balance_low: (p) => ({
    title: bi('رصيد الإجازات منخفض', 'Low leave balance'),
    message: bi(`تبقّى ${p.n} أيام من رصيد «${p.title.ar}».`, `${p.n} days left in “${p.title.en}”.`),
  }),
  application_status: (p) => ({
    title: bi('طلب توظيف جديد', 'New application'),
    message: bi(`وصل طلب جديد لوظيفة «${p.title.ar}» من ${p.actor.ar}.`, `A new application for “${p.title.en}” arrived from ${p.actor.en}.`),
  }),
  manager_changed: (p) => ({
    title: bi('تغيّر المدير المباشر', 'Your manager changed'),
    message: bi(`أصبح ${p.actor.ar} مديرك المباشر.`, `${p.actor.en} is now your direct manager.`),
  }),
  interview_scheduled: (p) => ({
    title: bi('مقابلة مجدولة', 'Interview scheduled'),
    message: bi(`مقابلة مع ${p.actor.ar} لوظيفة «${p.title.ar}» في ${p.when.ar}.`, `Interview with ${p.actor.en} for “${p.title.en}” on ${p.when.en}.`),
  }),
}

const now = Date.now()
const hoursAgo = (value: number) => new Date(now - value * 3600 * 1000).toISOString()

const hrSeeds: Seed[] = [
  ['request_submitted', { actor: person(5), kind: leave }, '/requests/41', 1, false],
  [
    'interview_scheduled',
    { actor: bi('ملك الصالحي', 'Malak Al-Salhi'), title: bi('محاسب أول', 'Senior Accountant'), when: when(new Date(now + 3 * 3600 * 1000).toISOString()) },
    '/recruitment/12',
    2,
    false,
  ],
  ['request_submitted', { actor: person(11), kind: loan }, '/requests/43', 5, false],
  [
    'application_status',
    { actor: bi('عبد الرحمن الشلالدة', 'Abdulrahman Al-Shalalda'), title: bi('مطوّر خلفيات', 'Backend Developer') },
    '/recruitment/15',
    9,
    true,
  ],
  ['review_submitted', { actor: person(2), subject: person(6) }, '/performance/reviews/7', 26, true],
  ['task_completed', { actor: person(7), title: bi('ترقية خوادم البريد', 'Upgrade the mail servers') }, '/tasks/3', 30, true],
  ['payslip_generated', { title: bi('أكتوبر 2026', 'October 2026') }, '/payroll/47', 290, true],
  ['manager_changed', { actor: person(1) }, '/org-chart/me', 400, true],
]

const managerSeeds: Seed[] = [
  ['request_submitted', { actor: person(5), kind: leave }, '/requests/41', 1, false],
  ['review_pending', { n: 4, title: bi('خطة تقييم الربع الرابع', 'Q4 evaluation plan') }, '/performance/reviews/pending', 4, false],
  ['task_due_soon', { n: 2, title: bi('توثيق واجهات البرمجة', 'Document the APIs') }, '/tasks/2', 20, false],
  [
    'task_status_changed',
    { actor: person(19), title: bi('اختبار نظام الحضور', 'Test the attendance system'), status: inProgress },
    '/tasks/5',
    28,
    true,
  ],
  ['payslip_generated', { title: bi('أكتوبر 2026', 'October 2026') }, '/payroll/48', 290, true],
]

const employeeSeeds: Seed[] = [
  ['task_assigned', { actor: person(2), title: bi('إعادة تصميم صفحة الحضور', 'Redesign the attendance page') }, '/tasks/1', 2, false],
  ['request_reviewed', { actor: person(2), kind: permission, decision: approved }, '/requests/38', 30, false],
  ['leave_balance_low', { n: 2, title: bi('إجازة مرضية', 'Sick leave') }, '/leave-balances/me', 72, true],
  ['payslip_generated', { title: bi('أكتوبر 2026', 'October 2026') }, '/payroll/51', 290, true],
  ['review_submitted', { actor: person(2), subject: person(5) }, '/performance/reviews/me', 500, true],
  ['loan_instalment_paid', { n: 4, title: bi('أكتوبر', 'October') }, null, 292, true],
  ['manager_changed', { actor: person(2) }, '/org-chart/me', 900, true],
]

const seedsByRole: Partial<Record<MockAccount['role'], { offset: number; seeds: Seed[] }>> = {
  hr_admin: { offset: 100, seeds: hrSeeds },
  manager: { offset: 200, seeds: managerSeeds },
  employee: { offset: 300, seeds: employeeSeeds },
}

function build(offset: number, seeds: Seed[]): StoredNotification[] {
  return seeds.map(([type, params, link, hours, read], index) => {
    const text = copy[type](fill(params))
    return {
      notification_id: offset + index,
      type,
      title: text.title,
      message: text.message,
      link,
      is_read: read,
      created_at: hoursAgo(hours),
    }
  })
}

const stores = new Map<number, StoredNotification[]>()

function mine(account: MockAccount) {
  let items = stores.get(account.user_id)
  if (!items) {
    const preset = seedsByRole[account.role]
    items = preset ? build(preset.offset, preset.seeds) : []
    stores.set(account.user_id, items)
  }
  return items
}

const toResponse = (item: StoredNotification, userId: number): AppNotification => {
  const lang = getLang()
  return {
    notification_id: item.notification_id,
    user_id: userId,
    type: item.type,
    title: item.title[lang],
    message: item.message[lang],
    link: item.link,
    is_read: item.is_read,
    created_at: item.created_at,
  }
}

const notFound = (id: number) => fail(404, `Notification #${id} not found`, `/notifications/${id}`)

export const handlers = [
  http.get(api('/notifications'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const unreadOnly = new URL(request.url).searchParams.get('unreadOnly') === 'true'
    const items = mine(account)
      .filter((item) => !unreadOnly || !item.is_read)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((item) => toResponse(item, account.user_id))
    return ok(paginate(items, request))
  }),

  http.get(api('/notifications/count'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok({ unread: mine(account).filter((item) => !item.is_read).length })
  }),

  http.patch(api('/notifications/read-all'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const unread = mine(account).filter((item) => !item.is_read)
    for (const item of unread) item.is_read = true
    return ok({ updated: unread.length })
  }),

  http.patch(api('/notifications/:id/read'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = mine(account).find((entry) => entry.notification_id === id)
    if (!item) return notFound(id)
    item.is_read = true
    return ok(toResponse(item, account.user_id))
  }),

  http.delete(api('/notifications/read'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const items = mine(account)
    const kept = items.filter((item) => !item.is_read)
    stores.set(account.user_id, kept)
    return ok({ deleted: items.length - kept.length })
  }),

  http.delete(api('/notifications/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const items = mine(account)
    if (!items.some((entry) => entry.notification_id === id)) return notFound(id)
    stores.set(
      account.user_id,
      items.filter((item) => item.notification_id !== id),
    )
    return ok({ message: `Notification #${id} has been deleted` })
  }),
]