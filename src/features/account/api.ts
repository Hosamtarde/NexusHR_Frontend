import { http } from '@/lib/http'
import type { ChangePasswordRequest, UpdateProfileRequest, User } from './types'

export const accountApi = {
  me: () => http.get<User>('/users/me'),
  updateProfile: (body: UpdateProfileRequest) => http.put<User>('/users/me', body),
  changePassword: (body: ChangePasswordRequest) => http.patch<unknown>('/users/me/password', body),
}