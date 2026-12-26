import { http } from 'msw'
import { getLang } from '@/i18n/runtime'
import type { MockAccount } from '@/mocks/accounts'
import { findDepartment, findPerson, mockPeople } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { findUser, getUser } from '@/mocks/users'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import {
  categoryDescriptionMax,
  categoryNameMax,
  criteriaTextMax,
  defaultMaxScore,
  maxScoreMax,
  maxScoreMin,
  planNameMax,
  scoreNoteMax,
  totalWeight,
  weightMax,
  weightMin,
  type Category,
  type CategoryBody,
  type CriterionBody,
  type CriterionRecord,
  type PlanBody,
  type PlanRecord,
  type PlanStatus,
  type PlanSummary,
  type ReviewRecord,
  type ReviewStatus,
  type ReviewSummaryRecord,
  type ScoreBody,
  type ScoreRecord,
  type SubmitReviewBody,
} from './types'

interface Bi {
  ar: string
  en: string
}

interface StoredCategory {
  category_id: number
  name: Bi
  description: Bi | null
  is_active: boolean
  created_at: string
}

interface StoredCriterion {
  criteria_id: number
  category_id: number
  text: Bi
  weight: number
  max_score: number
  display_order: number
}

interface StoredPlan {
  plan_id: number
  name: Bi
  description: Bi | null
  department_id: number | null
  created_by: number
  period_start: string
  period_end: string
  submission_start: string
  submission_end: string
  status: PlanStatus
  criteria: StoredCriterion[]
  created_at: string
}

interface StoredScore {
  criteria_id: number
  score: number
  note: Bi | null
}

interface StoredReview {
  review_id: number
  plan_id: number
  reviewed_user_id: number
  reviewed_by: number | null
  status: ReviewStatus
  total_score: number | null
  final_percentage: number | null
  comment: Bi | null
  submitted_at: string | null
  scores: StoredScore[]
  created_at: string
}

type CategorySeed = [id: number, nameAr: string, nameEn: string, descriptionAr: string, descriptionEn: string, active: boolean, created: string]

type CriterionSeed = [category: number, textAr: string, textEn: string, weight: number]

const bi = (ar: string, en: string): Bi => ({ ar, en })

const pad = (value: number) => String(value).padStart(2, '0')

const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const addDays = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

const todayIso = () => isoOf(new Date())

const datePattern = /^\d{4}-\d{2}-\d{2}$/

const pathOf = (request: Request) => new URL(request.url).pathname

const seedToday = '2026-11-12'

const shift = Math.round(
  (new Date(`${todayIso()}T00:00:00`).getTime() - new Date(`${seedToday}T00:00:00`).getTime()) / 86400000,
)

const shifted = (value: string) => `${addDays(value.slice(0, 10), shift)}${value.slice(10)}`

const categorySeeds: CategorySeed[] = [
  [1, 'جودة العمل', 'Work quality', 'دقة المخرجات والالتزام بالمعايير المتفق عليها.', 'Accuracy of output and adherence to agreed standards.', true, '2025-01-05T08:00:00Z'],
  [2, 'الإنتاجية', 'Productivity', 'حجم الإنجاز مقارنة بالأهداف والمواعيد.', 'Volume of work against goals and deadlines.', true, '2025-01-05T08:00:00Z'],
  [3, 'العمل الجماعي', 'Teamwork', 'التعاون مع الزملاء ومشاركة المعرفة.', 'Collaboration with colleagues and knowledge sharing.', true, '2025-01-05T08:00:00Z'],
  [4, 'الالتزام والانضباط', 'Discipline', 'الحضور واحترام سياسات العمل والمواعيد.', 'Attendance and respect for work policies and deadlines.', true, '2025-01-05T08:00:00Z'],
  [5, 'المبادرة والتطوير', 'Initiative and growth', 'اقتراح التحسينات وتطوير المهارات ذاتيًا.', 'Suggesting improvements and self-development.', true, '2025-02-11T08:00:00Z'],
  [6, 'خدمة العملاء', 'Customer service', 'رضا العملاء وسرعة الاستجابة لهم.', 'Customer satisfaction and response speed.', false, '2025-04-02T08:00:00Z'],
]

