import { useMemo, useState } from 'react'
import { keepPreviousData, useQuery, type QueryKey } from '@tanstack/react-query'
import type { LoadStatus, SortState } from '@/components/ui'
import type { PageParams, Paginated } from '@/types/common'

export interface FilterDef<T> {
  key: string
  label: string
  allLabel: string
  options: { value: string | number; label: string }[]
  test: (row: T, value: string) => boolean
}

export interface QueryLike<D> {
  data: D | undefined
  isPending: boolean
  isError: boolean
  refetch: () => unknown
}

interface ListOptions<T> {
  search?: (row: T) => string
  filters?: FilterDef<T>[]
  sorters?: Record<string, (a: T, b: T) => number>
  initialSort?: SortState
  limit?: number
}

export const statusOf = (query: Pick<QueryLike<unknown>, 'data' | 'isPending' | 'isError'>): LoadStatus =>
  query.isError && query.data === undefined ? 'error' : query.isPending ? 'loading' : 'ready'

function useRefine<T>(rows: readonly T[], { search, filters = [], sorters = {}, initialSort }: ListOptions<T>) {
  const [q, setQ] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [sort, setSort] = useState<SortState | null>(initialSort ?? null)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let list = rows.filter(
      (row) =>
        (!needle || !search || search(row).toLowerCase().includes(needle)) &&
        filters.every((filter) => !values[filter.key] || filter.test(row, values[filter.key]!)),
    )
    const sorter = sort ? sorters[sort.key] : undefined
    if (sort && sorter) list = list.slice().sort((a, b) => (sort.dir === 'asc' ? sorter(a, b) : sorter(b, a)))
    return list
  }, [rows, q, values, sort, search, filters, sorters])

  const toggleSort = (key: string) =>
    setSort((old) => (old?.key === key ? (old.dir === 'asc' ? { key, dir: 'desc' } : null) : { key, dir: 'asc' }))

  return { q, setQ, values, setValues, sort, toggleSort, filtered, filters }
}

export function useList<T>({ query, limit = 10, ...options }: ListOptions<T> & { query: QueryLike<T[]> }) {
  const all = query.data ?? []
  const refine = useRefine(all, options)
  const [page, setPage] = useState(1)
  const lastPage = Math.max(1, Math.ceil(refine.filtered.length / limit))
  const current = Math.min(page, lastPage)
  return {
    status: statusOf(query),
    retry: () => void query.refetch(),
    q: refine.q,
    setQ: (next: string) => {
      refine.setQ(next)
      setPage(1)
    },
    values: refine.values,
    setValue: (key: string, value: string) => {
      refine.setValues((old) => ({ ...old, [key]: value }))
      setPage(1)
    },
    sort: refine.sort,
    toggleSort: refine.toggleSort,
    page: current,
    setPage,
    limit,
    total: refine.filtered.length,
    all,
    filtered: refine.filtered,
    items: refine.filtered.slice((current - 1) * limit, current * limit),
    filters: refine.filters,
  }
}

interface PagedOptions<T> extends ListOptions<T> {
  queryKey: QueryKey
  fetchPage: (params: Required<PageParams>) => Promise<Paginated<T>>
  enabled?: boolean
}

export function usePagedList<T>({ queryKey, fetchPage, enabled = true, limit = 10, ...options }: PagedOptions<T>) {
  const [page, setPage] = useState(1)
  const query = useQuery({
    queryKey: [...queryKey, { page, limit }],
    queryFn: () => fetchPage({ page, limit }),
    placeholderData: keepPreviousData,
    enabled,
  })
  const rows = useMemo(() => query.data?.data ?? [], [query.data])
  const refine = useRefine(rows, options)
  return {
    status: statusOf(query),
    retry: () => void query.refetch(),
    q: refine.q,
    setQ: refine.setQ,
    values: refine.values,
    setValue: (key: string, value: string) => refine.setValues((old) => ({ ...old, [key]: value })),
    sort: refine.sort,
    toggleSort: refine.toggleSort,
    page,
    setPage,
    limit,
    total: query.data?.total ?? 0,
    all: rows,
    filtered: refine.filtered,
    items: refine.filtered,
    filters: refine.filters,
  }
}

export type ListState<T> = ReturnType<typeof useList<T>>
