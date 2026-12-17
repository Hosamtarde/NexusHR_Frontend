import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Users } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { BackLink } from '@/components/shared'
import {
  Button,
  ButtonLink,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Panel,
  Select,
  SkeletonBlock,
  useToast,
} from '@/components/ui'
import { useI18n } from '@/i18n'
import { fullName } from '@/lib/format'
import { useCreateEmployee, useDepartments, useEmployee, useUpdateEmployee } from '../hooks'
import { dictionary } from '../i18n'
import { employmentTypes, useEmployeeLabels } from '../labels'
import type { Employee, EmployeeForm, EmployeeFormErrors } from '../types'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/

const emptyForm: EmployeeForm = {
  first: '',
  last: '',
  email: '',
  phone: '',
  password: '',
  department: '',
  position: '',
  hire: '',
  type: 'full_time',
  salary: '',
}

const errorStatus = (error: unknown) =>
  typeof error === 'object' && error !== null && 'status' in error && typeof error.status === 'number' ? error.status : undefined

const toForm = (employee: Employee): EmployeeForm => ({
  first: employee.user.first_name,
  last: employee.user.last_name,
  email: employee.user.email,
  phone: employee.user.phone_number ?? '',
  password: '',
  department: employee.department_id === null ? '' : String(employee.department_id),
  position: employee.position,
  hire: employee.hire_date,
  type: employee.employment_type,
  salary: String(employee.basic_salary),
})

function FormBody({ employee }: { employee?: Employee }) {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const labels = useEmployeeLabels()
  const departments = useDepartments()
  const create = useCreateEmployee()
  const update = useUpdateEmployee(employee?.user_id ?? 0)
  const [form, setForm] = useState<EmployeeForm>(employee ? toForm(employee) : emptyForm)
  const [errors, setErrors] = useState<EmployeeFormErrors>({})
  const editing = employee !== undefined
  const pending = create.isPending || update.isPending
  const backTo = editing ? `/employees/${employee.user_id}` : '/employees'

  const set = <K extends keyof EmployeeForm>(key: K, value: EmployeeForm[K]) => {
    setForm((old) => ({ ...old, [key]: value }))
    setErrors((old) => {
      const next = { ...old }
      delete next[key]
      return next
    })
  }

  const validate = (): EmployeeFormErrors => {
    const next: EmployeeFormErrors = {}
    const text = (key: 'first' | 'last' | 'position') => {
      const value = form[key].trim()
      if (!value) next[key] = t('k.required')
      else if (value.length > 100) next[key] = t('em.form.tooLong', { n: 100 })
    }
    text('first')
    text('last')
    text('position')
    if (!editing) {
      if (!form.email.trim()) next.email = t('k.required')
      else if (!emailPattern.test(form.email.trim())) next.email = t('k.invalidEmail')
      if (form.password.length < 6) next.password = t('em.form.passwordMin')
    }
    if (!form.department) next.department = t('k.required')
    if (!datePattern.test(form.hire)) next.hire = t('k.required')
    const salary = Number(form.salary)
    if (form.salary.trim() === '' || !Number.isFinite(salary) || salary < 0) next.salary = t('k.invalidNumber')
    return next
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const name = `${form.first.trim()} ${form.last.trim()}`
    const common = {
      first_name: form.first.trim(),
      last_name: form.last.trim(),
      position: form.position.trim(),
      department_id: Number(form.department),
      hire_date: form.hire,
      basic_salary: Number(form.salary),
      employment_type: form.type,
    }
    const onError = (error: Error) => {
      if (errorStatus(error) === 409) setErrors({ email: t('em.form.emailTaken') })
      else toast.error(error.message)
    }
    if (employee) {
      update.mutate(
        { ...common, phone_number: form.phone.trim() },
        {
          onSuccess: () => {
            toast.success(t('em.form.saved', { name }))
            void navigate(`/employees/${employee.user_id}`)
          },
          onError,
        },
      )
      return
    }
    create.mutate(
      {
        ...common,
        email: form.email.trim(),
        password: form.password,
        ...(form.phone.trim() ? { phone_number: form.phone.trim() } : {}),
      },
      {
        onSuccess: (created) => {
          toast.success(t('em.form.created', { name }))
          void navigate(`/employees/${created.user_id}`)
        },
        onError,
      },
    )
  }

  return (
    <div className="max-w-3xl">
      <BackLink to={backTo} label={editing ? t('k.details') : t('em.profile.back')} />
      <PageHeader title={editing ? t('em.form.editTitle', { name: fullName(employee.user) }) : t('em.form.createTitle')} />
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Panel title={t('em.form.account')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('em.form.first')} required error={errors.first}>
              <Input value={form.first} onChange={(event) => set('first', event.target.value)} />
            </Field>
            <Field label={t('em.form.last')} required error={errors.last}>
              <Input value={form.last} onChange={(event) => set('last', event.target.value)} />
            </Field>
            <Field label={t('k.email')} required={!editing} error={errors.email}>
              <Input
                type="email"
                dir="ltr"
                value={form.email}
                disabled={editing}
                onChange={(event) => set('email', event.target.value)}
              />
            </Field>
            <Field label={t('k.phone')} optional error={errors.phone}>
              <Input type="tel" dir="ltr" value={form.phone} onChange={(event) => set('phone', event.target.value)} />
            </Field>
            {!editing && (
              <Field label={t('em.form.password')} required error={errors.password} className="sm:col-span-2">
                <Input
                  type="text"
                  dir="ltr"
                  autoComplete="off"
                  value={form.password}
                  onChange={(event) => set('password', event.target.value)}
                />
              </Field>
            )}
          </div>
        </Panel>
        <Panel title={t('em.form.job')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('k.department')} required error={errors.department}>
              <Select
                value={form.department}
                placeholder={t('em.form.choose')}
                onChange={(event) => set('department', event.target.value)}
                options={(departments.data ?? []).map((item) => ({ value: item.department_id, label: item.department_name }))}
              />
            </Field>
            <Field label={t('k.position')} required error={errors.position}>
              <Input value={form.position} onChange={(event) => set('position', event.target.value)} />
            </Field>
            <Field label={t('em.col.type')} required error={errors.type}>
              <Select
                value={form.type}
                onChange={(event) => set('type', event.target.value as EmployeeForm['type'])}
                options={employmentTypes.map((value) => ({ value, label: labels.typeLabel(value) }))}
              />
            </Field>
            <Field label={t('em.form.hire')} required error={errors.hire}>
              <Input type="date" value={form.hire} onChange={(event) => set('hire', event.target.value)} />
            </Field>
            <Field label={t('em.form.salary')} required error={errors.salary}>
              <Input
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                dir="ltr"
                value={form.salary}
                onChange={(event) => set('salary', event.target.value)}
              />
            </Field>
          </div>
        </Panel>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ButtonLink to={backTo} variant="secondary">
            {t('k.cancel')}
          </ButtonLink>
          <Button type="submit" disabled={pending}>
            {editing ? t('k.saveChanges') : t('k.create')}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function EmployeeFormPage() {
  const { t } = useI18n(dictionary)
  const { id } = useParams()
  const editing = id !== undefined
  const query = useEmployee(Number(id))

  if (!editing) return <FormBody />

  if (query.isPending) {
    return (
      <Panel>
        <SkeletonBlock />
      </Panel>
    )
  }

  if (!query.data) {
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

  return <FormBody key={query.data.user_id} employee={query.data} />
}