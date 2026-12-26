import { http } from 'msw'
import { getLang } from '@/i18n/runtime'
import type { MockAccount } from '@/mocks/accounts'
import { findPerson, mockPeople } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { getUser } from '@/mocks/users'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import {
  taskPriorities,
  taskStatuses,
  taskTitleMax,
  type CreateTaskBody,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type UpdateCompletionBody,
  type UpdateStatusBody,
  type UpdateTaskBody,
} from './types'

interface Bi {
  ar: string
  en: string
}

interface StoredAssignment {
  user_id: number
  assigned_at: string
  completion_percentage: number
}

interface StoredTask {
  task_id: number
  assigned_by: number
  title: Bi
  description: Bi | null
  deadline: string
  priority: TaskPriority
  status: TaskStatus
  created_at: string
  assignments: StoredAssignment[]
}

type Seed = [
  id: number,
  by: number,
  titleAr: string,
  titleEn: string,
  descriptionAr: string,
  descriptionEn: string,
  deadline: string,
  priority: TaskPriority,
  status: TaskStatus,
  created: string,
  assignees: [userId: number, completion: number][],
]

const bi = (ar: string, en: string): Bi => ({ ar, en })

const pad = (value: number) => String(value).padStart(2, '0')

const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const addDays = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

const datePattern = /^\d{4}-\d{2}-\d{2}$/

const pathOf = (request: Request) => new URL(request.url).pathname

const seedToday = '2026-11-12'

const shift = Math.round(
  (new Date(`${isoOf(new Date())}T00:00:00`).getTime() - new Date(`${seedToday}T00:00:00`).getTime()) / 86400000,
)

const shifted = (value: string) => `${addDays(value.slice(0, 10), shift)}${value.slice(10)}`

const seeds: Seed[] = [
  [1, 2, 'إعادة تصميم صفحة الحضور', 'Redesign the attendance page', 'تحديث واجهة تسجيل الحضور لتعمل على الجوال، مع عرض حالة اليوم ووقت الدخول بوضوح وإضافة تأكيد قبل الانصراف.', 'Update the check-in screen for mobile, show today’s status and check-in time clearly, and add a confirmation before check-out.', '2026-11-26', 'high', 'in_progress', '2026-11-12T08:30:00Z', [[5, 15]]],
  [2, 2, 'توثيق واجهات البرمجة', 'Document the APIs', 'كتابة توثيق كامل لواجهات وحدة الطلبات والإجازات مع أمثلة الطلب والاستجابة.', 'Write complete documentation for the requests and leave module with request and response examples.', '2026-11-14', 'medium', 'in_progress', '2026-11-02T08:00:00Z', [[6, 60], [5, 40]]],
  [3, 2, 'ترقية خوادم البريد', 'Upgrade the mail servers', 'نقل صناديق البريد إلى الخادم الجديد وتحديث سجلات DNS بأقل انقطاع ممكن.', 'Move mailboxes to the new server and update DNS records with minimal downtime.', '2026-11-10', 'high', 'completed', '2026-10-20T08:00:00Z', [[7, 100]]],
  [4, 3, 'إقفال حسابات أكتوبر', 'Close the October accounts', 'مطابقة الحسابات البنكية وإقفال دفاتر شهر أكتوبر قبل إعداد التقارير الشهرية.', 'Reconcile bank accounts and close the October books before monthly reports are prepared.', '2026-11-08', 'high', 'in_progress', '2026-11-01T08:00:00Z', [[8, 80], [23, 65]]],
  [5, 2, 'اختبار نظام الحضور', 'Test the attendance system', 'كتابة حالات اختبار لتسجيل الحضور والانصراف وحساب التأخير، وتجربتها على بيانات حقيقية.', 'Write test cases for check-in, check-out and lateness calculation and run them on real data.', '2026-11-20', 'medium', 'in_progress', '2026-11-05T08:00:00Z', [[19, 30]]],
  [6, 4, 'خطة مبيعات الربع الأول', 'Q1 sales plan', 'إعداد خطة المبيعات للربع الأول 2027 مع الأهداف لكل مندوب والعملاء المستهدفين.', 'Prepare the Q1 2027 sales plan with targets for every representative and the target customers.', '2026-12-05', 'medium', 'to-do', '2026-11-09T08:00:00Z', [[10, 0], [11, 0], [21, 0]]],
  [7, 13, 'تحديث قاعدة المعرفة', 'Update the knowledge base', 'مراجعة مقالات الدعم الأكثر طلبًا وتحديثها حسب الأسئلة المتكررة في أكتوبر.', 'Review the most requested support articles and update them using October’s recurring questions.', '2026-11-30', 'low', 'to-do', '2026-11-06T08:00:00Z', [[12, 10], [14, 0], [22, 20]]],
  [8, 15, 'جرد المستودع الرئيسي', 'Main warehouse stock count', 'جرد كامل للمستودع الرئيسي ومطابقته مع النظام قبل نهاية الربع.', 'Count the main warehouse in full and reconcile it with the system before quarter end.', '2026-12-15', 'medium', 'to-do', '2026-11-10T08:00:00Z', [[17, 0], [16, 0]]],
  [9, 1, 'تحديث دليل الموظف', 'Update the employee handbook', 'إضافة سياسة العمل الهجين وتحديث سياسة الإجازات في دليل الموظف.', 'Add the hybrid work policy and update the leave policy in the employee handbook.', '2026-11-18', 'medium', 'in_progress', '2026-10-30T08:00:00Z', [[18, 50], [20, 35]]],
  [10, 1, 'تنظيم يوم التوظيف المفتوح', 'Organize the open hiring day', 'التنسيق مع جامعة بوليتكنك فلسطين لتنظيم يوم توظيف مفتوح لطلبة السنة الأخيرة.', 'Coordinate with Palestine Polytechnic University to organize an open hiring day for final-year students.', '2026-12-10', 'low', 'to-do', '2026-11-11T08:00:00Z', [[18, 5]]],
  [11, 2, 'نقل النسخ الاحتياطية إلى السحابة', 'Move backups to the cloud', 'جدولة نسخ احتياطية ليلية لقاعدة البيانات إلى التخزين السحابي مع اختبار الاستعادة.', 'Schedule nightly database backups to cloud storage and test the restore.', '2026-11-05', 'high', 'in_progress', '2026-10-15T08:00:00Z', [[7, 70]]],
  [12, 3, 'تقرير الموازنة التقديرية', 'Estimated budget report', 'إعداد مسودة الموازنة التقديرية لعام 2027 لعرضها على الإدارة.', 'Prepare a draft of the 2027 estimated budget to present to management.', '2026-10-25', 'medium', 'cancelled', '2026-10-01T08:00:00Z', [[9, 20]]],
  [13, 4, 'زيارات عملاء الخليل', 'Hebron customer visits', 'زيارة العملاء الرئيسيين في منطقة الخليل وتوثيق ملاحظاتهم.', 'Visit key customers in the Hebron area and record their feedback.', '2026-11-03', 'medium', 'completed', '2026-10-18T08:00:00Z', [[10, 100], [11, 100]]],
  [14, 13, 'تقليل زمن الرد على التذاكر', 'Reduce ticket response time', 'تحليل التذاكر المتأخرة واقتراح خطوات لتقليل زمن الرد الأول إلى أقل من ساعتين.', 'Analyse late tickets and propose steps to bring the first response time under two hours.', '2026-11-09', 'high', 'in_progress', '2026-10-25T08:00:00Z', [[12, 55], [14, 40]]],
]

