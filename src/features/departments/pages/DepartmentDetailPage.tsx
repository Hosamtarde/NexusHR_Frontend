import { useMemo } from 'react'
import { useParams } from 'react-router'
import { Building2, UsersRound } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList } from '@/components/shared'
import { ButtonLink, EmptyState, ErrorState, Panel, SkeletonBlock, StatusBadge, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import type { Role } from '@/types/auth'
import { ManagerCell } from '../components/ManagerCell'
import { useDepartment, useDepartmentMembers } from '../hooks'
import { dictionary } from '../i18n'
import type { DepartmentMember } from '../types'

const roleKeys = {
  hr_admin: 'role.hr_admin',
  manager: 'role.manager',
  employee: 'role.employee',
  applicant: 'role.applicant',
} as const satisfies Record<Role, string>

const fullName = (member: DepartmentMember) => `${member.user.first_name} ${member.user.last_name}`

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

export default function DepartmentDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const departmentId = Number(id)
  const { role } = useAuth()
  const isHr = role === 'hr_admin'
  const query = useDepartment(departmentId)
  const members = useDepartmentMembers(isHr)

  const rows = useMemo(
    () => (members.data?.data ?? []).filter((member) => member.department_id === departmentId),
    [members.data, departmentId],
  )

  const list = useList<DepartmentMember>({
    query: { data: rows, isPending: members.isPending, isError: members.isError, refetch: members.refetch },
    search: (row) => `${fullName(row)} ${row.position}`,
    sorters: { name: (a, b) => fullName(a).localeCompare(fullName(b)) },
    initialSort: { key: 'name', dir: 'asc' },
  })

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  const department = query.data

  if (!department) {
    const status = errorStatus(query.error)
    if (status === 404 || status === 403) {
      return (
        <Panel>
          <EmptyState
            icon={Building2}
            title={t('k.notFound')}
            description={t('k.notFoundDesc')}
            action={
              <ButtonLink to="/employees/departments" variant="secondary">
                {t('k.backToList')}
              </ButtonLink>
            }
          />
        </Panel>
      )
    }
    return (
      <Panel>
        <ErrorState onRetry={() => void query.refetch()} />
      </Panel>
    )
  }

  const headcount = rows.filter((member) => member.user.status).length

  const columns: Column<DepartmentMember>[] = [
    {
      key: 'name',
      header: t('k.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => (
        <PersonCell userId={row.user_id} name={fullName(row)} src={row.user.profile_image} subtitle={row.position} />
      ),
    },
    {
      key: 'role',
      header: t('k.role'),
      mobile: 'hidden',
      cell: (row) => <span className="text-ink-700">{t(roleKeys[row.user.role])}</span>,
    },
    {
      key: 'status',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => (
        <StatusBadge
          value={
            row.user.status
              ? { label: t('k.active'), tone: 'success' }
              : { label: t('k.inactive'), tone: 'danger' }
          }
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={department.department_name}
        description={isHr ? t('em.dept.headcount', { n: headcount }) : undefined}
        meta={<ManagerCell userId={department.manager_id} size="xs" />}
        actions={
          <ButtonLink to="/employees/departments" variant="secondary">
            {t('k.backToList')}
          </ButtonLink>
        }
      />
      {isHr ? (
        <ListPanel
          noun="employee"
          list={list}
          columns={columns}
          searchPlaceholder={t('em.dept.searchMembers')}
          caption={department.department_name}
          rowKey={(row) => row.user_id}
          rowHref={(row) => `/employees/${row.user_id}`}
          rowLabel={(row) => fullName(row)}
          empty={<EmptyState icon={UsersRound} title={t('em.dept.noMembers')} />}
        />
      ) : (
        <Panel>
          <p className="text-sm text-ink-600">{t('em.dept.hrOnly')}</p>
        </Panel>
      )}
    </div>
  )
}