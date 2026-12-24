import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { payrollApi } from './api'
import type { GenerateBody, UpdatePayslipBody } from './types'

export const payrollKey = ['payroll'] as const

const params = { page: 1, limit: 100 }

export function usePayslips() {
  return useQuery({
    queryKey: [...payrollKey, 'list', params],
    queryFn: () => payrollApi.list(params),
  })
}

export function useMyPayslips() {
  return useQuery({
    queryKey: [...payrollKey, 'me', params],
    queryFn: () => payrollApi.mine(params),
  })
}

export function usePayslip(id: number, enabled = true) {
  return useQuery({
    queryKey: [...payrollKey, 'one', id],
    queryFn: () => payrollApi.one(id),
    enabled,
  })
}

function useRefresh() {
  const client = useQueryClient()
  return () => {
    void client.invalidateQueries({ queryKey: payrollKey })
    void client.invalidateQueries({ queryKey: ['notifications'] })
  }
}

export function useGeneratePayroll() {
  const client = useQueryClient()
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (body: GenerateBody) => payrollApi.generate(body),
    onSuccess: () => {
      refresh()
      void client.invalidateQueries({ queryKey: ['requests'] })
    },
  })
}

export function useUpdatePayslip() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (input: { id: number; body: UpdatePayslipBody }) => payrollApi.update(input.id, input.body),
    onSuccess: refresh,
  })
}

export function useRemovePayslip() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => payrollApi.remove(id),
    onSuccess: refresh,
  })
}