const store: StoredTask[] = seeds.map(
  ([id, by, titleAr, titleEn, descriptionAr, descriptionEn, deadline, priority, status, created, assignees]) => ({
    task_id: id,
    assigned_by: by,
    title: bi(titleAr, titleEn),
    description: bi(descriptionAr, descriptionEn),
    deadline: shifted(deadline),
    priority,
    status,
    created_at: shifted(created),
    assignments: assignees.map(([userId, completion]) => ({
      user_id: userId,
      assigned_at: shifted(created),
      completion_percentage: completion,
    })),
  }),
)

function subtreeIds(rootId: number) {
  const ids = new Set<number>([rootId])
  let grew = true
  while (grew) {
    grew = false
    for (const person of mockPeople) {
      if (person.reports_to != null && ids.has(person.reports_to) && !ids.has(person.user_id)) {
        ids.add(person.user_id)
        grew = true
      }
    }
  }
  return ids
}

function canManage(account: MockAccount, task: StoredTask) {
  if (account.role === 'hr_admin') return true
  if (task.assigned_by === account.user_id) return true
  if (account.role !== 'manager') return false
  const scope = subtreeIds(account.user_id)
  return task.assignments.some((item) => scope.has(item.user_id))
}

function canSee(account: MockAccount, task: StoredTask) {
  if (canManage(account, task)) return true
  return task.assignments.some((item) => item.user_id === account.user_id)
}

function toSaved(task: StoredTask): Task {
  const lang = getLang()
  return {
    task_id: task.task_id,
    assigned_by: task.assigned_by,
    task_title: task.title[lang],
    description: task.description ? task.description[lang] : null,
    deadline: task.deadline,
    task_priority: task.priority,
    task_status: task.status,
    created_at: task.created_at,
  }
}

const toResponse = (task: StoredTask): Task => ({ ...toSaved(task), assigner: getUser(task.assigned_by) })

async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null ? (body as Partial<T>) : {}
  } catch {
    return {}
  }
}

const notFound = (id: number) => fail(404, `Task #${id} not found`, `/tasks/${id}`)

const noAccess = (path: string) => fail(403, 'You do not have access to this task', path)

const outOfScope = (path: string) => fail(403, 'This task belongs to employees outside your scope', path)

function titleMessages(value: unknown) {
  if (typeof value !== 'string' || value.trim().length === 0) return ['task_title should not be empty']
  if (value.trim().length > taskTitleMax) return [`task_title must be shorter than or equal to ${taskTitleMax} characters`]
  return []
}

