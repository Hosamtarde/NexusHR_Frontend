import { useState } from 'react'
import { Upload, UserPlus, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, usePagedList, type FilterDef } from '@/components/shared'
import { ButtonLink, ConfirmDialog, EmptyState, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { fullName } from '@/lib/format'
import type { Role } from '@/types/auth'
import { employeesApi } from '../api'
import { ResetPasswordDialog } from '../components/ResetPasswordDialog'
import { useEmployeeColumns } from '../components/useEmployeeColumns'
import { employeeKeys, useDepartments, useRemoveEmployee } from '../hooks'
import { dictionary } from '../i18n'
import { employmentTypes, useEmployeeLabels } from '../labels'
import type { Employee } from '../types'

const roles: Role[] = ['hr_admin', 'manager', 'employee']

const sorters = {
  name: (a: Employee, b: Employee) => fullName(a.user).localeCompare(fullName(b.user)),
  hire: (a: Employee, b: Employee) => a.hire_date.localeCompare(b.hire_date),
}

export default function EmployeesPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const labels = useEmployeeLabels()
  const departments = useDepartments()
  const remove = useRemoveEmployee()
  const [resetTarget, setResetTarget] = useState<Employee | null>(null)
  const [removeTarget, setRemoveTarget] = useState<Employee | null>(null)

  const filters: FilterDef<Employee>[] = [
    {
      key: 'department',
      label: t('k.department'),
      allLabel: t('k.allDepartments'),
      options: (departments.data ?? []).map((item) => ({ value: item.department_id, label: item.department_name })),
      test: (row, value) => row.department_id === Number(value),
    },
    {
      key: 'role',
      label: t('k.role'),
      allLabel: t('k.allRoles'),
      options: roles.map((value) => ({ value, label: labels.roleLabel(value) })),
      test: (row, value) => row.user.role === value,
    },
    {
      key: 'type',
      label: t('em.col.type'),
      allLabel: t('em.list.allTypes'),
      options: employmentTypes.map((value) => ({ value, label: labels.typeLabel(value) })),
      test: (row, value) => row.employment_type === value,
    },
    {
      key: 'status',
      label: t('k.status'),
      allLabel: t('k.allStatuses'),
      options: [
        { value: 'active', label: t('k.active') },
        { value: 'inactive', label: t('k.inactive') },
      ],
      test: (row, value) => row.user.status === (value === 'active'),
    },
  ]

  const list = usePagedList<Employee>({
    queryKey: [...employeeKeys.all, 'paged'],
    fetchPage: (params) => employeesApi.list(params),
    search: (row) => `${fullName(row.user)} ${row.user.email} ${row.position}`,
    filters,
    sorters,
  })

  const columns = useEmployeeColumns({ onReset: setResetTarget, onRemove: setRemoveTarget })

  const confirmRemove = () => {
    if (!removeTarget) return
    const name = fullName(removeTarget.user)
    remove.mutate(removeTarget.user_id, {
      onSuccess: () => {
        toast.success(t('em.deactivated', { name }))
        setRemoveTarget(null)
      },
      onError: (error) => {
        toast.error(error.message)
        setRemoveTarget(null)
      },
    })
  }

  const add = (
    <ButtonLink to="/employees/new" icon={UserPlus}>
      {t('em.list.add')}
    </ButtonLink>
  )

  const actions = (
    <>
      <ButtonLink to="/employees/import" variant="secondary" icon={Upload}>
        {t('em.imp.action')}
      </ButtonLink>
      {add}
    </>
  )

  return (
    <div>
      <PageHeader title={t('em.list.title')} actions={actions} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.user_id}
        rowHref={(row) => `/employees/${row.user_id}`}
        rowLabel={(row) => fullName(row.user)}
        caption={t('em.list.title')}
        searchPlaceholder={t('em.list.search')}
        noun="employee"
        empty={<EmptyState icon={Users} title={t('k.noResults')} action={add} />}
      />
      <ResetPasswordDialog employee={resetTarget} onClose={() => setResetTarget(null)} />
      <ConfirmDialog
        open={removeTarget !== null}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
        loading={remove.isPending}
        title={t('em.deactivate.title', { name: removeTarget ? fullName(removeTarget.user) : '' })}
        description={t('em.deactivate.desc')}
        confirmLabel={t('em.act.deactivate')}
        tone="danger"
      />
    </div>
  )
}