import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { meQueryKey } from '@/app/auth'
import { accountApi } from './api'
import type { ChangePasswordRequest, UpdateProfileRequest } from './types'

export const profileKey = ['account', 'profile'] as const

export function useProfile() {
  return useQuery({
    queryKey: profileKey,
    queryFn: accountApi.me,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateProfileRequest) => accountApi.updateProfile(body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: profileKey }),
        queryClient.invalidateQueries({ queryKey: meQueryKey }),
        queryClient.invalidateQueries({ queryKey: ['employees'] }),
      ]),
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: ChangePasswordRequest) => accountApi.changePassword(body),
  })
}