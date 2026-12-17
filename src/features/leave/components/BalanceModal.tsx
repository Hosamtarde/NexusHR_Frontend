import { useState, type FormEvent } from 'react'
import { Button, Field, Input, Modal, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { useUpdateBalance } from '../hooks'
import { dictionary } from '../i18n'
import type { BalanceForm, BalanceFormErrors, LeaveBalance } from '../types'

interface Props {
  balance: LeaveBalance
  name: string
  onClose: () => void
}

const keys = ['total', 'carried', 'used'] as const

function valid(value: string) {
  if (value.trim() === '') return false
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 && number <= 365 && Math.abs(number * 10 - Math.round(number * 10)) < 1e-9
}

export function BalanceModal({ balance, name, onClose }: Props) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const update = useUpdateBalance()
  const [form, setForm] = useState<BalanceForm>({
    total: String(balance.total_days),
    carried: String(balance.carried_over),
    used: String(balance.used_days),
  })
  const [errors, setErrors] = useState<BalanceFormErrors>({})

  const labels = { total: t('lb.col.total'), carried: t('lb.col.carried'), used: t('lb.col.used') }

  const set = (key: keyof BalanceForm, value: string) => {
    setForm((old) => ({ ...old, [key]: value }))
    setErrors({})
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next: BalanceFormErrors = {}
    for (const key of keys) {
      if (!valid(form[key])) next[key] = t('lb.errRange')
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return
    update.mutate(
      {
        id: balance.balance_id,
        body: { total_days: Number(form.total), carried_over: Number(form.carried), used_days: Number(form.used) },
      },
      {
        onSuccess: () => {
          toast.success(t('lb.saved', { name }))
          onClose()
        },
        onError: (failure: Error) => toast.error(failure.message),
      },
    )
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('lb.editTitle', { name })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('act.cancel')}
          </Button>
          <Button type="submit" form="balance-form" disabled={update.isPending}>
            {t('act.save')}
          </Button>
        </>
      }
    >
      <form id="balance-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-ink-500">{t('lb.editDesc')}</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {keys.map((key) => (
            <Field key={key} label={labels[key]} required error={errors[key] ?? ''}>
              <Input type="number" min="0" max="365" step="0.1" value={form[key]} onChange={(event) => set(key, event.target.value)} />
            </Field>
          ))}
        </div>
      </form>
    </Modal>
  )
}