const categories: StoredCategory[] = categorySeeds.map(([id, nameAr, nameEn, descriptionAr, descriptionEn, active, created]) => ({
  category_id: id,
  name: bi(nameAr, nameEn),
  description: bi(descriptionAr, descriptionEn),
  is_active: active,
  created_at: created,
}))

const generalCriteria: CriterionSeed[] = [
  [1, 'يسلّم عملًا دقيقًا ومراجعًا دون الحاجة لتصحيحات متكررة', 'Delivers accurate work with no repeated corrections', 30],
  [2, 'ينجز المهام المسندة إليه في مواعيدها', 'Completes assigned tasks on time', 25],
  [3, 'يتعاون مع زملائه ويشارك المعرفة', 'Collaborates with teammates and shares knowledge', 20],
  [4, 'يلتزم بأوقات الدوام وسياسات الشركة', 'Keeps to working hours and company policies', 15],
  [5, 'يبادر باقتراح تحسينات ويطوّر مهاراته', 'Proposes improvements and develops their abilities', 10],
]

const salesCriteria: CriterionSeed[] = [
  [2, 'يحقق الهدف الربعي للمبيعات', 'Hits the quarterly sales target', 40],
  [6, 'يحافظ على رضا العملاء ويعالج شكاواهم بسرعة', 'Keeps customers satisfied and resolves complaints quickly', 30],
  [3, 'ينسّق مع فريق العمليات في تسليم الطلبات', 'Coordinates with operations on order delivery', 15],
  [5, 'يجد فرص بيع جديدة', 'Finds new sales opportunities', 15],
]

const criteriaOf = (base: number, list: CriterionSeed[]): StoredCriterion[] =>
  list.map(([category, textAr, textEn, weight], index) => ({
    criteria_id: base + index,
    category_id: category,
    text: bi(textAr, textEn),
    weight,
    max_score: defaultMaxScore,
    display_order: index,
  }))

const plans: StoredPlan[] = [
  {
    plan_id: 1,
    name: bi('تقييم الربع الثالث 2026', 'Q3 2026 review'),
    description: bi('التقييم الدوري لجميع الموظفين عن الفترة من يوليو إلى سبتمبر.', 'Regular review of all employees for July to September.'),
    department_id: null,
    created_by: 1,
    period_start: shifted('2026-07-01'),
    period_end: shifted('2026-09-30'),
    submission_start: shifted('2026-10-01'),
    submission_end: shifted('2026-10-15'),
    status: 'closed',
    criteria: criteriaOf(1, generalCriteria),
    created_at: shifted('2026-09-20T08:00:00Z'),
  },
  {
    plan_id: 2,
    name: bi('تقييم الربع الرابع 2026', 'Q4 2026 review'),
    description: bi('التقييم الدوري لجميع الموظفين عن الفترة من أكتوبر إلى ديسمبر.', 'Regular review of all employees for October to December.'),
    department_id: null,
    created_by: 1,
    period_start: shifted('2026-10-01'),
    period_end: shifted('2026-12-31'),
    submission_start: shifted('2026-11-01'),
    submission_end: shifted('2026-11-30'),
    status: 'active',
    criteria: criteriaOf(10, generalCriteria),
    created_at: shifted('2026-10-25T08:00:00Z'),
  },
  {
    plan_id: 3,
    name: bi('تقييم أداء فريق المبيعات السنوي', 'Annual sales team review'),
    description: bi('تقييم خاص بفريق المبيعات يركّز على تحقيق الأهداف وعلاقات العملاء.', 'A dedicated review for the sales team focused on targets and customer relationships.'),
    department_id: 4,
    created_by: 1,
    period_start: shifted('2026-01-01'),
    period_end: shifted('2026-12-31'),
    submission_start: shifted('2027-01-03'),
    submission_end: shifted('2027-01-17'),
    status: 'draft',
    criteria: criteriaOf(20, salesCriteria),
    created_at: shifted('2026-11-08T08:00:00Z'),
  },
]

const reviewerOf = (userId: number) => findPerson(userId)?.reports_to ?? 1

const reviewees = mockPeople.filter((person) => person.status && person.role !== 'hr_admin').map((person) => person.user_id)

const submittedInSecondPlan = [8, 9, 23, 16, 17]

function percentOf(criteria: readonly StoredCriterion[], scores: readonly StoredScore[]) {
  const sum = criteria.reduce((total, criterion) => {
    const score = scores.find((item) => item.criteria_id === criterion.criteria_id)?.score ?? 0
    return total + (score / criterion.max_score) * criterion.weight
  }, 0)
  return Math.round(sum * 10) / 10
}

