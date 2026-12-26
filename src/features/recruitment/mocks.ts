import { http, HttpResponse } from 'msw'
import { getLang } from '@/i18n/runtime'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import {
  applicantNameMax,
  applicantPhoneMax,
  applyLimitPerHour,
  appliedPositionMax,
  cvMaxMb,
  nextStatuses,
  recruitmentStatuses,
  type Application,
  type RecruitmentStatus,
  type ScheduleInterviewBody,
  type UpdateApplicationStatusBody,
} from './types'

interface Bi {
  ar: string
  en: string
}

interface StoredApplication {
  application_id: number
  name: Bi
  email: string
  phone_number: string | null
  cv_file: string
  position: Bi
  status: RecruitmentStatus
  interview_at: string | null
  meeting_url: string | null
  reminder_sent_at: string | null
  submission_date: string
}

type Seed = [
  id: number,
  nameAr: string,
  nameEn: string,
  email: string,
  phone: string | null,
  job: number,
  status: RecruitmentStatus,
  submitted: string,
  interview?: string,
]

const bi = (ar: string, en: string): Bi => ({ ar, en })

const jobs: Bi[] = [
  bi('مطوّر واجهات', 'Frontend Developer'),
  bi('مطوّر خلفيات', 'Backend Developer'),
  bi('محاسب أول', 'Senior Accountant'),
  bi('مندوب مبيعات', 'Sales Representative'),
  bi('موظف خدمة عملاء', 'Customer Service Agent'),
  bi('مسؤول أنظمة', 'Systems Administrator'),
  bi('مصمم واجهات', 'UI Designer'),
]

const jobOf = (number: number): Bi => jobs[number - 1] ?? jobs[0]!

const pad = (value: number) => String(value).padStart(2, '0')

const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const addDays = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

const seedToday = '2026-11-12'

const shift = Math.round(
  (new Date(`${isoOf(new Date())}T00:00:00`).getTime() - new Date(`${seedToday}T00:00:00`).getTime()) / 86400000,
)

const shifted = (value: string) => `${addDays(value.slice(0, 10), shift)}${value.slice(10)}`

const shiftedLocal = (value: string) => new Date(shifted(value)).toISOString()

const meetingOf = (id: number) => `https://meet.jit.si/nexushr-interview-${id}`

const seeds: Seed[] = [
  [16, 'سلمى أبو شرخ', 'Salma Abu Sharekh', 'salma.sh@gmail.com', '0598123456', 1, 'pending', '2026-11-12T07:15:00Z'],
  [15, 'عبد الرحمن الشلالدة', 'Abdulrahman Al-Shalalda', 'abd.shalaldeh@gmail.com', '0569876543', 2, 'pending', '2026-11-11T21:40:00Z'],
  [14, 'تسنيم الطيطي', 'Tasneem Al-Titi', 'tasneem.t@outlook.com', null, 5, 'pending', '2026-11-11T09:05:00Z'],
  [13, 'معتز الزرو', 'Motaz Al-Zaro', 'motaz.zro@gmail.com', '0597001122', 2, 'shortlisted', '2026-11-08T11:20:00Z'],
  [12, 'ملك الصالحي', 'Malak Al-Salhi', 'malak.salhi@gmail.com', '0599334455', 3, 'interview_scheduled', '2026-11-04T10:00:00Z', '2026-11-12T13:00:00'],
  [11, 'أنس الحروب', 'Anas Al-Haroub', 'anas.harroub@yahoo.com', '0568445566', 1, 'interview_scheduled', '2026-11-03T14:30:00Z', '2026-11-16T10:30:00'],
  [10, 'هديل عمرو', 'Hadeel Amro', 'hadeel.amro@gmail.com', '0595667788', 3, 'interview_scheduled', '2026-11-02T08:45:00Z', '2026-11-12T15:30:00'],
  [9, 'مصطفى الجعبة', 'Mustafa Al-Jaba', 'mustafa.j@gmail.com', '0597889900', 4, 'accepted', '2026-10-21T09:10:00Z', '2026-10-28T11:00:00'],
  [8, 'رهف السلايمة', 'Rahaf Al-Salaymeh', 'rahaf.s@gmail.com', null, 5, 'rejected', '2026-10-19T12:00:00Z'],
  [7, 'بلال المحاريق', 'Bilal Al-Maharyeq', 'bilal.mh@gmail.com', '0599112233', 2, 'rejected', '2026-10-15T15:30:00Z', '2026-10-22T09:00:00'],
  [6, 'ديما أبو حديد', 'Dima Abu Hadid', 'dima.ah@gmail.com', '0566223344', 7, 'pending', '2026-10-30T10:00:00Z'],
  [5, 'كريم الفاخوري', 'Karim Al-Fakhouri', 'karim.f@gmail.com', '0598334455', 4, 'shortlisted', '2026-10-27T09:00:00Z'],
  [4, 'شهد النمورة', 'Shahd Al-Namoura', 'shahd.n@gmail.com', '0597445566', 3, 'rejected', '2026-10-10T08:00:00Z'],
  [3, 'حمزة الرجوب', 'Hamza Al-Rajoub', 'hamza.r@gmail.com', '0569556677', 6, 'accepted', '2026-09-25T08:00:00Z', '2026-10-02T12:00:00'],
]

