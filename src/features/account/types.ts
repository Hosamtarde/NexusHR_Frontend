import type { ChangePasswordRequest, UpdateProfileRequest, User } from '@/types/users'

export type { ChangePasswordRequest, UpdateProfileRequest, User }

export interface ProfileForm {
  firstName: string
  lastName: string
  phone: string
  image: string
}

export const phonePattern = /^[0-9+\-\s]{7,20}$/

export type ProfileErrors = Partial<Record<'firstName' | 'lastName' | 'phone' | 'image', string>>

export interface PasswordForm {
  current: string
  next: string
  confirm: string
}

export type PasswordErrors = Partial<Record<keyof PasswordForm, string>>