function seedReviews(): StoredReview[] {
  const list: StoredReview[] = []
  let id = 1
  for (const plan of plans.filter((item) => item.plan_id <= 2)) {
    for (const userId of reviewees) {
      const reviewId = id++
      const submitted = plan.plan_id === 1 || submittedInSecondPlan.includes(userId)
      const scores: StoredScore[] = submitted
        ? plan.criteria.map((criterion, index) => ({
            criteria_id: criterion.criteria_id,
            score: Math.min(criterion.max_score, 3 + ((userId + index + plan.plan_id) % 3)),
            note: (userId + index) % 4 === 0 ? bi('أداء ثابت خلال الفترة.', 'Steady performance across the period.') : null,
          }))
        : []
      const percentage = submitted ? percentOf(plan.criteria, scores) : null
      const strong = percentage !== null && percentage >= 85
      list.push({
        review_id: reviewId,
        plan_id: plan.plan_id,
        reviewed_user_id: userId,
        reviewed_by: submitted ? reviewerOf(userId) : null,
        status: submitted ? 'submitted' : 'pending',
        total_score: submitted ? scores.reduce((sum, item) => sum + item.score, 0) : null,
        final_percentage: percentage,
        comment: submitted
          ? strong
            ? bi('أداء متميز، ويُنصح بإسناد مسؤوليات أكبر في الفترة القادمة.', 'Outstanding performance. Consider giving more responsibility next period.')
            : bi('أداء جيد، مع الحاجة لتحسين الالتزام بالمواعيد النهائية.', 'Good performance, with room to improve on meeting deadlines.')
          : null,
        submitted_at: submitted ? shifted(plan.plan_id === 1 ? '2026-10-09T10:00:00Z' : '2026-11-08T10:00:00Z') : null,
        scores,
        created_at: plan.created_at,
      })
    }
  }
  return list
}

const reviews: StoredReview[] = seedReviews()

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

function canSubmit(account: MockAccount, review: StoredReview) {
  if (account.role === 'hr_admin') return true
  if (account.role !== 'manager') return false
  if (review.reviewed_user_id === account.user_id) return false
  const department = findPerson(account.user_id)?.department_id
  return department !== undefined && findPerson(review.reviewed_user_id)?.department_id === department
}

function canSee(account: MockAccount, review: StoredReview) {
  if (account.role === 'hr_admin') return true
  if (review.reviewed_user_id === account.user_id) return review.status === 'submitted'
  if (account.role !== 'manager') return false
  return review.reviewed_by === account.user_id || subtreeIds(account.user_id).has(review.reviewed_user_id)
}

function toCategory(item: StoredCategory): Category {
  const lang = getLang()
  return {
    category_id: item.category_id,
    category_name: item.name[lang],
    description: item.description ? item.description[lang] : null,
    is_active: item.is_active,
    created_at: item.created_at,
  }
}

const categoryOf = (id: number): Category => {
  const category = categories.find((entry) => entry.category_id === id)
  if (!category) throw new Error(`Unknown mock category ${id}`)
  return toCategory(category)
}

function toCriterion(planId: number, item: StoredCriterion): CriterionRecord {
  return {
    criteria_id: item.criteria_id,
    plan_id: planId,
    category_id: item.category_id,
    category: categoryOf(item.category_id),
    criteria_text: item.text[getLang()],
    weight: item.weight.toFixed(2),
    max_score: item.max_score,
    display_order: item.display_order,
  }
}

function toPlanSummary(item: StoredPlan): PlanSummary {
  const lang = getLang()
  return {
    plan_id: item.plan_id,
    plan_name: item.name[lang],
    description: item.description ? item.description[lang] : null,
    department_id: item.department_id,
    created_by: item.created_by,
    period_start: item.period_start,
    period_end: item.period_end,
    submission_start: item.submission_start,
    submission_end: item.submission_end,
    plan_status: item.status,
    created_at: item.created_at,
  }
}

const toPlan = (item: StoredPlan): PlanRecord => ({
  ...toPlanSummary(item),
  criteria: item.criteria.map((criterion) => toCriterion(item.plan_id, criterion)),
})

const planOf = (id: number) => plans.find((entry) => entry.plan_id === id) ?? plans[0]!

