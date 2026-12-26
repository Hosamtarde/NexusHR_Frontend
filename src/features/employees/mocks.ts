import { http } from 'msw'
import { findDepartment, findPerson, mockDepartments, mockPeople, type MockPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import type { CreatedEmployee, CreateEmployeeBody, Department, EmployeeRecord, ResetPasswordBody, UpdateEmployeeBody } from './types'

const employmentTypes = ['full_time', 'part_time', 'contract']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/

const phones = new Map<number, string>()

function toEmployee(person: MockPerson): EmployeeRecord {
  return {
    user_id: person.user_id,
    department_id: person.department_id,
    reports_to: person.reports_to,
    position: person.position,
    hire_date: person.hire_date,
    employment_type: person.employment_type,
    basic_salary: person.basic_salary.toFixed(2),
    user: {
      user_id: person.user_id,
      first_name: person.first_name,
      last_name: person.last_name,
      email: person.email,
      role: person.role,
      phone_number: phones.get(person.user_id) ?? null,
      profile_image: person.profile_image,
      status: person.status,
      created_at: `${person.hire_date}T08:00:00.000Z`,
    },
  }
}

function toCreated(person: MockPerson): CreatedEmployee {
  const { user: _user, ...record } = toEmployee(person)
  return { ...record, basic_salary: person.basic_salary }
}

const toDepartment = (item: { department_id: number; department_name: string; manager_id: number }): Department => ({
  department_id: item.department_id,
  department_name: item.department_name,
  manager_id: item.manager_id,
})

function checkText(errors: string[], name: string, value: unknown, max: number, required: boolean) {
  if (value === undefined && !required) return
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${name} should not be empty`)
    return
  }
  if (value.length > max) errors.push(`${name} must be shorter than or equal to ${max} characters`)
}

function checkBody(body: Partial<CreateEmployeeBody>, creating: boolean): string[] {
  const errors: string[] = []
  checkText(errors, 'first_name', body.first_name, 100, creating)
  checkText(errors, 'last_name', body.last_name, 100, creating)
  checkText(errors, 'position', body.position, 100, creating)
  if (creating) {
    if (typeof body.email !== 'string' || !emailPattern.test(body.email)) errors.push('email must be an email')
    if (typeof body.password !== 'string' || body.password.length < 6) {
      errors.push('password must be longer than or equal to 6 characters')
    }
  }
  if (body.phone_number !== undefined && typeof body.phone_number !== 'string') {
    errors.push('phone_number must be a string')
  }
  if (body.department_id !== undefined && !findDepartment(Number(body.department_id))) {
    errors.push(`Department #${body.department_id} does not exist`)
  }
  if (creating || body.hire_date !== undefined) {
    if (typeof body.hire_date !== 'string' || !datePattern.test(body.hire_date)) {
      errors.push('hire_date must be a valid ISO 8601 date string')
    }
  }
  if (creating || body.basic_salary !== undefined) {
    if (typeof body.basic_salary !== 'number' || !Number.isFinite(body.basic_salary) || body.basic_salary < 0) {
      errors.push('basic_salary must not be less than 0')
    }
  }
  if (creating || body.employment_type !== undefined) {
    if (!employmentTypes.includes(String(body.employment_type))) {
      errors.push('employment_type must be one of the following values: full_time, part_time, contract')
    }
  }
  return errors
}

const notFound = (request: Request, id: number) =>
  fail(404, `Employee #${id} not found`, new URL(request.url).pathname)

export const handlers = [
  http.get(api('/employees'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const items = [...mockPeople].sort((a, b) => a.user_id - b.user_id).map(toEmployee)
    return ok(paginate(items, request))
  }),

  http.get(api('/employees/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const person = findPerson(id)
    if (!person) return notFound(request, id)
    return ok(toEmployee(person))
  }),

  http.post(api('/employees'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const body = (await request.json()) as Partial<CreateEmployeeBody>
    const errors = checkBody(body, true)
    if (body.department_id === undefined) errors.push('department_id should not be empty')
    if (errors.length > 0) return fail(400, errors, new URL(request.url).pathname)
    const email = String(body.email).trim().toLowerCase()
    if (mockPeople.some((person) => person.email.toLowerCase() === email)) {
      return fail(409, 'A user with this email already exists', new URL(request.url).pathname)
    }
    const person: MockPerson = {
      user_id: Math.max(0, ...mockPeople.map((item) => item.user_id)) + 1,
      first_name: String(body.first_name).trim(),
      last_name: String(body.last_name).trim(),
      email,
      role: 'employee',
      department_id: Number(body.department_id),
      reports_to: null,
      position: String(body.position).trim(),
      hire_date: String(body.hire_date),
      employment_type: body.employment_type as MockPerson['employment_type'],
      basic_salary: Number(body.basic_salary),
      status: true,
      profile_image: null,
      today: null,
    }
    mockPeople.push(person)
    if (body.phone_number?.trim()) phones.set(person.user_id, body.phone_number.trim())
    return ok(toCreated(person), 201)
  }),

  http.put(api('/employees/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const person = findPerson(id)
    if (!person) return notFound(request, id)
    const body = (await request.json()) as UpdateEmployeeBody
    const errors = checkBody(body, false)
    if (errors.length > 0) return fail(400, errors, new URL(request.url).pathname)
    if (body.first_name !== undefined) person.first_name = body.first_name.trim()
    if (body.last_name !== undefined) person.last_name = body.last_name.trim()
    if (body.position !== undefined) person.position = body.position.trim()
    if (body.department_id !== undefined) person.department_id = Number(body.department_id)
    if (body.hire_date !== undefined) person.hire_date = body.hire_date
    if (body.basic_salary !== undefined) person.basic_salary = body.basic_salary
    if (body.employment_type !== undefined) person.employment_type = body.employment_type
    if (body.phone_number !== undefined) {
      if (body.phone_number.trim()) phones.set(id, body.phone_number.trim())
      else phones.delete(id)
    }
    return ok(toEmployee(person))
  }),

  http.delete(api('/employees/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const person = findPerson(id)
    if (!person) return notFound(request, id)
    if (account.user_id === id) {
      return fail(400, 'You cannot remove your own account', new URL(request.url).pathname)
    }
    person.status = false
    return ok(undefined)
  }),

  http.patch(api('/users/:id/password'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    if (!findPerson(id)) return fail(404, `User #${id} not found`, new URL(request.url).pathname)
    const body = (await request.json()) as Partial<ResetPasswordBody>
    if (typeof body.new_password !== 'string' || body.new_password.length < 8) {
      return fail(400, ['new_password must be at least 8 characters'], new URL(request.url).pathname)
    }
    return ok({ message: 'Password updated successfully' })
  }),

  http.get(api('/departments'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(paginate(mockDepartments.map(toDepartment), request))
  }),
]