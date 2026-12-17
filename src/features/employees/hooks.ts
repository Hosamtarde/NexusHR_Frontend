import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { employeesApi } from './api'
import type { CreateEmployeeBody, EmployeesQuery, UpdateEmployeeBody } from './types'

export const employeeKeys = {
  all: ['employees'] as const,
  list: (params: EmployeesQuery) => ['employees', 'list', params] as const,
  detail: (id: number) => ['employees', 'detail', id] as const,
  departments: ['departments'] as const,
}

export function useEmployees(params: EmployeesQuery) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => employeesApi.list(params),
  })
}

export function useEmployee(id: number) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => employeesApi.get(id),
    enabled: Number.isFinite(id),
  })
}

export function useDepartments() {
  return useQuery({
    queryKey: employeeKeys.departments,
    queryFn: () => employeesApi.departments(),
  })
}

export function useCreateEmployee() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateEmployeeBody) => employeesApi.create(body),
    onSuccess: () => client.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export function useUpdateEmployee(id: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateEmployeeBody) => employeesApi.update(id, body),
    onSuccess: () => client.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export function useRemoveEmployee() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => employeesApi.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: employeeKeys.all }),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: { id: number; password: string }) =>
      employeesApi.resetPassword(input.id, { new_password: input.password }),
  })
}