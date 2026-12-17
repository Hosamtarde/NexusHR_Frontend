import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout'
import { Button, ButtonLink, DescriptionList, Field, FileDrop, Input, Panel, Select, Textarea, useToast } from '@/components/ui'
import { useI18n } from '@/i18n'
import { daysBetween, formatMoney } from '@/lib/format'
import { useLeaveTypes, useMyBalances } from '@/features/leave/hooks'
import { useCreateRequest } from '../hooks'
import { dictionary } from '../i18n'
import { useRequestLabels } from '../labels'
import type { CreateRequestBody, RequestForm, RequestFormErrors, RequestType } from '../types'

const requestTypes: RequestType[] = ['leave', 'loan', 'permission', 'custom']

const isoDate = (value: Date) =>
  `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`

const inDays = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

export function NewRequestPage() {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const labels = useRequestLabels()
  const leaveTypesQuery = useLeaveTypes()
  const balancesQuery = useMyBalances()
  const create = useCreateRequest()
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | undefined>()
  const [touched, setTouched] = useState(false)
  const [form, setForm] = useState<RequestForm>({
    type: 'leave',
    leaveTypeId: '',
    start: inDays(4),
    end: inDays(6),
    amount: '',
    months: '6',
    title: '',
    reason: '',
  })
  const set = (patch: Partial<RequestForm>) => setForm((current) => ({ ...current, ...patch }))

  const leaveTypes = leaveTypesQuery.data ?? []
  const leaveTypeId = form.leaveTypeId || String(leaveTypes[0]?.leave_type_id ?? '')
  const leaveType = leaveTypes.find((item) => String(item.leave_type_id) === leaveTypeId)
  const balance = (balancesQuery.data ?? []).find((item) => String(item.leave_type_id) === leaveTypeId)
  const left = balance ? balance.total_days + balance.carried_over - balance.used_days : null
  const days = form.start && form.end && form.end >= form.start ? daysBetween(form.start, form.end) : 0
  const amount = Number(form.amount)
  const months = Number(form.months)
  const installment = amount > 0 && months > 0 ? Math.round((amount / months) * 100) / 100 : 0

  const errors: RequestFormErrors = {}
  if (!form.reason.trim()) errors.reason = t('rq.form.errRequired')
  if (form.type === 'leave') {
    if (!form.start) errors.start = t('rq.form.errRequired')
    if (!form.end) errors.end = t('rq.form.errRequired')
    else if (form.end < form.start) errors.end = t('rq.form.errOrder')
    else if (leaveType && leaveType.payment_type !== 'unpaid' && left !== null && days > left) errors.end = t('rq.form.errBalance')
  }
  if (form.type === 'loan') {
    if (!(amount >= 1)) errors.amount = t('rq.form.errAmount')
    if (!(Number.isInteger(months) && months >= 1)) errors.months = t('rq.form.errMonths')
  }
  if (form.type === 'custom' && (form.title.trim().length < 3 || form.title.trim().length > 150)) errors.title = t('rq.form.errTitle')
  const shown = (key: keyof RequestForm) => (touched ? errors[key] : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (Object.keys(errors).length > 0) return
    const body: CreateRequestBody = { request_type: form.type, reason: form.reason.trim() }
    if (form.type === 'custom') body.request_title = form.title.trim()
    if (form.type === 'leave') {
      body.leave_type_id = Number(leaveTypeId)
      body.start_date = form.start
      body.end_date = form.end
    }
    if (form.type === 'loan') {
      body.loan_amount = amount
      body.repayment_period = months
    }
    if (file) body.attachment = file.name
    create.mutate(body, {
      onSuccess: (created) => {
        toast.success(t('rq.form.done'), t('rq.form.doneDesc'))
        navigate(`/requests/${created.request_id}`)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div>
      <PageHeader title={t('rq.form.title')} />
      <form onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('rq.form.type')} className="sm:col-span-2">
              <Select
                value={form.type}
                onChange={(event) => set({ type: event.target.value as RequestType })}
                options={requestTypes.map((value) => ({ value, label: labels.typeLabel(value) }))}
              />
            </Field>
            {form.type === 'leave' && (
              <>
                <Field label={t('rq.form.leaveType')} className="sm:col-span-2" hint={left !== null ? t('rq.form.balance', { n: left }) : undefined}>
                  <Select
                    value={leaveTypeId}
                    onChange={(event) => set({ leaveTypeId: event.target.value })}
                    options={leaveTypes.map((type) => ({ value: type.leave_type_id, label: type.type_name }))}
                  />
                </Field>
                <Field label={t('rq.form.from')} error={shown('start')}>
                  <Input type="date" value={form.start} onChange={(event) => set({ start: event.target.value })} />
                </Field>
                <Field label={t('rq.form.to')} error={shown('end')} hint={days > 0 ? t('rq.form.daysCount', { n: days }) : undefined}>
                  <Input type="date" value={form.end} onChange={(event) => set({ end: event.target.value })} />
                </Field>
              </>
            )}
            {form.type === 'loan' && (
              <>
                <Field label={t('rq.form.amount')} error={shown('amount')}>
                  <Input type="number" inputMode="numeric" value={form.amount} onChange={(event) => set({ amount: event.target.value })} placeholder="3000" />
                </Field>
                <Field
                  label={t('rq.form.months')}
                  error={shown('months')}
                  hint={installment > 0 ? t('rq.form.installment', { amount: formatMoney(installment) }) : undefined}
                >
                  <Input type="number" inputMode="numeric" value={form.months} onChange={(event) => set({ months: event.target.value })} />
                </Field>
              </>
            )}
            {form.type === 'custom' && (
              <Field label={t('rq.form.customTitle')} error={shown('title')} className="sm:col-span-2">
                <Input value={form.title} onChange={(event) => set({ title: event.target.value })} />
              </Field>
            )}
            <Field label={t('rq.form.reason')} error={shown('reason')} className="sm:col-span-2">
              <Textarea rows={4} value={form.reason} onChange={(event) => set({ reason: event.target.value })} />
            </Field>
            <Field label={t('rq.form.attachment')} optional className="sm:col-span-2">
              <FileDrop file={file} onChange={setFile} error={fileError} onError={setFileError} />
            </Field>
          </div>
          <div className="mt-6 flex justify-end gap-2 border-t border-ink-100 pt-5">
            <ButtonLink to="/requests" variant="secondary">
              {t('act.cancel')}
            </ButtonLink>
            <Button type="submit" loading={create.isPending}>
              {t('rq.form.submit')}
            </Button>
          </div>
        </Panel>
        <Panel title={t('rq.form.summary')}>
          <DescriptionList
            columns={1}
            items={[
              { label: t('rq.form.type'), value: labels.typeLabel(form.type) },
              ...(form.type === 'leave' ? [{ label: t('rq.detail.duration'), value: days > 0 ? t('req.days', { n: days }) : '—' }] : []),
              ...(form.type === 'loan' ? [{ label: t('rq.detail.amount'), value: amount > 0 ? formatMoney(amount) : '—' }] : []),
            ]}
          />
        </Panel>
      </form>
    </div>
  )
}