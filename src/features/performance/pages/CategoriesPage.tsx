import { useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, RowActions, useList } from '@/components/shared'
import { Badge, Button, ConfirmDialog, EmptyState, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { CategoryModal } from '../components/CategoryModal'
import { useCategories, usePlans, useRemoveCategory } from '../hooks'
import { dictionary } from '../i18n'
import type { Category } from '../types'

export function CategoriesPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const query = useCategories()
  const plansQuery = usePlans()
  const remove = useRemoveCategory()
  const [editing, setEditing] = useState<Category | null | undefined>(undefined)
  const [removing, setRemoving] = useState<Category | null>(null)
  const rows = query.data?.data
  const plans = plansQuery.data?.data

  const usageOf = (id: number) =>
    plans ? plans.reduce((sum, plan) => sum + plan.criteria.filter((item) => item.category_id === id).length, 0) : null

  const list = useList<Category>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => `${row.category_name} ${row.description ?? ''}`,
    sorters: { name: (a, b) => a.category_name.localeCompare(b.category_name) },
  })

  const askRemove = (category: Category) => {
    const used = usageOf(category.category_id)
    if (used !== null && used > 0) {
      toast.error(t('pf.cat.inUse'))
      return
    }
    setRemoving(category)
  }

  const confirmRemove = () => {
    if (!removing) return
    remove.mutate(removing.category_id, {
      onSuccess: () => {
        toast.success(t('pf.cat.deleted'))
        setRemoving(null)
      },
      onError: (error) => {
        toast.error(error.message)
        setRemoving(null)
      },
    })
  }

  const actions: Column<Category> = {
    key: 'actions',
    header: t('k.actions'),
    mobile: 'hidden',
    align: 'end',
    cell: (row) => (
      <RowActions
        actions={[
          { label: t('act.edit'), onSelect: () => setEditing(row) },
          { label: t('act.delete'), tone: 'danger', onSelect: () => askRemove(row) },
        ]}
      />
    ),
  }

  const columns: Column<Category>[] = [
    {
      key: 'name',
      header: t('pf.cat.name'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{row.category_name}</span>,
    },
    {
      key: 'description',
      header: t('pf.cat.description'),
      mobile: 'hidden',
      cell: (row) => <span className="block max-w-sm truncate px-1 text-ink-600">{row.description ?? '—'}</span>,
    },
    {
      key: 'usage',
      header: t('pf.cat.usage'),
      mobile: 'hidden',
      cell: (row) => {
        const used = usageOf(row.category_id)
        return <span className="tabular text-ink-700">{used === null ? '—' : t('pf.cat.used', { n: used })}</span>
      },
    },
    {
      key: 'status',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => (
        <Badge tone={row.is_active ? 'success' : 'neutral'} dot>
          {row.is_active ? t('k.active') : t('k.inactive')}
        </Badge>
      ),
    },
    ...(isHr ? [actions] : []),
  ]

  return (
    <div>
      <PageHeader
        title={t('pf.cat.title')}
        actions={
          isHr ? (
            <Button icon={Plus} onClick={() => setEditing(null)}>
              {t('pf.cat.add')}
            </Button>
          ) : undefined
        }
      />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.category_id}
        rowLabel={(row) => row.category_name}
        caption={t('pf.cat.title')}
        searchPlaceholder={t('pf.cat.search')}
        noun="category"
        empty={<EmptyState icon={Layers} title={t('pf.cat.empty')} />}
      />
      {editing !== undefined && (
        <CategoryModal key={editing?.category_id ?? 'new'} category={editing} onClose={() => setEditing(undefined)} />
      )}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        loading={remove.isPending}
        title={t('pf.cat.deleteTitle')}
        description={t('pf.cat.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
      />
    </div>
  )
}
