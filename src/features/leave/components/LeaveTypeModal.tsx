import { useState, type FormEvent } from 'react'
import { Button, Field, Input, Modal, Select, Switch, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useCreateLeaveType, useUpdateLeaveType } from '../hooks'
import { dictionary } from '../i18n'
import type { LeaveType, LeaveTypeBody, LeaveTypeForm, LeaveTypeFormErrors, PaymentType } from '../types'

interface Props {
  type: LeaveType | null
  onClose: () => void
}

const paymentKeys = { paid: 'pay.paid', half_paid: 'pay.half_paid', unpaid: 'pay.unpaid' } as const

const payments = ['paid', 'half_paid', 'unpaid'] as const

export function LeaveTypeModal({ type, onClose }: Props) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const create = useCreateLeaveType()
  const update = useUpdateLeaveType()
  const [form, setForm] = useState<LeaveTypeForm>({
    name: type?.type_name ?? '',
    payment: type?.payment_type ?? 'paid',
    days: String(type?.default_days ?? 14),
    tiers: type?.uses_service_tiers ?? false,
  })
  const [errors, setErrors] = useState<LeaveTypeFormErrors>({})
  const pending = create.isPending || update.isPending

  const set = <K extends keyof LeaveTypeForm>(key: K, value: LeaveTypeForm[K]) => {
    setForm((old) => ({ ...old, [key]: value }))
    setErrors({})
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const name = form.name.trim()
    const days = Number(form.days)
    const next: LeaveTypeFormErrors = {}
    if (name.length < 2 || name.length > 100) next.name = t('lt.errLength')
    if (form.days.trim() === '' || !Number.isInteger(days) || days < 0 || days > 365) next.days = t('lt.errDays')
    setErrors(next)
    if (Object.keys(next).length > 0) return
    const body: LeaveTypeBody = {
      type_name: name,
      payment_type: form.payment,
      default_days: days,
      uses_service_tiers: form.tiers,
    }
    const options = {
      onSuccess: () => {
        toast.success(t('lt.saved'))
        onClose()
      },
      onError: (failure: Error) => toast.error(failure.message),
    }
    if (type) update.mutate({ id: type.leave_type_id, body }, options)
    else create.mutate(body, options)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={type ? t('lt.edit') : t('lt.new')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button type="submit" form="leave-type-form" disabled={pending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <form id="leave-type-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label={t('lt.name')} required error={errors.name ?? ''}>
            <Input value={form.name} onChange={(event) => set('name', event.target.value)} />
          </Field>
        </div>
        <Field label={t('lt.payment')}>
          <Select
            value={form.payment}
            onChange={(event) => set('payment', event.target.value as PaymentType)}
            options={payments.map((value) => ({ value, label: t(paymentKeys[value]) }))}
          />
        </Field>
        <Field label={t('lt.days')} required error={errors.days ?? ''}>
          <Input type="number" min="0" max="365" step="1" value={form.days} onChange={(event) => set('days', event.target.value)} />
        </Field>
        <div className="sm:col-span-2">
          <Switch checked={form.tiers} onChange={(value) => set('tiers', value)} label={t('lt.tiers')} />
        </div>
      </form>
    </Modal>
  )
}