function toReviewSummary(item: StoredReview): ReviewSummaryRecord {
  return {
    review_id: item.review_id,
    plan_id: item.plan_id,
    reviewed_user_id: item.reviewed_user_id,
    reviewed_by: item.reviewed_by,
    review_status: item.status,
    total_score: item.total_score === null ? null : item.total_score.toFixed(2),
    final_percentage: item.final_percentage === null ? null : item.final_percentage.toFixed(2),
    reviewer_comment: item.comment ? item.comment[getLang()] : null,
    submitted_at: item.submitted_at,
    plan: toPlanSummary(planOf(item.plan_id)),
    created_at: item.created_at,
  }
}

const toPendingReview = (item: StoredReview): ReviewSummaryRecord => ({
  ...toReviewSummary(item),
  reviewedUser: getUser(item.reviewed_user_id),
})

const toScores = (item: StoredReview): ScoreRecord[] =>
  planOf(item.plan_id).criteria.flatMap((criterion) => {
    const score = item.scores.find((entry) => entry.criteria_id === criterion.criteria_id)
    if (!score) return []
    return [
      {
        criteria_id: criterion.criteria_id,
        criterion: toCriterion(item.plan_id, criterion),
        score: score.score,
        note: score.note ? score.note[getLang()] : null,
      },
    ]
  })

const toOwnReview = (item: StoredReview): ReviewRecord => ({ ...toReviewSummary(item), scores: toScores(item) })

const toReview = (item: StoredReview): ReviewRecord => ({
  ...toOwnReview(item),
  reviewedUser: getUser(item.reviewed_user_id),
  reviewer: item.reviewed_by === null ? null : findUser(item.reviewed_by),
})

async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null ? (body as Partial<T>) : {}
  } catch {
    return {}
  }
}

const forbidden = (path: string) => fail(403, 'Forbidden resource', path)

const categoryNotFound = (id: number) => fail(404, `Criteria category #${id} not found`, `/performance/categories/${id}`)

const planNotFound = (id: number) => fail(404, `Evaluation plan #${id} not found`, `/performance/plans/${id}`)

const reviewNotFound = (id: number) => fail(404, `Review #${id} not found`, `/performance/reviews/${id}`)

function categoryMessages(body: Partial<CategoryBody>, partial: boolean) {
  const messages: string[] = []
  if (!partial || body.category_name !== undefined) {
    if (typeof body.category_name !== 'string' || body.category_name.trim().length === 0) {
      messages.push('category_name should not be empty')
    } else if (body.category_name.trim().length > categoryNameMax) {
      messages.push(`category_name must be shorter than or equal to ${categoryNameMax} characters`)
    }
  }
  if (body.description !== undefined) {
    if (typeof body.description !== 'string') messages.push('description must be a string')
    else if (body.description.trim().length > categoryDescriptionMax) {
      messages.push(`description must be shorter than or equal to ${categoryDescriptionMax} characters`)
    }
  }
  return messages
}

function criterionMessages(item: Partial<CriterionBody> | null, index: number) {
  const where = `criteria.${index}.`
  if (!item) return [`${where}criterion must be an object`]
  const messages: string[] = []
  const categoryId = item.category_id
  if (!categories.some((entry) => entry.category_id === categoryId && entry.is_active)) {
    messages.push(`${where}category_id must reference an active category`)
  }
  if (typeof item.criteria_text !== 'string' || item.criteria_text.trim().length === 0) {
    messages.push(`${where}criteria_text should not be empty`)
  } else if (item.criteria_text.trim().length > criteriaTextMax) {
    messages.push(`${where}criteria_text must be shorter than or equal to ${criteriaTextMax} characters`)
  }
  if (typeof item.weight !== 'number' || item.weight < weightMin || item.weight > weightMax) {
    messages.push(`${where}weight must not be less than ${weightMin} and not greater than ${weightMax}`)
  }
  if (item.max_score !== undefined) {
    if (!Number.isInteger(item.max_score) || item.max_score < maxScoreMin || item.max_score > maxScoreMax) {
      messages.push(`${where}max_score must be an integer between ${maxScoreMin} and ${maxScoreMax}`)
    }
  }
  return messages
}

