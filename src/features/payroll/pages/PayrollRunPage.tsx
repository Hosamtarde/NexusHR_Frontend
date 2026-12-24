import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Banknote, Check } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { ListPanel, PersonCell, useList } from '@/components/shared'
import { Badge, Button, ButtonLink, DescriptionList, EmptyState, Field, Input, Panel, Select, useToast, type Column } from '@/components/ui'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/cn'
import { formatMoney, formatMonth } from '@/lib/format'
import { useGeneratePayroll, usePayslips } from '../hooks'
import { dictionary } from '../i18n'
import { usePayrollPeople } from '../people'
import type { RunScope } from '../types'
import { isMonthKey, monthDate, nextRunKey, parseAmount, payslipsInMonth } from '../utils'

type Person = ReturnType<typeof usePayrollPeople>['rows'][number]

interface FormState {
  month: string
  scope: RunScope
  employee: string
  bonus: string
}

function Steps({ current, labels }: { current: number; labels: string[] }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-4 text-sm">
      {labels.map((label, index) => {
        const number = index + 1
        const state = number < current ? 'done' : number === current ? 'current' : 'next'
        return (
          <li key={label} className="flex items-center gap-2" aria-current={state === 'current' ? 'step' : undefined}>
            <span
              className={cn(
                'grid size-7 place-items-center rounded-full text-xs font-semibold',
                state === 'next' ? 'bg-ink-100 text-ink-500' : 'bg-brand-600 text-white',
              )}
            >
              {state === 'done' ? <Check className="size-4" strokeWidth={2} aria-hidden /> : number}
            </span>
            <span className={cn('font-medium', state === 'current' ? 'text-ink-900' : 'text-ink-500')}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function PayrollRunPage() {
  const { t } = useI18n(dictionary)
  const navigate = useNavigate()
  const toast = useToast()
  const payslips = usePayslips()
  const people = usePayrollPeople()
  const generate = useGeneratePayroll()

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [form, setForm] = useState<FormState>({ month: '', scope: 'all', employee: '', bonus: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const existing = payslips.data?.data ?? []
  const month = form.month || nextRunKey(existing)
  const bonus = parseAmount(form.bonus)
  const done = new Set(payslipsInMonth(existing, month).map((row) => row.user_id))
  const targets: Person[] =
    form.scope === 'one' ? people.rows.filter((row) => String(row.user_id) === form.employee) : people.rows
  const willIssue = targets.filter((row) => !done.has(row.user_id))
  const skipped = targets.length - willIssue.length

  const set = (patch: Partial<FormState>) => setForm((old) => ({ ...old, ...patch }))

  const list = useList<Person>({
    query: { data: targets, isPending: people.isPending, isError: false, refetch: () => undefined },
    search: (row) => row.name,
    sorters: { name: (a, b) => a.name.localeCompare(b.name) },
    initialSort: { key: 'name', dir: 'asc' },
  })

  const columns: Column<Person>[] = [
    {
      key: 'name',
      header: t('pr.col.employee'),
      mobile: 'primary',
      sortable: true,
      cell: (row) => <PersonCell userId={row.user_id} name={row.name} subtitle={row.position ?? undefined} size="sm" />,
    },
    {
      key: 'department',
      header: t('k.department'),
      mobile: 'hidden',
      cell: (row) => row.department_name ?? '—',
    },
    {
      key: 'bonus',
      header: t('pr.run.bonus'),
      mobile: 'meta',
      cell: (row) => <span className="tabular text-ink-600">{done.has(row.user_id) ? '—' : formatMoney(bonus ?? 0)}</span>,
    },
    {
      key: 'state',
      header: t('k.status'),
      mobile: 'aside',
      cell: (row) => (done.has(row.user_id) ? <Badge tone="neutral">{t('pr.run.skipped')}</Badge> : '—'),
    },
  ]

  function validate() {
    const next: Record<string, string> = {}
    if (!isMonthKey(month)) next.month = t('pr.run.errMonth')
    if (form.scope === 'one') {
      if (!form.employee) next.employee = t('pr.run.errEmployee')
      else if (done.has(Number(form.employee))) next.employee = t('pr.run.existsOne')
    }
    if (bonus === null) next.bonus = t('pr.slip.errMoney')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const toReview = () => {
    if (validate()) setStep(2)
  }

  const confirm = () => {
    generate.mutate(
      {
        salary_month: monthDate(month),
        ...(form.scope === 'one' ? { user_id: Number(form.employee) } : {}),
        bonuses: bonus ?? 0,
      },
      {
        onSuccess: (result) => {
          toast.success(
            t('pr.run.done', { month: formatMonth(monthDate(month)), n: result.generated }),
            result.skipped > 0 ? t('pr.run.skippedN', { n: result.skipped }) : undefined,
          )
          navigate(`/payroll/runs/${month}`)
        },
        onError: (error) => toast.error(t('pr.run.failed'), error instanceof Error ? error.message : undefined),
      },
    )
  }

  const employeeName = people.rows.find((row) => String(row.user_id) === form.employee)?.name ?? '—'

  return (
    <div>
      <PageHeader
        title={t('pr.run.title')}
        actions={
          <ButtonLink to="/payroll" variant="secondary">
            {t('pr.detail.back')}
          </ButtonLink>
        }
      />
      <Steps current={step} labels={[t('pr.run.step1'), t('pr.run.step2'), t('pr.run.step3')]} />

      {step === 1 && (
        <Panel>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('pr.run.month')} required error={errors.month}>
              <Input type="month" value={month} onChange={(event) => set({ month: event.target.value })} />
            </Field>
            <Field label={t('pr.run.scope')}>
              <Select
                value={form.scope}
                onChange={(event) => set({ scope: event.target.value as RunScope, employee: '' })}
                options={[
                  { value: 'all', label: t('pr.run.scopeAll') },
                  { value: 'one', label: t('pr.run.scopeOne') },
                ]}
              />
            </Field>
            {form.scope === 'one' && (
              <Field label={t('pr.col.employee')} required error={errors.employee} className="sm:col-span-2">
                <Select
                  value={form.employee}
                  placeholder={t('pr.run.pickEmployee')}
                  onChange={(event) => set({ employee: event.target.value })}
                  options={people.rows.map((row) => ({ value: row.user_id, label: row.name }))}
                />
              </Field>
            )}
            <Field
              label={form.scope === 'all' ? t('pr.run.bonusAll') : t('pr.run.bonus')}
              hint={t('pr.run.bonusHint')}
              error={errors.bonus}
            >
              <Input inputMode="decimal" dir="ltr" value={form.bonus} onChange={(event) => set({ bonus: event.target.value })} />
            </Field>
          </div>
          <p className="mt-5 text-sm text-ink-500">{t('pr.run.rules')}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <ButtonLink to="/payroll" variant="secondary">
              {t('act.cancel')}
            </ButtonLink>
            <Button type="button" onClick={toReview}>
              {t('pr.run.next')}
            </Button>
          </div>
        </Panel>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-600">{t('pr.run.review')}</p>
          {skipped > 0 && <p className="text-sm text-ink-600">{t('pr.run.skippedNote', { n: skipped })}</p>}
          <ListPanel
            list={list}
            columns={columns}
            rowKey={(row) => row.user_id}
            caption={t('pr.run.step2')}
            searchPlaceholder={t('pr.detail.search')}
            noun="employee"
            empty={<EmptyState icon={Banknote} title={t('k.noResults')} />}
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>
              {t('pr.run.back')}
            </Button>
            <Button type="button" disabled={willIssue.length === 0} onClick={() => setStep(3)}>
              {t('pr.run.next')}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <Panel title={t('pr.run.step3')} description={t('pr.run.confirmDesc', { n: willIssue.length })}>
          <DescriptionList
            columns={2}
            items={[
              { label: t('pr.run.month'), value: formatMonth(monthDate(month)) },
              {
                label: t('pr.run.scope'),
                value: form.scope === 'all' ? t('pr.run.scopeAll') : employeeName,
              },
              { label: t('pr.run.bonus'), value: formatMoney(bonus ?? 0) },
              { label: t('pr.run.count'), value: willIssue.length },
              ...(skipped > 0 ? [{ label: t('pr.run.skipped'), value: skipped }] : []),
            ]}
          />
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>
              {t('pr.run.back')}
            </Button>
            <Button type="button" loading={generate.isPending} onClick={confirm}>
              {t('pr.run.confirm')}
            </Button>
          </div>
        </Panel>
      )}
    </div>
  )
}
