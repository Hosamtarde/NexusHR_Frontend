import { http } from 'msw'
import type { EmployeeCard } from '@/components/shared/types'
import { directReportsOf, findDepartment, findPerson } from './people'
import { authenticate } from './session'
import { api, fail, latency, ok } from './utils'

export const handlers = [
  http.get(api('/employees/:id/card'), async ({ request, params }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const path = new URL(request.url).pathname
    const id = Number(params.id)
    if (!Number.isInteger(id) || id <= 0) return fail(400, 'Validation failed (numeric string is expected)', path)
    const person = findPerson(id)
    if (!person || !person.status) return fail(404, `Employee with ID ${id} not found`, path)
    const manager = person.reports_to ? findPerson(person.reports_to) : undefined
    const card: EmployeeCard = {
      userId: person.user_id,
      fullName: `${person.first_name} ${person.last_name}`,
      email: person.email,
      profileImage: person.profile_image,
      position: person.position,
      department: findDepartment(person.department_id)?.department_name ?? null,
      managerName: manager ? `${manager.first_name} ${manager.last_name}` : null,
      directReports: directReportsOf(person.user_id).length,
      todayStatus: person.today,
    }
    return ok(card)
  }),
]