function planMessages(body: Partial<PlanBody>) {
  const messages: string[] = []
  if (typeof body.plan_name !== 'string' || body.plan_name.trim().length === 0) {
    messages.push('plan_name should not be empty')
  } else if (body.plan_name.trim().length > planNameMax) {
    messages.push(`plan_name must be shorter than or equal to ${planNameMax} characters`)
  }
  if (body.description !== undefined && typeof body.description !== 'string') messages.push('description must be a string')
  if (body.department_id !== undefined) {
    if (!Number.isInteger(body.department_id) || !findDepartment(body.department_id)) {
      messages.push('department_id must reference an existing department')
    }
  }
  const dates = [
    ['period_start', body.period_start],
    ['period_end', body.period_end],
    ['submission_start', body.submission_start],
    ['submission_end', body.submission_end],
  ] as const
  let datesValid = true
  for (const [key, value] of dates) {
    if (typeof value !== 'string' || !datePattern.test(value)) {
      messages.push(`${key} must be a valid ISO 8601 date string`)
      datesValid = false
    }
  }
  if (datesValid) {
    if ((body.period_end ?? '') < (body.period_start ?? '')) messages.push('period_end must not be before period_start')
    if ((body.submission_end ?? '') < (body.submission_start ?? '')) messages.push('submission_end must not be before submission_start')
  }
  const criteria: unknown = body.criteria
  if (!Array.isArray(criteria) || criteria.length < 1) {
    messages.push('criteria must contain at least 1 elements')
    return messages
  }
  const items = criteria as (Partial<CriterionBody> | null)[]
  items.forEach((item, index) => messages.push(...criterionMessages(item, index)))
  const total = items.reduce((sum, item) => sum + (typeof item?.weight === 'number' ? item.weight : 0), 0)
  if (Math.abs(total - totalWeight) > 0.001) messages.push(`Criteria weights must total ${totalWeight}`)
  return messages
}

function buildCriteria(items: readonly CriterionBody[]): StoredCriterion[] {
  let id = Math.max(0, ...plans.flatMap((plan) => plan.criteria.map((criterion) => criterion.criteria_id))) + 1
  return items.map((item, index) => {
    const text = item.criteria_text.trim()
    return {
      criteria_id: id++,
      category_id: item.category_id,
      text: bi(text, text),
      weight: item.weight,
      max_score: item.max_score ?? defaultMaxScore,
      display_order: item.display_order ?? index,
    }
  })
}

function planFields(body: Partial<PlanBody>) {
  const name = (body.plan_name ?? '').trim()
  const description = (body.description ?? '').trim()
  return {
    name: bi(name, name),
    description: description ? bi(description, description) : null,
    department_id: body.department_id ?? null,
    period_start: body.period_start ?? '',
    period_end: body.period_end ?? '',
    submission_start: body.submission_start ?? '',
    submission_end: body.submission_end ?? '',
    criteria: buildCriteria(body.criteria ?? []),
  }
}

function createPendingReviews(plan: StoredPlan) {
  let id = Math.max(0, ...reviews.map((review) => review.review_id)) + 1
  for (const person of mockPeople) {
    if (!person.status) continue
    const inScope = plan.department_id === null ? person.role !== 'hr_admin' : person.department_id === plan.department_id
    if (!inScope) continue
    if (reviews.some((review) => review.plan_id === plan.plan_id && review.reviewed_user_id === person.user_id)) continue
    reviews.push({
      review_id: id++,
      plan_id: plan.plan_id,
      reviewed_user_id: person.user_id,
      reviewed_by: null,
      status: 'pending',
      total_score: null,
      final_percentage: null,
      comment: null,
      submitted_at: null,
      scores: [],
      created_at: new Date().toISOString(),
    })
  }
}

