import { http } from 'msw'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import { authenticate } from '@/mocks/session'
import { findPerson, mockPeople } from '@/mocks/people'
import { getUser } from '@/mocks/users'
import { lateAfter, type AttendanceEntry, type AttendanceRecord, type AttendanceStatus } from './types'

const pad = (value: number) => String(value).padStart(2, '0')
const isoOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const timeOf = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
const at = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}:00`
const pathOf = (request: Request) => new URL(request.url).pathname

function addDays(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

function isWeekend(iso: string) {
  const day = new Date(`${iso}T00:00:00`).getDay()
  return day === 5 || day === 6
}

function seeded(seed: number) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

function seconds(time: string) {
  const [h = 0, m = 0, s = 0] = time.split(':').map(Number)
  return h * 3600 + m * 60 + s
}

function hoursBetween(from: string, to: string) {
  return Math.max(0, Math.round(((seconds(to) - seconds(from)) / 3600) * 100) / 100)
}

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

function build() {
  const result: AttendanceRecord[] = []
  const today = isoOf(new Date())
  const people = mockPeople.filter((person) => String(person.status) !== 'inactive')
  let id = 1
  for (let offset = 75; offset >= 0; offset--) {
    const date = addDays(today, -offset)
    if (offset > 0 && isWeekend(date)) continue
    for (const person of people) {
      const random = seeded(person.user_id * 7919 + offset * 104729)
      let status: AttendanceStatus
      let checkIn: string | null = null
      let checkOut: string | null = null
      if (offset === 0) {
        if (person.today === 'on_leave') {
          status = 'on_leave'
        } else if (person.today === 'late') {
          status = 'late'
          checkIn = at(8, 20 + Math.floor(random() * 30))
        } else if (person.today === 'present') {
          status = 'present'
          checkIn = at(7, 40 + Math.floor(random() * 19))
        } else {
          continue
        }
      } else {
        const roll = random()
        status = roll < 0.8 ? 'present' : roll < 0.9 ? 'late' : roll < 0.95 ? 'on_leave' : 'absent'
        if (status === 'present') checkIn = at(7, 35 + Math.floor(random() * 24))
        if (status === 'late') checkIn = at(8, 16 + Math.floor(random() * 40))
        if (checkIn) checkOut = at(15 + Math.floor(random() * 2), Math.floor(random() * 59))
      }
      result.push({
        attendance_id: id++,
        user_id: person.user_id,
        check_in_time: checkIn,
        check_out_time: checkOut,
        working_hours: checkIn && checkOut ? hoursBetween(checkIn, checkOut) : null,
        attendance_status: status,
        attendance_date: date,
      })
    }
  }
  return result
}

const records = build()

const toEntry = (record: AttendanceRecord): AttendanceEntry => ({ ...record, user: getUser(record.user_id) })

let nextId = records.length + 1

const byNewest = (a: AttendanceRecord, b: AttendanceRecord) =>
  b.attendance_date.localeCompare(a.attendance_date) || a.user_id - b.user_id

const todayOf = (userId: number, date: string) =>
  records.find((record) => record.user_id === userId && record.attendance_date === date)

export const handlers = [
  http.post(api('/attendance/check-in'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const now = new Date()
    const date = isoOf(now)
    if (todayOf(account.user_id, date)) return fail(400, 'You have already checked in today', pathOf(request))
    const time = timeOf(now)
    const record: AttendanceRecord = {
      attendance_id: nextId++,
      user_id: account.user_id,
      check_in_time: time,
      check_out_time: null,
      working_hours: null,
      attendance_status: time > `${lateAfter}:00` ? 'late' : 'present',
      attendance_date: date,
    }
    records.push(record)
    const person = findPerson(account.user_id)
    if (person) person.today = record.attendance_status
    return ok(record, 201)
  }),

  http.post(api('/attendance/check-out'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const now = new Date()
    const record = todayOf(account.user_id, isoOf(now))
    if (!record || !record.check_in_time) return fail(400, 'You have not checked in today', pathOf(request))
    if (record.check_out_time) return fail(400, 'You have already checked out today', pathOf(request))
    const time = timeOf(now)
    record.check_out_time = time
    record.working_hours = hoursBetween(record.check_in_time, time)
    return ok(record, 201)
  }),

  http.get(api('/attendance'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['manager', 'hr_admin'])
    if (account instanceof Response) return account
    const scope = account.role === 'hr_admin' ? null : subtreeIds(account.user_id)
    const rows = records.filter((record) => !scope || scope.has(record.user_id)).sort(byNewest).map(toEntry)
    return ok(paginate(rows, request))
  }),

  http.get(api('/attendance/employee/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const allowed = account.role === 'hr_admin' || id === account.user_id || (account.role === 'manager' && subtreeIds(account.user_id).has(id))
    if (!allowed) {
      return fail(403, 'You do not have access to this attendance record', pathOf(request))
    }
    const rows = records.filter((record) => record.user_id === id).sort(byNewest).map(toEntry)
    return ok(paginate(rows, request))
  }),
]
