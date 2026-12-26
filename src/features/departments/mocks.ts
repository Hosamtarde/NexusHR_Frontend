import { http } from 'msw'
import { findDepartment, findPerson, mockDepartments, mockPeople, type MockDepartment } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import type { Department, DepartmentBody } from './types'

const toDepartment = (item: MockDepartment): Department => ({
  department_id: item.department_id,
  department_name: item.department_name,
  manager_id: item.manager_id || null,
})

const pathOf = (request: Request) => new URL(request.url).pathname

const notFound = (request: Request, id: number) => fail(404, `Department #${id} not found`, pathOf(request))

function checkBody(body: Partial<DepartmentBody>): string[] {
  const errors: string[] = []
  if (typeof body.department_name !== 'string' || body.department_name.trim() === '') {
    errors.push('Department name is required')
  } else if (body.department_name.length > 100) {
    errors.push('department_name must be shorter than or equal to 100 characters')
  }
  if (body.manager_id !== undefined && body.manager_id !== null) {
    if (!Number.isInteger(body.manager_id) || !findPerson(body.manager_id)) {
      errors.push(`User #${body.manager_id} does not exist`)
    }
  }
  return errors
}

export const handlers = [
  http.get(api('/departments'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(paginate(mockDepartments.map(toDepartment), request))
  }),

  http.get(api('/departments/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.id)
    const department = findDepartment(id)
    if (!department) return notFound(request, id)
    return ok(toDepartment(department))
  }),

  http.post(api('/departments'), async ({ request }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const body = (await request.json()) as Partial<DepartmentBody>
    const errors = checkBody(body)
    if (errors.length > 0) return fail(400, errors, pathOf(request))
    const department: MockDepartment = {
      department_id: Math.max(0, ...mockDepartments.map((item) => item.department_id)) + 1,
      department_name: String(body.department_name).trim(),
      manager_id: body.manager_id ?? 0,
    }
    mockDepartments.push(department)
    return ok(toDepartment(department), 201)
  }),

  http.put(api('/departments/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const department = findDepartment(id)
    if (!department) return notFound(request, id)
    const body = (await request.json()) as Partial<DepartmentBody>
    const errors = checkBody({ ...body, department_name: body.department_name ?? department.department_name })
    if (errors.length > 0) return fail(400, errors, pathOf(request))
    if (body.department_name !== undefined) department.department_name = body.department_name.trim()
    if (body.manager_id !== undefined) department.manager_id = body.manager_id ?? 0
    return ok(toDepartment(department))
  }),

  http.delete(api('/departments/:id'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.id)
    const index = mockDepartments.findIndex((item) => item.department_id === id)
    if (index === -1) return notFound(request, id)
    const members = mockPeople.filter((person) => person.department_id === id).length
    if (members > 0) {
      return fail(409, `Department #${id} still has ${members} employee(s). Move them to another department first.`, pathOf(request))
    }
    mockDepartments.splice(index, 1)
    return ok(undefined)
  }),
]