function submitMessages(body: Partial<SubmitReviewBody>, plan: StoredPlan) {
  const messages: string[] = []
  if (body.reviewer_comment !== undefined && typeof body.reviewer_comment !== 'string') {
    messages.push('reviewer_comment must be a string')
  }
  const scores: unknown = body.scores
  if (!Array.isArray(scores) || scores.length < 1) {
    messages.push('scores must contain at least 1 elements')
    return messages
  }
  const seen = new Set<number>()
  for (const raw of scores as (Partial<ScoreBody> | null)[]) {
    if (!raw) {
      messages.push('scores must contain objects')
      continue
    }
    const criterion = plan.criteria.find((item) => item.criteria_id === raw.criteria_id)
    if (!criterion) {
      messages.push(`criteria_id ${String(raw.criteria_id)} does not belong to this plan`)
      continue
    }
    if (seen.has(criterion.criteria_id)) messages.push(`criteria_id ${criterion.criteria_id} is scored more than once`)
    seen.add(criterion.criteria_id)
    if (typeof raw.score !== 'number' || !Number.isInteger(raw.score) || raw.score < 1 || raw.score > criterion.max_score) {
      messages.push(`score for criteria_id ${criterion.criteria_id} must be between 1 and ${criterion.max_score}`)
    }
    if (raw.note !== undefined) {
      if (typeof raw.note !== 'string') messages.push('note must be a string')
      else if (raw.note.trim().length > scoreNoteMax) messages.push(`note must be shorter than or equal to ${scoreNoteMax} characters`)
    }
  }
  if (plan.criteria.some((criterion) => !seen.has(criterion.criteria_id))) messages.push('Every criterion must be scored')
  return messages
}

