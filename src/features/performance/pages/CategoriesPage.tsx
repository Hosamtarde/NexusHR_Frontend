import { useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, RowActions, useList } from '@/components/shared'
import { Badge, Button, ConfirmDialog, EmptyState, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { CategoryModal } from '../components/CategoryModal'
import { useCategories, useRemoveCategory } from '../hooks'
import { dictionary } from '../i18n'
import type { Category } from '../types'

export function CategoriesPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const query = useCategories()
  const remove = useRemoveCategory()
  const [editing, setEditing] = useState<Category | null | undefined>(undefined)
  const [removing, setRemoving] = useState<Category | null>(null)
  const rows = query.data?.data

  const list = useList<Category>({
    query: { data: rows, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => `${row.category_name} ${row.description ?? ''}`,
    sorters: { name: (a, b) => a.category_name.localeCompare(b.category_name) },
  })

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
          { label: t('pf.cat.deactivate'), tone: 'danger', onSelect: () => setRemoving(row) },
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
        confirmLabel={t('pf.cat.deactivate')}
        tone="danger"
      />
    </div>
  )
}
