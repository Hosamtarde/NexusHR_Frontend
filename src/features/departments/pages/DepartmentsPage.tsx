import { useMemo, useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonStack, RowActions, useList } from '@/components/shared'
import { Button, ConfirmDialog, EmptyState, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { DepartmentModal } from '../components/DepartmentModal'
import { ManagerCell } from '../components/ManagerCell'
import { useDepartmentMembers, useDepartments, useRemoveDepartment } from '../hooks'
import { dictionary } from '../i18n'
import type { Department, DepartmentMember } from '../types'

const fullName = (member: DepartmentMember) => `${member.user.first_name} ${member.user.last_name}`

export default function DepartmentsPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const query = useDepartments()
  const members = useDepartmentMembers(isHr)
  const remove = useRemoveDepartment()
  const [editing, setEditing] = useState<Department | null>(null)
  const [open, setOpen] = useState(false)
  const [removing, setRemoving] = useState<Department | null>(null)

  const active = useMemo(() => (members.data?.data ?? []).filter((member) => member.user.status), [members.data])

  const byDepartment = useMemo(() => {
    const map = new Map<number, DepartmentMember[]>()
    for (const member of active) {
      if (member.department_id === null) continue
      map.set(member.department_id, [...(map.get(member.department_id) ?? []), member])
    }
    return map
  }, [active])

  const managers = useMemo(
    () =>
      active
        .filter((member) => member.user.role !== 'employee')
        .map((member) => ({ value: member.user_id, label: fullName(member) })),
    [active],
  )

  const list = useList<Department>({
    query: { data: query.data, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: (row) => row.department_name,
    sorters: {
      name: (a, b) => a.department_name.localeCompare(b.department_name),
      count: (a, b) => (byDepartment.get(a.department_id)?.length ?? 0) - (byDepartment.get(b.department_id)?.length ?? 0),
    },
    initialSort: { key: 'name', dir: 'asc' },
  })

  const openModal = (department: Department | null) => {
    setEditing(department)
    setOpen(true)
  }

  const confirmRemove = () => {
    if (!removing) return
    remove.mutate(removing.department_id, {
      onSuccess: () => {
        toast.success(t('em.dept.deleted'))
        setRemoving(null)
      },
      onError: (error) => {
        toast.error(error.message)
        setRemoving(null)
      },
    })
  }

  const columns: Column<Department>[] = [
    {
      key: 'name',
      header: t('em.dept.name'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <span className="font-medium text-ink-900">{row.department_name}</span>,
    },
    {
      key: 'manager',
      header: t('k.manager'),
      cell: (row) => <ManagerCell userId={row.manager_id} />,
    },
    ...(isHr
      ? [
          {
            key: 'count',
            header: t('em.dept.members'),
            mobile: 'aside' as const,
            sortable: true,
            cell: (row: Department) => (
              <PersonStack
                size="xs"
                people={(byDepartment.get(row.department_id) ?? []).map((member) => ({
                  userId: member.user_id,
                  name: fullName(member),
                  src: member.user.profile_image,
                }))}
              />
            ),
          },
          {
            key: 'actions',
            header: <span className="sr-only">{t('k.actions')}</span>,
            mobile: 'hidden' as const,
            align: 'end' as const,
            cell: (row: Department) => (
              <RowActions
                actions={[
                  { label: t('k.view'), to: `/employees/departments/${row.department_id}` },
                  { label: t('act.edit'), onSelect: () => openModal(row) },
                  { label: t('act.delete'), tone: 'danger', onSelect: () => setRemoving(row) },
                ]}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <div>
      <PageHeader
        title={t('em.dept.title')}
        actions={
          isHr ? (
            <Button icon={Plus} onClick={() => openModal(null)}>
              {t('em.dept.add')}
            </Button>
          ) : undefined
        }
      />
      <ListPanel
        noun="department"
        list={list}
        columns={columns}
        searchPlaceholder={t('em.dept.search')}
        caption={t('em.dept.title')}
        rowKey={(row) => row.department_id}
        rowHref={(row) => `/employees/departments/${row.department_id}`}
        rowLabel={(row) => row.department_name}
        empty={<EmptyState icon={Building2} title={t('em.dept.empty')} />}
      />
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
        loading={remove.isPending}
        title={t('em.dept.deleteTitle')}
        description={t('em.dept.deleteDesc')}
        confirmLabel={t('act.delete')}
        tone="danger"
      />
      {open && (
        <DepartmentModal
          key={editing?.department_id ?? 'new'}
          department={editing}
          managers={managers}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}