export const handlers = [
  http.get(api('/performance/categories'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const items = categories
      .filter((item) => item.is_active)
      .sort((a, b) => a.category_id - b.category_id)
      .map(toCategory)
    return ok(paginate(items, request))
  }),

  http.post(api('/performance/categories'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const body = await readJson<CategoryBody>(request)
    const messages = categoryMessages(body, false)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    const name = (body.category_name ?? '').trim()
    const description = (body.description ?? '').trim()
    const created: StoredCategory = {
      category_id: Math.max(0, ...categories.map((item) => item.category_id)) + 1,
      name: bi(name, name),
      description: description ? bi(description, description) : null,
      is_active: true,
      created_at: new Date().toISOString(),
    }
    categories.push(created)
    return ok(toCategory(created), 201)
  }),

  http.put(api('/performance/categories/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = categories.find((entry) => entry.category_id === id)
    if (!item) return categoryNotFound(id)
    const body = await readJson<CategoryBody>(request)
    const messages = categoryMessages(body, true)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    if (body.category_name !== undefined) {
      const name = body.category_name.trim()
      item.name = bi(name, name)
    }
    if (body.description !== undefined) {
      const description = body.description.trim()
      item.description = description ? bi(description, description) : null
    }
    return ok(toCategory(item))
  }),

  http.delete(api('/performance/categories/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = categories.find((entry) => entry.category_id === id)
    if (!item) return categoryNotFound(id)
    if (!item.is_active) return fail(400, `Criteria category #${id} is already inactive`, pathOf(request))
    item.is_active = false
    return ok({ message: `Criteria category #${id} has been deactivated` })
  }),

  http.get(api('/performance/plans'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin', 'manager'])
    if (account instanceof Response) return account
    const items = plans
      .slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(toPlanSummary)
    return ok(paginate(items, request))
  }),

  http.get(api('/performance/plans/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin', 'manager'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const plan = plans.find((entry) => entry.plan_id === id)
    if (!plan) return planNotFound(id)
    return ok(toPlan(plan))
  }),

  http.post(api('/performance/plans'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const body = await readJson<PlanBody>(request)
    const messages = planMessages(body)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    const created: StoredPlan = {
      plan_id: Math.max(0, ...plans.map((item) => item.plan_id)) + 1,
      created_by: account.user_id,
      status: 'draft',
      created_at: new Date().toISOString(),
      ...planFields(body),
    }
    plans.push(created)
    return ok(toPlan(created), 201)
  }),

  http.put(api('/performance/plans/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const plan = plans.find((entry) => entry.plan_id === id)
    if (!plan) return planNotFound(id)
    if (plan.status !== 'draft') return fail(400, `Only a draft plan can be edited. This plan is ${plan.status}.`, pathOf(request))
    const body = await readJson<PlanBody>(request)
    const messages = planMessages(body)
    if (messages.length > 0) return fail(400, messages, pathOf(request))
    Object.assign(plan, planFields(body))
    return ok(toPlan(plan))
  }),

  http.delete(api('/performance/plans/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const index = plans.findIndex((entry) => entry.plan_id === id)
    const plan = plans[index]
    if (!plan) return planNotFound(id)
    if (plan.status !== 'draft') return fail(400, `Only a draft plan can be deleted. This plan is ${plan.status} and is now a record.`, pathOf(request))
    plans.splice(index, 1)
    return ok({ message: `Evaluation plan #${id} has been deleted` })
  }),

  http.patch(api('/performance/plans/:id/activate'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const plan = plans.find((entry) => entry.plan_id === id)
    if (!plan) return planNotFound(id)
    if (plan.status !== 'draft') return fail(400, `Only a draft plan can be activated. This plan is already ${plan.status}.`, pathOf(request))
    plan.status = 'active'
    createPendingReviews(plan)
    return ok(toPlan(plan))
  }),

  http.patch(api('/performance/plans/:id/close'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const plan = plans.find((entry) => entry.plan_id === id)
    if (!plan) return planNotFound(id)
    if (plan.status !== 'active') return fail(400, `Only an active plan can be closed. This plan is ${plan.status}.`, pathOf(request))
    plan.status = 'closed'
    return ok(toPlan(plan))
  }),

  http.get(api('/performance/reviews/pending'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin', 'manager'])
    if (account instanceof Response) return account
    const items = reviews
      .filter((review) => review.status === 'pending' && canSubmit(account, review))
      .filter((review) => plans.some((plan) => plan.plan_id === review.plan_id && plan.status === 'active'))
      .sort((a, b) => a.review_id - b.review_id)
      .map(toPendingReview)
    return ok(items)
  }),

  http.get(api('/performance/reviews/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const items = reviews
      .filter((review) => review.reviewed_user_id === account.user_id && review.status === 'submitted')
      .sort((a, b) => (b.submitted_at ?? '').localeCompare(a.submitted_at ?? ''))
      .map(toOwnReview)
    return ok(items)
  }),

  http.get(api('/performance/reviews/employee/:userId'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin', 'manager'])
    if (account instanceof Response) return account
    const userId = Number(params.userId)
    if (!findPerson(userId)) return fail(404, `User with ID ${userId} not found`, pathOf(request))
    const items = reviews
      .filter((review) => review.reviewed_user_id === userId && review.status === 'submitted' && canSee(account, review))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(toReviewSummary)
    return ok(items)
  }),

  http.get(api('/performance/reviews/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const review = reviews.find((entry) => entry.review_id === id)
    if (!review) return reviewNotFound(id)
    if (!canSee(account, review)) return forbidden(pathOf(request))
    return ok(toReview(review))
  }),

  http.put(api('/performance/reviews/:id/submit'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin', 'manager'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const path = pathOf(request)
    const review = reviews.find((entry) => entry.review_id === id)
    if (!review) return reviewNotFound(id)
    if (!canSubmit(account, review)) return forbidden(path)
    if (review.status !== 'pending') return fail(400, 'This review has already been submitted. Ask HR to reopen it if a score needs changing.', path)
    const plan = plans.find((entry) => entry.plan_id === review.plan_id)
    if (!plan || plan.status !== 'active') return fail(400, 'The evaluation plan is not active', path)
    const today = todayIso()
    if (today < plan.submission_start || today > plan.submission_end) {
      return fail(400, 'Today is outside the plan submission window', path)
    }
    const body = await readJson<SubmitReviewBody>(request)
    const messages = submitMessages(body, plan)
    if (messages.length > 0) return fail(400, messages, path)
    const given = (body.scores ?? []).map((item) => {
      const note = typeof item.note === 'string' ? item.note.trim() : ''
      return { criteria_id: item.criteria_id, score: item.score, note: note ? bi(note, note) : null }
    })
    const comment = (body.reviewer_comment ?? '').trim()
    review.scores = given
    review.total_score = given.reduce((sum, item) => sum + item.score, 0)
    review.final_percentage = percentOf(plan.criteria, given)
    review.comment = comment ? bi(comment, comment) : null
    review.reviewed_by = account.user_id
    review.status = 'submitted'
    review.submitted_at = new Date().toISOString()
    return ok(toReview(review))
  }),

  http.patch(api('/performance/reviews/:id/reopen'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const review = reviews.find((entry) => entry.review_id === id)
    if (!review) return reviewNotFound(id)
    if (review.status !== 'submitted') return fail(400, 'This review has not been submitted, so there is nothing to reopen', pathOf(request))
    review.status = 'pending'
    review.submitted_at = null
    review.total_score = null
    review.final_percentage = null
    review.reviewed_by = null
    return ok(toReview(review))
  }),
]
