import { http } from 'msw'
import { directReportsOf, findDepartment, findPerson, mockPeople, type MockPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok, paginate } from '@/mocks/utils'
import { orgDepth, type ChangeManagerBody, type OrgCircle, type OrgListRow, type OrgNode, type OrgPerson } from './types'

const pathOf = (request: Request) => new URL(request.url).pathname

const fullName = (person: MockPerson) => `${person.first_name} ${person.last_name}`

const departmentName = (person: MockPerson) => findDepartment(person.department_id)?.department_name ?? null

const activePeople = () => mockPeople.filter((person) => person.status)

const findActive = (id: number) => {
  const person = findPerson(id)
  return person && person.status ? person : undefined
}

const toPerson = (person: MockPerson): OrgPerson => ({
  user_id: person.user_id,
  name: fullName(person),
  role: person.role,
  position: person.position,
  department_name: departmentName(person),
})

const toNode = (person: MockPerson, depth: number): OrgNode => ({
  ...toPerson(person),
  directReports: directReportsOf(person.user_id).length,
  children: depth < orgDepth ? directReportsOf(person.user_id).map((kid) => toNode(kid, depth + 1)) : [],
})

const toRow = (person: MockPerson): OrgListRow => ({
  user_id: person.user_id,
  name: fullName(person),
  role: person.role,
  position: person.position,
  department_name: departmentName(person),
  reports_to: person.reports_to,
  manager_name: person.reports_to === null ? null : (() => {
    const manager = findPerson(person.reports_to)
    return manager ? fullName(manager) : null
  })(),
  direct_reports: directReportsOf(person.user_id).length,
})

const chainOf = (person: MockPerson) => {
  const chain: MockPerson[] = []
  let cursor = person.reports_to === null ? undefined : findActive(person.reports_to)
  while (cursor && cursor.user_id !== person.user_id && !chain.includes(cursor)) {
    chain.unshift(cursor)
    cursor = cursor.reports_to === null ? undefined : findActive(cursor.reports_to)
  }
  return chain
}

const createsCycle = (userId: number, managerId: number) => {
  const seen = new Set<number>()
  let cursor: number | null = managerId
  while (cursor !== null) {
    if (cursor === userId) return true
    if (seen.has(cursor)) return false
    seen.add(cursor)
    cursor = findPerson(cursor)?.reports_to ?? null
  }
  return false
}

export const handlers = [
  http.get(api('/org-chart/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const person = findActive(account.user_id)
    if (!person) return fail(404, `User with ID ${account.user_id} not found`, pathOf(request))
    const manager = person.reports_to === null ? undefined : findActive(person.reports_to)
    const peers =
      person.reports_to === null ? [] : directReportsOf(person.reports_to).filter((item) => item.user_id !== person.user_id)
    const circle: OrgCircle = {
      self: toPerson(person),
      manager: manager ? toPerson(manager) : null,
      peers: peers.map(toPerson),
      directReports: directReportsOf(person.user_id).map(toPerson),
      chain: chainOf(person).map(toPerson),
    }
    return ok(circle)
  }),

  http.get(api('/org-chart/list'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const params = new URL(request.url).searchParams
    const q = (params.get('q') ?? '').trim().toLowerCase()
    const errors: string[] = []
    if (q.length > 100) errors.push('q must be shorter than or equal to 100 characters')
    const limit = params.get('limit')
    if (limit !== null && Number(limit) > 100) errors.push('limit must not be greater than 100')
    if (errors.length > 0) return fail(400, errors, pathOf(request))
    const departmentId = params.get('departmentId')
    const managerId = params.get('managerId')
    const rows = activePeople()
      .filter((person) => q === '' || `${fullName(person)} ${person.position}`.toLowerCase().includes(q))
      .filter((person) => departmentId === null || String(person.department_id) === departmentId)
      .filter((person) => managerId === null || String(person.reports_to ?? '') === managerId)
      .sort(
        (a, b) =>
          Number(b.reports_to === null) - Number(a.reports_to === null) || a.first_name.localeCompare(b.first_name, 'ar'),
      )
      .map(toRow)
    return ok(paginate(rows, request))
  }),

  http.get(api('/org-chart'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const root = activePeople().find((person) => person.reports_to === null)
    if (!root) return fail(404, 'Org chart root not found', pathOf(request))
    return ok(toNode(root, 0))
  }),

  http.get(api('/org-chart/:userId'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const id = Number(params.userId)
    const person = findActive(id)
    if (!person) return fail(404, `User with ID ${params.userId} not found`, pathOf(request))
    return ok(toNode(person, 0))
  }),

  http.put(api('/org-chart/:userId/manager'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request, ['hr_admin'])
    if (account instanceof Response) return account
    const id = Number(params.userId)
    const person = findActive(id)
    if (!person) return fail(404, `User with ID ${params.userId} not found`, pathOf(request))
    const body = (await request.json()) as Partial<ChangeManagerBody>
    const next = body.managerId
    if (next !== null && (typeof next !== 'number' || !Number.isInteger(next))) {
      return fail(400, ['managerId must be an integer number or null'], pathOf(request))
    }
    if (next === null) {
      const otherRoot = activePeople().some((item) => item.reports_to === null && item.user_id !== id)
      if (otherRoot) return fail(400, 'Only one person can have no manager', pathOf(request))
    } else {
      if (!findActive(next)) return fail(404, `User with ID ${next} not found`, pathOf(request))
      if (createsCycle(id, next)) return fail(400, 'This change would create a cycle in the org chart', pathOf(request))
    }
    person.reports_to = next
    return ok({ message: 'Manager updated' })
  }),
]
