import { useMemo } from 'react'
import { useOrgList } from '@/features/org-chart/hooks'
import { fullName } from '@/lib/format'
import type { User } from '@/types/users'

const params = { page: 1, limit: 100 }

export function usePayrollPeople() {
  const query = useOrgList(params)
  const rows = useMemo(() => query.data?.data ?? [], [query.data])
  const byId = useMemo(() => new Map(rows.map((row) => [row.user_id, row])), [rows])

  const nameOf = (userId: number, user?: User | null) =>
    user ? fullName(user) : (byId.get(userId)?.name ?? '')

  const positionOf = (userId: number) => byId.get(userId)?.position ?? null

  const departmentOf = (userId: number) => byId.get(userId)?.department_name ?? null

  return { rows, isPending: query.isPending, nameOf, positionOf, departmentOf }
}
