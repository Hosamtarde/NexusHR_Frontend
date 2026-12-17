import { useState, type FormEvent } from 'react'
import { Button, Field, Input, Modal, Select, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useCreateDepartment, useUpdateDepartment } from '../hooks'
import { dictionary } from '../i18n'
import type { Department } from '../types'

interface Props {
  department: Department | null
  managers: { value: number; label: string }[]
  onClose: () => void
}

export function DepartmentModal({ department, managers, onClose }: Props) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const create = useCreateDepartment()
  const update = useUpdateDepartment(department?.department_id ?? 0)
  const [name, setName] = useState(department?.department_name ?? '')
  const [manager, setManager] = useState(department?.manager_id === null || department === null ? '' : String(department.manager_id))
  const [error, setError] = useState('')
  const pending = create.isPending || update.isPending

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const value = name.trim()
    if (!value) {
      setError(t('k.required'))
      return
    }
    if (value.length > 100) {
      setError(t('em.dept.tooLong', { n: 100 }))
      return
    }
    const onError = (failure: Error) => toast.error(failure.message)
    if (department) {
      update.mutate(
        { department_name: value, manager_id: manager ? Number(manager) : null },
        {
          onSuccess: () => {
            toast.success(t('em.dept.saved'))
            onClose()
          },
          onError,
        },
      )
      return
    }
    create.mutate(
      { department_name: value, ...(manager ? { manager_id: Number(manager) } : {}) },
      {
        onSuccess: () => {
          toast.success(t('em.dept.created', { name: value }))
          onClose()
        },
        onError,
      },
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={department ? t('em.dept.edit') : t('em.dept.add')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('k.cancel')}
          </Button>
          <Button type="submit" form="dept-form" disabled={pending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <form id="dept-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label={t('em.dept.name')} required error={error}>
          <Input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
          />
        </Field>
        <Field label={t('k.manager')}>
          <Select
            value={manager}
            onChange={(event) => setManager(event.target.value)}
            options={[{ value: '', label: t('em.form.noManager') }, ...managers]}
          />
        </Field>
      </form>
    </Modal>
  )
}