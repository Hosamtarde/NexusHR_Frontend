import { PersonCell, RowActions, type RowAction } from '@/components/shared'
import { StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, fullName } from '@/lib/format'
import { useDepartments } from '../hooks'
import { dictionary } from '../i18n'
import { useEmployeeLabels } from '../labels'
import type { Employee } from '../types'

interface Options {
  onReset: (employee: Employee) => void
  onRemove: (employee: Employee) => void
}

export function useEmployeeColumns({ onReset, onRemove }: Options): Column<Employee>[] {
  const { t } = useI18n(dictionary)
  const labels = useEmployeeLabels()
  const departments = useDepartments()
  const departmentNames = new Map((departments.data ?? []).map((item) => [item.department_id, item.department_name]))

  const actionsOf = (row: Employee): RowAction[] => {
    const list: RowAction[] = [
      { label: t('k.view'), to: `/employees/${row.user_id}` },
      { label: t('em.act.edit'), to: `/employees/${row.user_id}/edit` },
      { label: t('em.act.org'), to: `/org-chart/${row.user_id}` },
    ]
    if (row.user.status) {
      list.push({ label: t('em.reset.action'), onSelect: () => onReset(row) })
      list.push({ label: t('em.act.deactivate'), onSelect: () => onRemove(row), tone: 'danger' })
    }
    return list
  }

  return [
    {
      key: 'name',
      header: t('k.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => (
        <PersonCell
          userId={row.user_id}
          name={fullName(row.user)}
          src={row.user.profile_image}
          subtitle={row.position}
        />
      ),
    },
    {
      key: 'department',
      header: t('k.department'),
      mobile: 'meta',
      cell: (row) => (
        <span className="text-ink-700">
          {row.department_id === null ? t('k.none') : (departmentNames.get(row.department_id) ?? t('k.none'))}
        </span>
      ),
    },
    {
      key: 'role',
      header: t('k.role'),
      mobile: 'hidden',
      cell: (row) => <span className="text-ink-700">{labels.roleLabel(row.user.role)}</span>,
    },
    {
      key: 'type',
      header: t('em.col.type'),
      mobile: 'hidden',
      cell: (row) => <span className="text-ink-700">{labels.typeLabel(row.employment_type)}</span>,
    },
    {
      key: 'hire',
      header: t('em.col.hire'),
      mobile: 'hidden',
      sortable: true,
      cell: (row) => <span className="tabular text-ink-600">{formatDate(row.hire_date)}</span>,
    },
    {
      key: 'status',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => <StatusBadge value={labels.statusLabel(row.user.status)} />,
    },
    {
      key: 'actions',
      header: t('k.actions'),
      mobile: 'hidden',
      align: 'end',
      cell: (row) => <RowActions actions={actionsOf(row)} />,
    },
  ]
}