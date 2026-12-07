import { http } from 'msw'
import { toMe, type MockAccount } from '@/mocks/accounts'
import { findPerson } from '@/mocks/people'
import { authenticate } from '@/mocks/session'
import { api, fail, latency, ok } from '@/mocks/utils'
import type { ChangePasswordRequest, UpdateProfileRequest, User } from './types'

const createdAt = '2026-01-01T00:00:00.000Z'

const toUser = (account: MockAccount): User => ({ ...toMe(account), created_at: createdAt })

async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    const body: unknown = await request.json()
    return typeof body === 'object' && body !== null ? (body as Partial<T>) : {}
  } catch {
    return {}
  }
}

function validateProfile(body: Partial<UpdateProfileRequest>) {
  const messages: string[] = []
  const text = (name: keyof UpdateProfileRequest, min: number, max: number) => {
    const value = body[name]
    if (value === undefined) return
    if (typeof value !== 'string') {
      messages.push(`${name} must be a string`)
      return
    }
    if (value.length < min) messages.push(`${name} must be longer than or equal to ${min} characters`)
    if (value.length > max) messages.push(`${name} must be shorter than or equal to ${max} characters`)
  }
  text('first_name', 2, 100)
  text('last_name', 2, 100)
  text('profile_image', 1, 255)
  if (body.phone_number !== undefined && typeof body.phone_number !== 'string') messages.push('phone_number must be a string')
  return messages
}

export const handlers = [
  http.get(api('/users/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    return ok(toUser(account))
  }),

  http.put(api('/users/me'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const body = await readJson<UpdateProfileRequest>(request)
    const messages = validateProfile(body)
    if (messages.length > 0) return fail(400, messages, '/users/me')
    if (body.first_name !== undefined) account.first_name = body.first_name
    if (body.last_name !== undefined) account.last_name = body.last_name
    if (body.phone_number !== undefined) account.phone_number = body.phone_number
    if (body.profile_image !== undefined) account.profile_image = body.profile_image
    const person = findPerson(account.user_id)
    if (person) {
      person.first_name = account.first_name
      person.last_name = account.last_name
      person.profile_image = account.profile_image
    }
    return ok(toUser(account))
  }),

  http.patch(api('/users/me/password'), async ({ request }) => {
    await latency()
    const account = authenticate(request)
    if (account instanceof Response) return account
    const body = await readJson<ChangePasswordRequest>(request)
    const messages: string[] = []
    if (typeof body.current_password !== 'string' || body.current_password.length === 0) {
      messages.push('current_password should not be empty')
    }
    if (typeof body.new_password !== 'string' || body.new_password.length < 8) {
      messages.push('new_password must be longer than or equal to 8 characters')
    }
    if (messages.length > 0) return fail(400, messages, '/users/me/password')
    if (body.current_password !== account.password) return fail(400, 'Current password is incorrect', '/users/me/password')
    account.password = body.new_password!
    return ok({ message: 'Password updated successfully' })
  }),
]