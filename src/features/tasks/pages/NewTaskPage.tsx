import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { Button, ButtonLink, Field, Input, Panel, Select, Textarea, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { AssigneePicker } from '../components/AssigneePicker'
import { useCreateTask } from '../hooks'
import { dictionary } from '../i18n'
import { useTaskLabels } from '../labels'
import { assignableRows, useTaskPeople } from '../people'
import { taskPriorities, taskTitleMax, type CreateTaskBody, type TaskForm, type TaskFormErrors, type TaskPriority } from '../types'
import { addDaysIso, todayIso } from '../utils'

export default function NewTaskPage() {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const { user, role } = useAuth()
  const labels = useTaskLabels()
  const people = useTaskPeople()
  const create = useCreateTask()
  const [touched, setTouched] = useState(false)
  const [form, setForm] = useState<TaskForm>(() => ({
    title: '',
    description: '',
    deadline: addDaysIso(todayIso(), 14),
    priority: 'medium',
    assignees: [],
  }))
  const set = (patch: Partial<TaskForm>) => setForm((current) => ({ ...current, ...patch }))

  const options = assignableRows(people.rows, role, user?.user_id ?? -1)

  const errors: TaskFormErrors = {}
  if (!form.title.trim() || form.title.trim().length > taskTitleMax) errors.title = t('ts.form.errTitle')
  if (!form.description.trim()) errors.description = t('ts.form.errDescription')
  if (!form.deadline) errors.deadline = t('ts.form.errDeadline')
  if (form.assignees.length === 0) errors.assignees = t('ts.form.errAssignees')
  const shown = (key: keyof TaskForm) => (touched ? errors[key] : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (Object.keys(errors).length > 0) return
    const body: CreateTaskBody = {
      task_title: form.title.trim(),
      description: form.description.trim(),
      deadline: form.deadline,
      task_priority: form.priority,
      assigned_user_ids: form.assignees,
    }
    create.mutate(body, {
      onSuccess: (created) => {
        toast.success(t('ts.form.done'), t('ts.form.doneDesc'))
        navigate(`/tasks/${created.task_id}`)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div>
      <PageHeader title={t('ts.form.title')} />
      <form onSubmit={submit} noValidate className="max-w-3xl">
        <Panel>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('ts.form.name')} error={shown('title')} className="sm:col-span-2">
              <Input value={form.title} onChange={(event) => set({ title: event.target.value })} />
            </Field>
            <Field label={t('ts.form.description')} error={shown('description')} className="sm:col-span-2">
              <Textarea rows={4} value={form.description} onChange={(event) => set({ description: event.target.value })} />
            </Field>
            <Field label={t('ts.form.deadline')} error={shown('deadline')}>
              <Input type="date" value={form.deadline} onChange={(event) => set({ deadline: event.target.value })} />
            </Field>
            <Field label={t('ts.form.priority')}>
              <Select
                value={form.priority}
                onChange={(event) => set({ priority: event.target.value as TaskPriority })}
                options={taskPriorities.map((value) => ({ value, label: labels.priorityText(value) }))}
              />
            </Field>
            <div className="sm:col-span-2">
              <AssigneePicker options={options} value={form.assignees} onChange={(assignees) => set({ assignees })} error={shown('assignees')} />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2 border-t border-ink-100 pt-5">
            <ButtonLink to={role === 'hr_admin' ? '/tasks' : '/tasks/team'} variant="secondary">
              {t('act.cancel')}
            </ButtonLink>
            <Button type="submit" loading={create.isPending}>
              {t('ts.form.create')}
            </Button>
          </div>
        </Panel>
      </form>
    </div>
  )
}