const store: StoredApplication[] = seeds.map(
  ([id, nameAr, nameEn, email, phone, job, status, submitted, interview]) => ({
    application_id: id,
    name: bi(nameAr, nameEn),
    email,
    phone_number: phone,
    cv_file: `${id}-cv.pdf`,
    position: jobOf(job),
    status,
    interview_at: interview ? shiftedLocal(interview) : null,
    meeting_url: interview ? meetingOf(id) : null,
    reminder_sent_at: null,
    submission_date: shifted(submitted),
  }),
)

const sentAt: number[] = []

const hour = 3600000

const pathOf = (request: Request) => new URL(request.url).pathname

const emailPattern = /^\S+@\S+\.\S+$/

function toResponse(item: StoredApplication): Application {
  const lang = getLang()
  return {
    application_id: item.application_id,
    applicant_name: item.name[lang],
    email: item.email,
    phone_number: item.phone_number,
    cv_file: item.cv_file,
    applied_position: item.position[lang],
    application_status: item.status,
    interview_at: item.interview_at,
    meeting_url: item.meeting_url,
    reminder_sent_at: item.reminder_sent_at,
    submission_date: item.submission_date,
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

const notFound = (id: number) => fail(404, `Application #${id} not found`, `/recruitment/${id}`)

const fieldText = (form: FormData, key: string) => {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function pdfOf(id: number) {
  const content = `BT /F1 20 Tf 24 100 Td (CV - Application ${id}) Tj ET`
  return [
    '%PDF-1.4',
    '1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj',
    '2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj',
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj',
    `4 0 obj<</Length ${content.length}>>stream`,
    content,
    'endstream endobj',
    '5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj',
    'trailer<</Root 1 0 R/Size 6>>',
    '%%EOF',
  ].join('\n')
}

export const handlers = [
  http.post(api('/recruitment/apply'), async ({ request }) => {
    await latency()
    const path = pathOf(request)
    const now = Date.now()
    const recent = sentAt.filter((time) => now - time < hour)
    if (recent.length >= applyLimitPerHour) return fail(429, 'ThrottlerException: Too Many Requests', path)
    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return fail(400, 'Malformed multipart body', path)
    }
    const name = fieldText(form, 'applicant_name')
    const email = fieldText(form, 'email')
    const phone = fieldText(form, 'phone_number')
    const position = fieldText(form, 'applied_position')
    const file = form.get('cv_file')
    const messages: string[] = []
    if (!name) messages.push('applicant_name should not be empty')
    else if (name.length > applicantNameMax) messages.push(`applicant_name must be shorter than or equal to ${applicantNameMax} characters`)
    if (!emailPattern.test(email)) messages.push('email must be an email')
    if (phone.length > applicantPhoneMax) messages.push(`phone_number must be shorter than or equal to ${applicantPhoneMax} characters`)
    if (!position) messages.push('applied_position should not be empty')
    else if (position.length > appliedPositionMax) messages.push(`applied_position must be shorter than or equal to ${appliedPositionMax} characters`)
    if (messages.length === 0) {
      if (!(file instanceof File)) return fail(400, 'CV file is required', path)
      if (!file.name.toLowerCase().endsWith('.pdf')) return fail(400, 'Only PDF files are allowed', path)
    }
    if (file instanceof File && file.size > cvMaxMb * 1024 * 1024) messages.push(`File too large. Maximum size is ${cvMaxMb}MB`)
    if (messages.length > 0) return fail(400, messages, path)
    sentAt.splice(0, sentAt.length, ...recent, now)
    const id = Math.max(0, ...store.map((item) => item.application_id)) + 1
    const created: StoredApplication = {
      application_id: id,
      name: bi(name, name),
      email,
      phone_number: phone || null,
      cv_file: `${id}-cv.pdf`,
      position: bi(position, position),
      status: 'pending',
      interview_at: null,
      meeting_url: null,
      reminder_sent_at: null,
      submission_date: new Date().toISOString(),
    }
    store.push(created)
    return ok(toResponse(created), 201)
  }),

  http.get(api('/recruitment'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const items = store
      .slice()
      .sort((a, b) => b.submission_date.localeCompare(a.submission_date))
      .map(toResponse)
    return ok(paginate(items, request))
  }),

  http.get(api('/recruitment/:id/cv'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    if (!store.some((entry) => entry.application_id === id)) return notFound(id)
    return new HttpResponse(new Blob([pdfOf(id)], { type: 'application/pdf' }), {
      headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="cv-${id}.pdf"` },
    })
  }),

  http.get(api('/recruitment/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const item = store.find((entry) => entry.application_id === id)
    if (!item) return notFound(id)
    return ok(toResponse(item))
  }),

  http.put(api('/recruitment/:id/status'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const path = pathOf(request)
    const item = store.find((entry) => entry.application_id === id)
    if (!item) return notFound(id)
    const body = await readJson<UpdateApplicationStatusBody>(request)
    const status = recruitmentStatuses.find((entry) => entry === body.status)
    if (!status) {
      return fail(400, `status must be one of the following values: ${recruitmentStatuses.join(', ')}`, path)
    }
    if (status === 'interview_scheduled') return fail(400, 'Use the interview scheduling endpoint to move an application to interview_scheduled.', path)
    if (!nextStatuses[item.status].includes(status)) {
      const allowed = nextStatuses[item.status]
      const message =
        allowed.length === 0
          ? `This application is already ${item.status} and cannot change again.`
          : `An application that is ${item.status} can only move to: ${allowed.join(', ')}.`
      return fail(400, message, path)
    }
    item.status = status
    return ok(toResponse(item))
  }),

  http.put(api('/recruitment/:id/interview'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const path = pathOf(request)
    const item = store.find((entry) => entry.application_id === id)
    if (!item) return notFound(id)
    const body = await readJson<ScheduleInterviewBody>(request)
    const time = typeof body.interview_at === 'string' ? new Date(body.interview_at).getTime() : Number.NaN
    if (Number.isNaN(time)) return fail(400, 'interview_at must be a valid ISO 8601 date string', path)
    if (item.status !== 'shortlisted' && item.status !== 'interview_scheduled') {
      return fail(400, `An application that is ${item.status} cannot be scheduled for an interview.`, path)
    }
    if (time <= Date.now()) return fail(400, 'The interview time must be in the future', path)
    item.interview_at = new Date(time).toISOString()
    item.meeting_url ??= meetingOf(item.application_id)
    item.reminder_sent_at = null
    item.status = 'interview_scheduled'
    return ok(toResponse(item))
  }),

  http.delete(api('/recruitment/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const index = store.findIndex((entry) => entry.application_id === id)
    if (index < 0) return notFound(id)
    store.splice(index, 1)
    return ok({ message: `Application #${id} deleted successfully` })
  }),
]