function descriptionMessages(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0 ? [] : ['description should not be empty']
}

function deadlineMessages(value: unknown) {
  return typeof value === 'string' && datePattern.test(value) ? [] : ['deadline must be a valid ISO 8601 date string']
}

function priorityMessages(value: unknown) {
  return typeof value === 'string' && taskPriorities.some((item) => item === value)
    ? []
    : [`task_priority must be one of the following values: ${taskPriorities.join(', ')}`]
}

function validateCreate(body: Partial<CreateTaskBody>) {
  const messages = [
    ...titleMessages(body.task_title),
    ...descriptionMessages(body.description),
    ...deadlineMessages(body.deadline),
    ...priorityMessages(body.task_priority),
  ]
  const ids = body.assigned_user_ids
  if (!Array.isArray(ids) || ids.length < 1) {
    messages.push('assigned_user_ids must contain at least 1 elements')
  } else if (!ids.every((id) => Number.isInteger(id) && findPerson(id)?.status === true)) {
    messages.push('assigned_user_ids must reference existing active employees')
  }
  return messages
}

function validateUpdate(body: Partial<UpdateTaskBody>) {
  const messages: string[] = []
  if (body.task_title !== undefined) messages.push(...titleMessages(body.task_title))
  if (body.deadline !== undefined) messages.push(...deadlineMessages(body.deadline))
  if (body.task_priority !== undefined) messages.push(...priorityMessages(body.task_priority))
  if (body.description !== undefined) messages.push(...descriptionMessages(body.description))
  return messages
}

export const handlers = [
  http.get(api('/tasks'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const items = store
      .filter((task) => canSee(account, task))
      .sort((a, b) => b.task_id - a.task_id)
      .map(account.role === 'employee' ? toSaved : toResponse)
    return ok(paginate(items, request))
  }),

  http.get(api('/tasks/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const task = store.find((item) => item.task_id === id)
    if (!task) return notFound(id)
    if (!canSee(account, task)) return noAccess(pathOf(request))
    return ok(toResponse(task))
  }),

  http.post(api('/tasks'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const body = await readJson<CreateTaskBody>(request)
    const messages = validateCreate(body)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    const title = (body.task_title ?? '').trim()
    const description = (body.description ?? '').trim()
    const createdAt = new Date().toISOString()
    const created: StoredTask = {
      task_id: Math.max(0, ...store.map((item) => item.task_id)) + 1,
      assigned_by: account.user_id,
      title: bi(title, title),
      description: description ? bi(description, description) : null,
      deadline: body.deadline ?? '',
      priority: body.task_priority ?? 'medium',
      status: 'to-do',
      created_at: createdAt,
      assignments: [...new Set(body.assigned_user_ids ?? [])].map((userId) => ({
        user_id: userId,
        assigned_at: createdAt,
        completion_percentage: 0,
      })),
    }
    store.push(created)
    return ok(toSaved(created), 201)
  }),

  http.put(api('/tasks/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const task = store.find((item) => item.task_id === id)
    if (!task) return notFound(id)
    if (!canManage(account, task)) return outOfScope(pathOf(request))
    const body = await readJson<UpdateTaskBody>(request)
    const messages = validateUpdate(body)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    if (body.task_title !== undefined) {
      const title = body.task_title.trim()
      task.title = bi(title, title)
    }
    if (body.description !== undefined) {
      const description = body.description.trim()
      task.description = description ? bi(description, description) : null
    }
    if (body.deadline !== undefined) task.deadline = body.deadline
    if (body.task_priority !== undefined) task.priority = body.task_priority
    return ok(toResponse(task))
  }),

  http.put(api('/tasks/:id/status'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const task = store.find((item) => item.task_id === id)
    if (!task) return notFound(id)
    if (!canManage(account, task)) return outOfScope(pathOf(request))
    const body = await readJson<UpdateStatusBody>(request)
    const status = taskStatuses.find((item) => item === body.status)
    if (!status) {
      return fail(400, `status must be one of the following values: ${taskStatuses.join(', ')}`, pathOf(request))
    }
    task.status = status
    return ok(toResponse(task))
  }),

  http.put(api('/tasks/:id/completion'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const task = store.find((item) => item.task_id === id)
    if (!task) return notFound(id)
    const mine = task.assignments.find((item) => item.user_id === account.user_id)
    if (!mine) return fail(403, 'You are not assigned to this task', pathOf(request))
    const body = await readJson<UpdateCompletionBody>(request)
    const value = body.completion_percentage
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100) {
      return fail(400, 'completion_percentage must be an integer between 0 and 100', pathOf(request))
    }
    mine.completion_percentage = value
    return ok({ user_id: mine.user_id, task_id: id, assigned_at: mine.assigned_at, completion_percentage: value })
  }),

  http.delete(api('/tasks/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const index = store.findIndex((item) => item.task_id === id)
    const task = store[index]
    if (!task) return notFound(id)
    if (!canManage(account, task)) return outOfScope(pathOf(request))
    store.splice(index, 1)
    return ok(undefined)
  }),
]
