import type { User } from '@/types/users'
import { findPerson } from './people'

export function findUser(id: number): User | null {
  const person = findPerson(id)
  if (!person) return null
  return {
    user_id: person.user_id,
    first_name: person.first_name,
    last_name: person.last_name,
    email: person.email,
    role: person.role,
    phone_number: null,
    profile_image: person.profile_image,
    status: person.status,
    created_at: `${person.hire_date}T08:00:00.000Z`,
  }
}

export function getUser(id: number): User {
  const user = findUser(id)
  if (!user) throw new Error(`Unknown mock user ${id}`)
  return user
}
