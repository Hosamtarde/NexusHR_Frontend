import { useMemo } from 'react'
import type { PersonRef } from '@/components/shared/Person'
import { useOrgList } from '@/features/org-chart/hooks'
import type { OrgListRow } from '@/features/org-chart/types'
import type { Role } from '@/types/auth'
import { subtreeOf } from './utils'

const params = { page: 1, limit: 100 }

export function assignableRows(rows: readonly OrgListRow[], role: Role | null, userId: number) {
  if (role === 'hr_admin') return [...rows]
  if (role !== 'manager') return []
  const team = subtreeOf(rows, userId)
  return rows.filter((row) => team.has(row.user_id))
}

export function useTaskPeople() {
  const query = useOrgList(params)
  const rows = useMemo(() => query.data?.data ?? [], [query.data])
  const byId = useMemo(() => new Map(rows.map((row) => [row.user_id, row])), [rows])

  const nameOf = (userId: number) => byId.get(userId)?.name ?? ''

  const positionOf = (userId: number) => byId.get(userId)?.position ?? null

  const refOf = (userId: number): PersonRef => ({ userId, name: nameOf(userId) })

  return {
    rows,
    isPending: query.isPending,
    isError: query.isError,
    refetch: query.refetch,
    nameOf,
    positionOf,
    refOf,
  }
}
