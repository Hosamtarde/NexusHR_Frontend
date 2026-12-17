import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { KeyRound, Pencil, Trash2, Users } from 'lucide-react'
import { BackLink, DetailGrid, DetailHero, PersonCell } from '@/components/shared'
import {
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  Panel,
  SkeletonBlock,
  StatusBadge,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { formatDate, formatMoney, fullName } from '@/lib/format'
import { ResetPasswordDialog } from '../components/ResetPasswordDialog'
import { useDepartments, useEmployee, useEmployees, useRemoveEmployee } from '../hooks'
import { dictionary } from '../i18n'
import { useEmployeeLabels } from '../labels'

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

export default function EmployeeDetailPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const employeeId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const labels = useEmployeeLabels()
  const query = useEmployee(employeeId)
  const everyone = useEmployees({ page: 1, limit: 100 })
  const departments = useDepartments()
  const remove = useRemoveEmployee()
  const [resetOpen, setResetOpen] = useState(false)
  const [removeOpen, setRemoveOpen] = useState(false)
  const employee = query.data

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!employee) {
    const status = errorStatus(query.error)
    if (status === 404 || status === 403) {
      return (
        <Panel>
          <EmptyState
            icon={Users}
            title={t('k.notFound')}
            description={t('k.notFoundDesc')}
            action={
              <ButtonLink to="/employees" variant="secondary">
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

  const name = fullName(employee.user)
  const active = employee.user.status
  const people = everyone.data?.data ?? []
  const department = (departments.data ?? []).find((item) => item.department_id === employee.department_id)
  const manager = people.find((item) => item.user_id === employee.reports_to)
  const reports = people.filter((item) => item.reports_to === employee.user_id && item.user.status)

  const confirmRemove = () => {
    remove.mutate(employee.user_id, {
      onSuccess: () => {
        toast.success(t('em.deactivated', { name }))
        void navigate('/employees')
      },
      onError: (error) => {
        toast.error(error.message)
        setRemoveOpen(false)
      },
    })
  }

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <ButtonLink to={`/employees/${employee.user_id}/edit`} variant="secondary" icon={Pencil}>
        {t('em.act.edit')}
      </ButtonLink>
      {active && (
        <>
          <Button variant="secondary" icon={KeyRound} onClick={() => setResetOpen(true)}>
            {t('em.reset.action')}
          </Button>
          <Button variant="dangerOutline" icon={Trash2} onClick={() => setRemoveOpen(true)}>
            {t('em.act.deactivate')}
          </Button>
        </>
      )}
    </div>
  )

  return (
    <div>
      <BackLink to="/employees" label={t('em.profile.back')} />
      <DetailHero
        name={name}
        src={employee.user.profile_image}
        position={employee.position}
        department={department?.department_name}
        badge={<StatusBadge value={labels.statusLabel(active)} />}
        actions={actions}
        stats={[
          { label: t('em.form.hire'), value: formatDate(employee.hire_date) },
          { label: t('em.col.type'), value: labels.typeLabel(employee.employment_type) },
          { label: t('em.form.salary'), value: formatMoney(employee.basic_salary) },
          { label: t('em.profile.reports'), value: reports.length },
        ]}
      />
      <DetailGrid
        main={
          <Panel title={t('em.profile.info')}>
            <DescriptionList
              columns={2}
              items={[
                { label: t('k.email'), value: employee.user.email },
                { label: t('k.phone'), value: employee.user.phone_number ?? t('k.none') },
                { label: t('k.department'), value: department?.department_name ?? t('k.none') },
                { label: t('k.position'), value: employee.position },
                { label: t('k.role'), value: labels.roleLabel(employee.user.role) },
                {
                  label: t('k.manager'),
                  value: manager ? (
                    <PersonCell userId={manager.user_id} name={fullName(manager.user)} src={manager.user.profile_image} size="xs" />
                  ) : (
                    t('k.none')
                  ),
                },
              ]}
            />
          </Panel>
        }
        side={
          <Panel title={t('em.profile.reports')}>
            {reports.length === 0 ? (
              <p className="text-sm text-ink-500">{t('em.profile.noReports')}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {reports.map((item) => (
                  <li key={item.user_id}>
                    <PersonCell
                      userId={item.user_id}
                      name={fullName(item.user)}
                      src={item.user.profile_image}
                      subtitle={item.position}
                      size="sm"
                    />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        }
      />
      <ResetPasswordDialog employee={resetOpen ? employee : null} onClose={() => setResetOpen(false)} />
      <ConfirmDialog
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        onConfirm={confirmRemove}
        loading={remove.isPending}
        title={t('em.deactivate.title', { name })}
        description={t('em.deactivate.desc')}
        confirmLabel={t('em.act.deactivate')}
        tone="danger"
      />
    </div>
  )
}