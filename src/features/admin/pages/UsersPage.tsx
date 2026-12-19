import { Users } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, RowActions, usePagedList, type FilterDef } from '@/components/shared'
import { Badge, EmptyState, Select, useToast, type Column } from '@/components/ui'
import { employeesApi } from '@/features/employees/api'
import { employeeKeys } from '@/features/employees/hooks'
import type { Employee } from '@/features/employees/types'
import { useI18n } from '@/i18n'
import { fullName } from '@/lib/format'
import { useUpdateRole } from '../hooks'
import { dictionary } from '../i18n'
import { assignableRoles } from '../types'

type AssignableRole = (typeof assignableRoles)[number]

const roleKeys = { hr_admin: 'role.hr_admin', manager: 'role.manager', employee: 'role.employee' } as const

const sorters = {
  name: (a: Employee, b: Employee) => fullName(a.user).localeCompare(fullName(b.user)),
  role: (a: Employee, b: Employee) => a.user.role.localeCompare(b.user.role),
}

export default function UsersPage() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const update = useUpdateRole()

  const roleOptions = assignableRoles.map((value) => ({ value, label: t(roleKeys[value]) }))

  const filters: FilterDef<Employee>[] = [
    {
      key: 'role',
      label: t('k.role'),
      allLabel: t('k.allRoles'),
      options: roleOptions,
      test: (row, value) => row.user.role === value,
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
    queryKey: [...employeeKeys.all, 'paged', 'admin'],
    fetchPage: (params) => employeesApi.list(params),
    search: (row) => `${fullName(row.user)} ${row.user.email}`,
    filters,
    sorters,
    initialSort: { key: 'name', dir: 'asc' },
  })

  const setRole = (row: Employee, role: AssignableRole) => {
    update.mutate(
      { id: row.user_id, body: { role } },
      {
        onSuccess: () => toast.success(t('st.users.roleSaved', { name: fullName(row.user), role: t(roleKeys[role]) })),
        onError: (failure: Error) => toast.error(failure.message),
      },
    )
  }

  const columns: Column<Employee>[] = [
    {
      key: 'name',
      header: t('k.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <PersonCell userId={row.user_id} name={fullName(row.user)} src={row.user.profile_image} subtitle={row.user.email} />,
    },
    {
      key: 'role',
      header: t('k.role'),
      sortable: true,
      cell: (row) => (
        <Select
          aria-label={t('k.role')}
          value={row.user.role}
          disabled={update.isPending}
          onChange={(event) => setRole(row, event.target.value as AssignableRole)}
          options={roleOptions}
          className="w-40"
        />
      ),
    },
    {
      key: 'status',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => (
        <Badge tone={row.user.status ? 'success' : 'neutral'} dot>
          {row.user.status ? t('k.active') : t('k.inactive')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{t('k.actions')}</span>,
      mobile: 'hidden',
      align: 'end',
      cell: (row) => <RowActions actions={[{ label: t('k.view'), to: `/employees/${row.user_id}` }]} />,
    },
  ]

  return (
    <div>
      <PageHeader title={t('st.users.title')} />
      <ListPanel
        list={list}
        columns={columns}
        rowKey={(row) => row.user_id}
        rowLabel={(row) => fullName(row.user)}
        caption={t('st.users.title')}
        searchPlaceholder={t('st.users.search')}
        noun="user"
        empty={<EmptyState icon={Users} title={t('k.noResults')} />}
      />
    </div>
  )
}
